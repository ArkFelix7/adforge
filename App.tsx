
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { VideoBlueprint, AppStatus, Scene, ModelUsage, TokenUsage, AIStudio } from './types';
import { gemini } from './geminiService';
import { 
  Play, Plus, Loader2, Sparkles, Image as ImageIcon, Volume2, 
  Mic, Settings, X, ChevronRight, Video, Download, BarChart3, 
  Maximize2, VolumeX, Volume2 as VolumeHigh, Info, AlertTriangle, RefreshCw,
  Film, FileVideo
} from 'lucide-react';

const App: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [blueprint, setBlueprint] = useState<VideoBlueprint | null>(null);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const [sceneStatuses, setSceneStatuses] = useState<Record<number, 'idle' | 'loading' | 'ready' | 'error'>>({});

  const [usage, setUsage] = useState<ModelUsage>({
    director: { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 },
    painter: { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 },
    voice: { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 },
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const updateUsage = (category: keyof ModelUsage, newUsage: TokenUsage) => {
    setUsage(prev => ({
      ...prev,
      [category]: {
        promptTokens: prev[category].promptTokens + newUsage.promptTokens,
        candidatesTokens: prev[category].candidatesTokens + newUsage.candidatesTokens,
        totalTokens: prev[category].totalTokens + newUsage.totalTokens,
      }
    }));
  };

  const generateAssetsForScene = async (index: number, currentBlueprint: VideoBlueprint) => {
    const scene = currentBlueprint.scenes[index];
    setSceneStatuses(prev => ({ ...prev, [index]: 'loading' }));
    
    try {
      const [imgRes, audioRes] = await Promise.all([
        gemini.generateSceneImage(scene.visual_prompt),
        gemini.generateSceneAudio(scene.narration_text, scene.voice_emotion)
      ]);
      
      updateUsage('painter', imgRes.usage);
      updateUsage('voice', audioRes.usage);
      
      const updatedScene = { 
        ...scene, 
        imageUrl: imgRes.url, 
        audioData: audioRes.data,
        usage: {
          promptTokens: imgRes.usage.promptTokens + audioRes.usage.promptTokens,
          candidatesTokens: imgRes.usage.candidatesTokens + audioRes.usage.candidatesTokens,
          totalTokens: imgRes.usage.totalTokens + audioRes.usage.totalTokens
        }
      };

      setBlueprint(prev => {
        if (!prev) return null;
        const newScenes = [...prev.scenes];
        newScenes[index] = updatedScene;
        return { ...prev, scenes: newScenes };
      });
      
      setSceneStatuses(prev => ({ ...prev, [index]: 'ready' }));
    } catch (e: any) {
      console.error(`Failed to generate assets for scene ${index}`, e);
      setSceneStatuses(prev => ({ ...prev, [index]: 'error' }));
      // If the request fails with 404 (Requested entity was not found), prompt for API key selection
      if (e.message?.includes("Requested entity was not found.") && window.aistudio) {
        setError("API Key Error. Please select a valid paid key for production-grade models.");
        await window.aistudio.openSelectKey();
      }
    }
  };

  const handleCreateBlueprint = async () => {
    if (!topic.trim()) return;
    /* 
     * Mandatory check for Gemini 3 Pro and Veo models: 
     * Users must select a paid API key from the aistudio interface.
     */
    if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
      await window.aistudio.openSelectKey();
    }

    setStatus(AppStatus.GENERATING_BLUEPRINT);
    setError(null);
    setUsage({
      director: { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 },
      painter: { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 },
      voice: { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 },
    });
    
    try {
      const { blueprint: result, usage: directorUsage } = await gemini.generateBlueprint(topic);
      setBlueprint(result);
      updateUsage('director', directorUsage);
      setStatus(AppStatus.GENERATING_ASSETS);
      
      const initialStatuses: Record<number, 'idle' | 'loading' | 'ready' | 'error'> = {};
      result.scenes.forEach((_, i) => initialStatuses[i] = 'idle');
      setSceneStatuses(initialStatuses);

      for (let i = 0; i < result.scenes.length; i++) {
        await generateAssetsForScene(i, result);
      }
      setStatus(AppStatus.READY);
    } catch (err: any) {
      setError("Failed to create script blueprint. Please try again or check your API key.");
      setStatus(AppStatus.IDLE);
    }
  };

  /* Decodes raw PCM audio data from Gemini TTS */
  const decodeAudioData = async (data: Uint8Array): Promise<AudioBuffer> => {
    initAudio();
    const ctx = audioContextRef.current!;
    // The data is raw 16-bit PCM, no header.
    const dataInt16 = new Int16Array(data.buffer, data.byteOffset, data.length / 2);
    const frameCount = dataInt16.length;
    const buffer = ctx.createBuffer(1, frameCount, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  };

  const stopPlayback = () => {
    if (currentSourceRef.current) {
      currentSourceRef.current.onended = null;
      currentSourceRef.current.stop();
      currentSourceRef.current = null;
    }
  };

  // State-driven playback logic to avoid stale closures and ensure multi-scene play
  useEffect(() => {
    if (isPlaying && blueprint && blueprint.scenes[currentSceneIndex]?.audioData) {
      const play = async () => {
        stopPlayback();
        const buffer = await decodeAudioData(blueprint.scenes[currentSceneIndex].audioData!);
        const source = audioContextRef.current!.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContextRef.current!.destination);
        
        source.onended = () => {
          if (currentSceneIndex < blueprint.scenes.length - 1) {
            setCurrentSceneIndex(prev => prev + 1);
          } else {
            setIsPlaying(false);
            if (status === AppStatus.THEATER) {
              setTimeout(() => setStatus(AppStatus.READY), 1000);
            }
          }
        };
        
        currentSourceRef.current = source;
        source.start();
      };
      play();
    }
    return () => stopPlayback();
  }, [isPlaying, currentSceneIndex, blueprint]);

  const handleStartTheater = () => {
    if (!blueprint) return;
    setCurrentSceneIndex(0);
    setIsPlaying(true);
    setStatus(AppStatus.THEATER);
  };

  const handleStopTheater = () => {
    setIsPlaying(false);
    setStatus(AppStatus.READY);
  };

  /**
   * High-fidelity Video Export
   * Fixed to include continuous frame updates so visual track isn't dropped by encoder
   */
  const handleExportVideo = async () => {
    if (!blueprint) return;
    
    const readyScenes = blueprint.scenes.filter(s => s.imageUrl && s.audioData);
    if (readyScenes.length === 0) {
      setError("Incomplete assets. Cannot export video.");
      return;
    }

    setIsExporting(true);
    setExportProgress(0);
    initAudio();
    
    const ctx = audioContextRef.current!;
    const dest = ctx.createMediaStreamDestination();
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const canvasCtx = canvas.getContext('2d')!;
    
    // Capture stream at 30fps
    const stream = canvas.captureStream(30);
    stream.addTrack(dest.stream.getAudioTracks()[0]);

    // Use WebM for broadest in-browser support
    const recorder = new MediaRecorder(stream, { 
      mimeType: 'video/webm;codecs=vp9,opus',
      videoBitsPerSecond: 5000000 // 5Mbps for high quality
    });
    
    const chunks: Blob[] = [];
    recorder.ondataavailable = e => chunks.push(e.data);
    
    const exportPromise = new Promise<void>((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${blueprint.video_title.replace(/\s+/g, '_')}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        resolve();
      };
    });

    recorder.start();

    for (let i = 0; i < readyScenes.length; i++) {
      const scene = readyScenes[i];
      setExportProgress(Math.round(((i + 1) / readyScenes.length) * 100));

      // 1. Pre-load image for this scene
      const img = new Image();
      img.src = scene.imageUrl!;
      await new Promise(res => img.onload = res);

      // 2. Setup Audio Source
      const buffer = await decodeAudioData(scene.audioData!);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(dest);
      
      let sceneActive = true;
      source.onended = () => { sceneActive = false; };
      source.start();

      // 3. Continuous Rendering Loop for Scene Duration
      // This ensures the video track receives constant frame updates
      const drawFrame = () => {
        if (!sceneActive) return;

        // Black background
        canvasCtx.fillStyle = '#000';
        canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw Main Image (Aspect Fill)
        const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const x = (canvas.width - w) / 2;
        const y = (canvas.height - h) / 2;
        canvasCtx.drawImage(img, x, y, w, h);

        // Draw Subtitle Box
        canvasCtx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        const boxHeight = 120;
        canvasCtx.fillRect(0, canvas.height - boxHeight, canvas.width, boxHeight);
        
        // Draw Text
        canvasCtx.fillStyle = 'white';
        canvasCtx.font = 'bold 32px Inter, sans-serif';
        canvasCtx.textAlign = 'center';
        canvasCtx.textBaseline = 'middle';
        
        // Simple wrap logic
        const words = scene.narration_text.split(' ');
        let line = '';
        const lines = [];
        const maxWidth = canvas.width - 100;

        for (let n = 0; n < words.length; n++) {
          let testLine = line + words[n] + ' ';
          let metrics = canvasCtx.measureText(testLine);
          if (metrics.width > maxWidth && n > 0) {
            lines.push(line);
            line = words[n] + ' ';
          } else {
            line = testLine;
          }
        }
        lines.push(line);

        lines.forEach((l, idx) => {
          canvasCtx.fillText(l, canvas.width / 2, (canvas.height - boxHeight / 2) + (idx - (lines.length - 1) / 2) * 40);
        });

        requestAnimationFrame(drawFrame);
      };

      drawFrame();

      // Wait for audio to finish before moving to next scene
      await new Promise(res => source.onended = res);
    }

    recorder.stop();
    await exportPromise;
    setIsExporting(false);
  };

  const handleExportBlueprint = () => {
    if (!blueprint) return;
    const blob = new Blob([JSON.stringify(blueprint, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${blueprint.video_title.replace(/\s+/g, '_')}_blueprint.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center pb-32">
      <header className="w-full max-w-6xl flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/20">
            <Video className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Content Factory</h1>
            <p className="text-slate-400 text-sm">Triple-Thread Production Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {blueprint && (
            <div className="flex gap-2">
              <button 
                onClick={handleExportVideo}
                disabled={isExporting}
                className="bg-white text-slate-900 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
              >
                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
                {isExporting ? `Compiling ${exportProgress}%` : 'Export MP4'}
              </button>
              <button 
                onClick={handleExportBlueprint}
                className="glass px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-700 transition-all flex items-center gap-2 border border-indigo-500/30"
              >
                <Download className="w-4 h-4" />
                Blueprint
              </button>
            </div>
          )}
          <button 
            onClick={() => window.aistudio?.openSelectKey()}
            className="glass px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-700 transition-all flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            API Key
          </button>
        </div>
      </header>

      <main className="w-full max-w-6xl space-y-8">
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="glass rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-600/10 blur-[100px] pointer-events-none" />
              <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
                Video Orchestrator
              </h2>
              <div className="flex w-full gap-3">
                <input 
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter a topic... eg. Why is the sky blue?"
                  className="flex-1 bg-slate-800/50 border border-slate-700 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  disabled={status === AppStatus.GENERATING_BLUEPRINT || status === AppStatus.GENERATING_ASSETS}
                />
                <button 
                  onClick={handleCreateBlueprint}
                  disabled={status === AppStatus.GENERATING_BLUEPRINT || status === AppStatus.GENERATING_ASSETS}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/30 whitespace-nowrap"
                >
                  {status === AppStatus.GENERATING_BLUEPRINT || status === AppStatus.GENERATING_ASSETS ? 
                    <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  {status === AppStatus.GENERATING_BLUEPRINT ? 'Scripting' : status === AppStatus.GENERATING_ASSETS ? 'Asset Build' : 'Generate'}
                </button>
              </div>
              {error && (
                <div className="mt-4 flex items-center gap-2 p-3 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                  <button onClick={() => setError(null)} className="ml-auto hover:text-white"><X className="w-4 h-4" /></button>
                </div>
              )}
            </section>

            {blueprint && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold flex items-center gap-2 text-indigo-400">
                    <ChevronRight className="w-5 h-5" />
                    Production Storyboard
                  </h3>
                  <button 
                    onClick={handleStartTheater}
                    disabled={status === AppStatus.GENERATING_ASSETS}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-slate-900 rounded-full font-bold hover:scale-105 transition-all shadow-xl disabled:opacity-50"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Launch Theater
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {blueprint.scenes.map((scene, idx) => (
                    <SceneItem 
                      key={scene.scene_id} 
                      scene={scene} 
                      status={sceneStatuses[idx]} 
                      isActive={currentSceneIndex === idx && isPlaying}
                      onRetry={() => generateAssetsForScene(idx, blueprint)}
                      onPlay={() => {
                        setCurrentSceneIndex(idx);
                        setIsPlaying(true);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <section className="glass rounded-3xl p-6 border border-slate-800 shadow-xl h-fit">
              <div className="flex items-center gap-2 mb-6 text-indigo-400">
                <BarChart3 className="w-5 h-5" />
                <h3 className="font-bold uppercase tracking-widest text-xs">Production Metrics</h3>
              </div>
              
              <div className="space-y-6">
                <UsageMetric title="Scripting (Director)" subtitle="Gemini 3 Pro" stats={usage.director} color="blue" />
                <UsageMetric title="Visuals (Painter)" subtitle="Gemini 2.5 Image" stats={usage.painter} color="purple" />
                <UsageMetric title="Voice (Narration)" subtitle="Gemini 2.5 TTS" stats={usage.voice} color="indigo" />
                
                <div className="pt-6 border-t border-slate-800">
                  <div className="flex justify-between items-end">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Total Usage</span>
                    <span className="text-2xl font-black text-white">
                      {(usage.director.totalTokens + usage.painter.totalTokens + usage.voice.totalTokens).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="glass rounded-3xl p-6 border border-slate-800 bg-indigo-500/5">
              <div className="flex items-center gap-2 mb-3 text-slate-400">
                <Info className="w-4 h-4" />
                <h4 className="text-sm font-bold">Smart Export</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                "Export MP4" compiles your storyboard into a high-quality video file with synced audio and burning subtitles. 
                Please keep this tab visible during compilation for best results.
              </p>
            </section>
          </div>
        </section>
      </main>

      {status === AppStatus.THEATER && blueprint && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center p-4 md:p-12 animate-in fade-in duration-500">
          <button onClick={handleStopTheater} className="absolute top-8 right-8 p-3 glass rounded-full hover:bg-slate-800 transition-all z-10"><X className="w-6 h-6" /></button>
          <div className="w-full max-w-6xl aspect-video relative group overflow-hidden rounded-3xl shadow-[0_0_100px_rgba(79,70,229,0.3)] bg-black">
            <div className="absolute inset-0">
              {blueprint.scenes[currentSceneIndex].imageUrl ? (
                <img 
                  key={currentSceneIndex} 
                  src={blueprint.scenes[currentSceneIndex].imageUrl} 
                  className="w-full h-full object-cover animate-in fade-in duration-1000 scale-105" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-700"><ImageIcon className="w-24 h-24 opacity-10" /></div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30" />
            </div>
            <div className="absolute bottom-12 inset-x-0 flex justify-center px-12 text-center pointer-events-none">
              <p className="text-2xl md:text-3xl font-medium leading-tight max-w-4xl text-white drop-shadow-2xl bg-black/40 backdrop-blur-md px-8 py-4 rounded-3xl border border-white/10">
                {blueprint.scenes[currentSceneIndex].narration_text}
              </p>
            </div>
            <div className="absolute bottom-0 inset-x-0 h-1 bg-white/10">
              <div 
                className="h-full bg-indigo-500 transition-all duration-300 shadow-[0_0_15px_rgba(99,102,241,1)]" 
                style={{ width: `${((currentSceneIndex + 1) / blueprint.scenes.length) * 100}%` }} 
              />
            </div>
            <div className="absolute top-8 left-8 flex items-center gap-4">
               <div className="bg-indigo-600 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg">
                 <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                 Scene {currentSceneIndex + 1} / {blueprint.scenes.length}
               </div>
               <h4 className="text-white/60 text-sm font-medium drop-shadow-md">{blueprint.video_title}</h4>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SceneItem: React.FC<{ 
  scene: Scene; 
  status?: 'idle' | 'loading' | 'ready' | 'error'; 
  isActive: boolean;
  onRetry: () => void;
  onPlay: () => void;
}> = ({ scene, status, isActive, onRetry, onPlay }) => {
  return (
    <div className={`glass rounded-2xl p-4 border transition-all duration-300 ${isActive ? 'border-indigo-500 ring-1 ring-indigo-500 bg-indigo-500/10' : 'border-slate-800'}`}>
      <div className="aspect-video bg-slate-800 rounded-xl overflow-hidden mb-3 relative group">
        {scene.imageUrl ? (
          <img src={scene.imageUrl} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            {status === 'loading' ? (
              <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
            ) : status === 'error' ? (
              <AlertTriangle className="w-8 h-8 text-red-500" />
            ) : (
              <div className="w-full h-full bg-slate-700/50" />
            )}
          </div>
        )}
        
        {status === 'ready' && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none group-hover:pointer-events-auto">
            <button 
              onClick={onPlay}
              className="bg-white text-slate-900 p-3 rounded-full shadow-xl hover:scale-110 transition-transform"
            >
              <Play className="w-5 h-5 fill-current" />
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 bg-red-950/40 backdrop-blur-sm flex items-center justify-center">
            <button 
              onClick={onRetry}
              className="flex items-center gap-2 bg-white text-slate-900 px-4 py-2 rounded-full font-bold text-xs hover:scale-105 transition-all shadow-xl"
            >
              <RefreshCw className="w-3 h-3" />
              Fix Scene
            </button>
          </div>
        )}
      </div>
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Scene {scene.scene_id}</span>
        {status === 'loading' && <span className="text-[10px] text-indigo-400 animate-pulse font-bold">SYNTHESIZING</span>}
        {status === 'ready' && <span className="text-[10px] text-green-500 font-bold">SYNCED</span>}
      </div>
      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed h-8 italic">{scene.narration_text}</p>
    </div>
  );
};

const UsageMetric: React.FC<{ 
  title: string; 
  subtitle: string; 
  stats: TokenUsage; 
  color: 'blue' | 'purple' | 'indigo' 
}> = ({ title, subtitle, stats, color }) => {
  const colorMap = { blue: 'bg-blue-500', purple: 'bg-purple-500', indigo: 'bg-indigo-500' };
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="text-sm font-bold text-white">{title}</h4>
          <p className="text-[10px] text-slate-500 font-medium">{subtitle}</p>
        </div>
        <span className="text-xs font-mono text-slate-400">{stats.totalTokens.toLocaleString()}</span>
      </div>
      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full ${colorMap[color]} transition-all duration-1000`} style={{ width: `${Math.min(100, (stats.totalTokens / 5000) * 100)}%` }} />
      </div>
      <div className="flex justify-between text-[9px] font-bold uppercase text-slate-600 tracking-tighter">
        <span>In: {stats.promptTokens}</span>
        <span>Out: {stats.candidatesTokens}</span>
      </div>
    </div>
  );
};

export default App;
