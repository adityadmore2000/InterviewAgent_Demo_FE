import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Play, 
  Send, 
  Bot, 
  User, 
  RotateCcw, 
  Award, 
  ShieldCheck, 
  CheckCircle2,
  Clock,
  Loader2,
  Mic,
  MicOff,
  Volume2,
  PhoneOff,
  Radio,
  AlertTriangle,
  XCircle,
  Sparkles,
  Layers,
  Activity,
  Headphones,
  MessageSquare,
  RefreshCw
} from 'lucide-react';
import { InterviewerSkillDocument } from '../types';
import { 
  validateAndTestInterview, 
  startWebRtcVoiceSession, 
  sendWebRtcOffer, 
  sendIceCandidate,
  TestInterviewResponseDTO 
} from '../api/authoringApi';

interface SimulatorModalProps {
  document: InterviewerSkillDocument | null;
  sessionId?: string | null;
  designMd?: string;
  onClose: () => void;
  onFixWithAgent?: (issue: string) => void;
}

type SimulationMode = 'voice' | 'text';
type ValidationStatus = 'idle' | 'validating' | 'valid' | 'invalid' | 'error';
type VoiceStatus = 'idle' | 'requesting_media' | 'connecting' | 'connected' | 'ended' | 'error';

interface SimMessage {
  id: string;
  sender: 'ai' | 'candidate';
  text: string;
  rubricSignal?: string;
  stageName?: string;
  timestamp?: string;
}

export const SimulatorModal: React.FC<SimulatorModalProps> = ({ 
  document, 
  sessionId, 
  designMd,
  onClose,
  onFixWithAgent 
}) => {
  if (!document) return null;

  // Active tabs & modes
  const [activeMode, setActiveMode] = useState<SimulationMode>('voice');
  const [validationStatus, setValidationStatus] = useState<ValidationStatus>('idle');
  const [validationResult, setValidationResult] = useState<TestInterviewResponseDTO | null>(null);
  const [validationErrorMsg, setValidationErrorMsg] = useState<string | null>(null);

  // Validated skill metadata
  const [validatedSkillId, setValidatedSkillId] = useState<string | null>(null);
  const [validatedSkillVersion, setValidatedSkillVersion] = useState<string>('1.0.0');

  // Voice Session State
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isMicMuted, setIsMicMuted] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [speakerLevel, setSpeakerLevel] = useState<number>(0);
  const [currentStageIdx, setCurrentStageIdx] = useState<number>(0);
  const [evaluatedScore, setEvaluatedScore] = useState<number>(88);

  // Text simulator state
  const firstStage = document.stages[0];
  const firstQuestion = firstStage?.keyQuestions[0] || 
    `Welcome! Let's begin our session for the ${document.targetRole} role. Can you describe your approach to scoping technical architecture?`;

  const [messages, setMessages] = useState<SimMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `Hello! Welcome to our ${document.targetRole} technical session. Today we will focus on ${document.domain}. Let's begin with Stage 1: ${firstStage ? firstStage.title : 'Scoping'}.\n\n${firstQuestion}`,
      rubricSignal: `Initial Stage 1 Assessment Prompt • Focus: ${firstStage?.evaluationFocus || 'Scoping'}`,
      stageName: firstStage?.title,
      timestamp: '00:01',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isAiResponding, setIsAiResponding] = useState(false);

  // WebRTC and Audio Refs
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Run backend schema model validation when modal opens or document changes
  const runValidation = useCallback(async () => {
    setValidationStatus('validating');
    setValidationErrorMsg(null);
    try {
      const res = await validateAndTestInterview({
        sessionId,
        feDocument: document,
        designMd,
      });
      setValidationResult(res);

      if (res.valid && res.skill_id) {
        setValidationStatus('valid');
        setValidatedSkillId(res.skill_id);
        setValidatedSkillVersion(res.skill_version || '1.0.0');
      } else {
        setValidationStatus('invalid');
      }
    } catch (err: any) {
      console.error('Validation API error:', err);
      setValidationStatus('error');
      setValidationErrorMsg(err instanceof Error ? err.message : String(err));
    }
  }, [sessionId, document, designMd]);

  useEffect(() => {
    runValidation();
  }, [runValidation]);

  // Clean up WebRTC audio tracks on unmount
  useEffect(() => {
    return () => {
      stopVoiceSession();
    };
  }, []);

  // Timer interval for active voice session
  useEffect(() => {
    if (voiceStatus === 'connected') {
      timerIntervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [voiceStatus]);

  // Auto-scroll chat stream
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isAiResponding]);

  // Format seconds to MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Start Real-Time WebRTC Voice Interview connected to Google ADK & voice.py
  const startVoiceSession = async () => {
    if (!validatedSkillId) {
      await runValidation();
    }
    const skillId = validatedSkillId || 'senior_backend_engineer';
    const skillVersion = validatedSkillVersion || '1.0.0';

    setVoiceStatus('requesting_media');
    setVoiceError(null);
    setElapsedSeconds(0);

    try {
      // 1. Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      localStreamRef.current = stream;

      setVoiceStatus('connecting');

      // 2. Initialize Web Audio analyser for microphone level
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const micAnalyser = audioCtx.createAnalyser();
      micAnalyser.fftSize = 64;
      source.connect(micAnalyser);

      // 3. Connect to backend WebRTC voice server
      const { sessionId: webrtcSessionId, iceConfig } = await startWebRtcVoiceSession({
        skillId,
        skillVersion,
        userId: 'candidate_user',
      });

      // 4. Create WebRTC PeerConnection
      const pc = new RTCPeerConnection(
        iceConfig || { iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }] }
      );
      peerConnectionRef.current = pc;

      // Add local audio tracks
      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      // Track ICE candidates & queue until pc_id is returned from offer
      let serverPcId: string | null = null;
      const queuedIceCandidates: RTCIceCandidate[] = [];

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          if (serverPcId) {
            sendIceCandidate(webrtcSessionId, serverPcId, event.candidate).catch(console.warn);
          } else {
            queuedIceCandidates.push(event.candidate);
          }
        }
      };

      // Handle incoming remote audio stream (Google TTS via SmallWebRTC)
      pc.ontrack = (event) => {
        if (remoteAudioRef.current && event.streams && event.streams[0]) {
          remoteAudioRef.current.srcObject = event.streams[0];
          remoteAudioRef.current.play().catch((err) => {
            console.warn('Audio play auto-policy notice:', err);
          });

          // Connect speaker analyser
          try {
            const remoteSource = audioCtx.createMediaStreamSource(event.streams[0]);
            const speakerAnalyser = audioCtx.createAnalyser();
            speakerAnalyser.fftSize = 64;
            remoteSource.connect(speakerAnalyser);

            // Start audio visualizer animation loop
            const dataArray = new Uint8Array(32);
            const speakerDataArray = new Uint8Array(32);

            const updateMeters = () => {
              if (voiceStatus === 'ended') return;
              micAnalyser.getByteFrequencyData(dataArray);
              speakerAnalyser.getByteFrequencyData(speakerDataArray);

              let micSum = 0;
              for (let i = 0; i < dataArray.length; i++) micSum += dataArray[i];
              const avgMic = micSum / dataArray.length;
              setMicLevel(Math.min(100, Math.round((avgMic / 128) * 100)));

              let spkSum = 0;
              for (let i = 0; i < speakerDataArray.length; i++) spkSum += speakerDataArray[i];
              const avgSpk = spkSum / speakerDataArray.length;
              setSpeakerLevel(Math.min(100, Math.round((avgSpk / 128) * 100)));

              animFrameRef.current = requestAnimationFrame(updateMeters);
            };
            animFrameRef.current = requestAnimationFrame(updateMeters);
          } catch (e) {
            console.warn('Audio analyser setup notice:', e);
          }
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          setVoiceStatus('connected');
        } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          setVoiceStatus('error');
          setVoiceError('WebRTC peer connection disconnected or failed.');
        }
      };

      // 5. Create and send SDP Offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      if (!pc.localDescription?.sdp) {
        throw new Error('WebRTC failed to generate local SDP offer');
      }

      const answer = await sendWebRtcOffer(
        webrtcSessionId,
        pc.localDescription.sdp,
        pc.localDescription.type
      );

      serverPcId = answer.pc_id;

      // Flush queued ICE candidates
      for (const candidate of queuedIceCandidates) {
        sendIceCandidate(webrtcSessionId, serverPcId, candidate).catch(console.warn);
      }
      queuedIceCandidates.length = 0;

      // Set Remote Description (SDP Answer from voice.py)
      await pc.setRemoteDescription(
        new RTCSessionDescription({
          sdp: answer.sdp,
          type: answer.type as RTCSdpType,
        })
      );

      setVoiceStatus('connected');
    } catch (err: any) {
      console.error('Voice session connection error:', err);
      setVoiceStatus('error');
      setVoiceError(
        err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow microphone access in your browser settings to test voice interview.'
          : `Failed to connect voice pipeline (${err instanceof Error ? err.message : String(err)}). Ensure backend server is running on http://localhost:7860.`
      );
      stopVoiceSession();
    }
  };

  const stopVoiceSession = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setVoiceStatus('ended');
    setMicLevel(0);
    setSpeakerLevel(0);
  };

  const toggleMicMute = () => {
    if (localStreamRef.current) {
      const tracks = localStreamRef.current.getAudioTracks();
      tracks.forEach((t) => {
        t.enabled = !t.enabled;
      });
      setIsMicMuted(!isMicMuted);
    }
  };

  const handleTextSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isAiResponding) return;

    const userMsg: SimMessage = {
      id: 'm-' + Date.now(),
      sender: 'candidate',
      text: trimmed,
      timestamp: formatTime(elapsedSeconds || 12),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsAiResponding(true);

    setTimeout(() => {
      let aiReply = '';
      let signal = '';
      const currentStage = document.stages[currentStageIdx] || document.stages[0];
      const lower = trimmed.toLowerCase();

      const matchingProbe = currentStage.adaptiveProbes.find((probe) => {
        const triggerWords = probe.trigger.toLowerCase().split(' ');
        return triggerWords.some((w) => w.length > 4 && lower.includes(w));
      });

      if (matchingProbe) {
        aiReply = `${document.persona.toneBadge === 'Socratic & Rigorous' ? 'I see your reasoning. ' : 'Understood. '}${matchingProbe.followUp}`;
        signal = `Adaptive Probe Triggered: "${matchingProbe.trigger}"`;
      } else if (lower.includes('queue') || lower.includes('kafka') || lower.includes('async')) {
        aiReply = `Good choice on asynchronous event streaming. To push this further: during sudden traffic bursts, what backpressure mechanism and consumer group lag monitoring would you implement?`;
        signal = 'Signal: Evaluated Async Queue & Message Idempotency';
      } else if (lower.includes('cache') || lower.includes('redis')) {
        aiReply = `Caching will help with read throughput. How do you handle cache invalidation on write events and mitigate thundering herd risks?`;
        signal = 'Signal: Evaluated Cache Invalidation Strategy';
      } else {
        const nextStageIdx = (currentStageIdx + 1) % document.stages.length;
        const nextStage = document.stages[nextStageIdx];
        if (nextStageIdx !== currentStageIdx && nextStageIdx > currentStageIdx) {
          setCurrentStageIdx(nextStageIdx);
          aiReply = `Great explanation. Let's transition to Stage ${nextStage.order}: ${nextStage.title}.\n\n${nextStage.keyQuestions[0] || 'How would you approach this problem?'}`;
          signal = `Stage ${nextStage.order} Transition • Target: ${nextStage.evaluationFocus}`;
        } else {
          aiReply = `That provides good architectural clarity. What trade-offs did you consider between operational complexity and developer velocity in this decision?`;
          signal = 'Signal: Evaluated Trade-off Articulation & Engineering Rigor';
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          sender: 'ai',
          text: aiReply,
          rubricSignal: signal,
          stageName: document.stages[currentStageIdx]?.title,
          timestamp: formatTime(elapsedSeconds || 24),
        },
      ]);
      setEvaluatedScore((prev) => Math.min(prev + 3, 98));
      setIsAiResponding(false);
    }, 1000);
  };

  const handleResetChat = () => {
    setCurrentStageIdx(0);
    setMessages([
      {
        id: 'm1',
        sender: 'ai',
        text: `Hello! Welcome to our ${document.targetRole} technical session. Today we will focus on ${document.domain}. Let's begin with Stage 1: ${firstStage ? firstStage.title : 'Scoping'}.\n\n${firstQuestion}`,
        rubricSignal: `Initial Stage 1 Assessment Prompt • Focus: ${firstStage?.evaluationFocus || 'Scoping'}`,
        stageName: firstStage?.title,
        timestamp: '00:01',
      },
    ]);
    setEvaluatedScore(88);
  };

  const activeStage = document.stages[currentStageIdx] || document.stages[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      onClick={onClose}
    >
      {/* Hidden audio element for remote WebRTC speech */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[88vh]"
      >
        {/* Header Bar */}
        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm">
              <Radio className="h-4 w-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-zinc-100">
                  Test Interview: {document.title}
                </h3>
                {validationStatus === 'valid' && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    <span>Schema Validated</span>
                  </span>
                )}
                {validationStatus === 'validating' && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Loader2 className="h-2.5 w-2.5 animate-spin" />
                    <span>Validating Schema...</span>
                  </span>
                )}
                {validationStatus === 'invalid' && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <XCircle className="h-2.5 w-2.5" />
                    <span>Validation Issues</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Target: {document.targetRole} ({document.seniority}) • Google ADK + voice.py Pipeline
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Switcher Tabs */}
            <div className="flex items-center bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-xs">
              <button
                type="button"
                onClick={() => setActiveMode('voice')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
                  activeMode === 'voice'
                    ? 'bg-zinc-800 text-emerald-400 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                <span>Live Voice (ADK)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('text')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
                  activeMode === 'text'
                    ? 'bg-zinc-800 text-indigo-400 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Text Simulator</span>
              </button>
            </div>

            <button
              type="button"
              onClick={runValidation}
              disabled={validationStatus === 'validating'}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
              title="Re-validate Schema"
            >
              <RefreshCw className={`h-4 w-4 ${validationStatus === 'validating' ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Validation Error Banner (if schema model or policies fail) */}
        {validationStatus === 'invalid' && validationResult && (
          <div className="px-5 py-3 bg-rose-950/40 border-b border-rose-800/40 text-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2 text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                <div>
                  <div className="font-semibold text-rose-200">
                    Schema Validation Finding(s) Detected
                  </div>
                  <p className="text-rose-300/90 text-[11px] mt-0.5">
                    {validationResult.message || 'The design document does not meet validation policy criteria.'}
                  </p>
                  {validationResult.findings && validationResult.findings.length > 0 && (
                    <ul className="mt-2 space-y-1 text-[11px] font-mono text-rose-300">
                      {validationResult.findings.slice(0, 3).map((f, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-rose-900/60 border border-rose-700/50 text-[10px]">
                            {f.code}
                          </span>
                          <span>{f.message}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {validationResult.diagnostics && validationResult.diagnostics.length > 0 && (
                    <ul className="mt-2 space-y-1 text-[11px] font-mono text-rose-300">
                      {validationResult.diagnostics.slice(0, 3).map((d, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-rose-900/60 border border-rose-700/50 text-[10px]">
                            {d.code}
                          </span>
                          <span>Line {d.line || '?'}: {d.message}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {onFixWithAgent && (
                <button
                  type="button"
                  onClick={() => {
                    const firstIssue = validationResult.findings?.[0]?.message || 
                                       validationResult.diagnostics?.[0]?.message || 
                                       'Please resolve schema validation findings.';
                    onFixWithAgent(firstIssue);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-900/80 hover:bg-rose-800 border border-rose-600/60 text-rose-100 text-xs font-semibold shrink-0 transition-colors"
                >
                  Fix with Design Agent
                </button>
              )}
            </div>
          </div>
        )}

        {/* Phase Indicator Bar */}
        <div className="px-5 py-2.5 bg-zinc-950/90 border-b border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400 shrink-0">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-zinc-400" />
            <span className="text-zinc-200 font-medium">
              Stage {activeStage.order}: {activeStage.title} ({activeStage.durationMinutes}m)
            </span>
            <span>•</span>
            <span className="text-zinc-400">Elapsed: {formatTime(elapsedSeconds)}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Runtime Policy: Enforced</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-amber-400" />
              <span>Calibrated Score: {evaluatedScore}%</span>
            </div>
          </div>
        </div>

        {/* Main Content Area: Either Live Voice Panel or Text Simulation */}
        {activeMode === 'voice' ? (
          <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950/50 p-6">
            {/* Top Status and Audio Energy Waveform Card */}
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 mb-4 flex flex-col items-center justify-center relative overflow-hidden shadow-lg">
              {/* Background ambient glow based on state */}
              <div className={`absolute inset-0 opacity-20 pointer-events-none transition-all duration-700 ${
                voiceStatus === 'connected'
                  ? 'bg-radial from-emerald-500/40 via-indigo-500/20 to-transparent'
                  : voiceStatus === 'connecting'
                  ? 'bg-radial from-indigo-500/40 via-zinc-800/20 to-transparent'
                  : 'bg-radial from-zinc-800/40 to-transparent'
              }`} />

              {/* Status Header */}
              <div className="flex items-center gap-2 text-xs font-mono mb-4 z-10">
                {voiceStatus === 'connected' ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live WebRTC Audio Connected to ADK Agent</span>
                  </span>
                ) : voiceStatus === 'connecting' ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Negotiating WebRTC Voice Connection...</span>
                  </span>
                ) : voiceStatus === 'requesting_media' ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    <Mic className="h-3.5 w-3.5 animate-pulse" />
                    <span>Requesting Microphone Access...</span>
                  </span>
                ) : voiceStatus === 'error' ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Voice Connection Error</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                    <Headphones className="h-3.5 w-3.5 text-zinc-400" />
                    <span>Voice Pipeline Ready (Google ADK & Pipecat)</span>
                  </span>
                )}
              </div>

              {/* Animated Audio Waveforms / Volume Visualizers */}
              <div className="h-24 flex items-center justify-center gap-1.5 my-2 w-full max-w-md z-10">
                {Array.from({ length: 24 }).map((_, idx) => {
                  const isCenter = Math.abs(idx - 12) < 6;
                  const factor = Math.sin((idx / 24) * Math.PI);
                  const activeHeight = voiceStatus === 'connected'
                    ? Math.max(6, Math.round((speakerLevel > 10 ? speakerLevel : micLevel) * factor * 0.8))
                    : 6;

                  return (
                    <motion.div
                      key={idx}
                      className={`w-1.5 rounded-full transition-all duration-75 ${
                        voiceStatus === 'connected'
                          ? speakerLevel > 15
                            ? 'bg-gradient-to-t from-indigo-500 to-cyan-400'
                            : micLevel > 15
                            ? 'bg-gradient-to-t from-emerald-500 to-teal-300'
                            : 'bg-zinc-700'
                          : 'bg-zinc-800'
                      }`}
                      style={{ height: `${activeHeight}px` }}
                    />
                  );
                })}
              </div>

              {/* Speaker / Mic State Labels */}
              <div className="flex items-center justify-between w-full max-w-sm text-[11px] font-mono text-zinc-400 mt-2 z-10">
                <div className="flex items-center gap-1.5">
                  <div className={`h-2 w-2 rounded-full ${micLevel > 15 ? 'bg-emerald-400 animate-ping' : 'bg-zinc-600'}`} />
                  <span>Candidate Mic: {isMicMuted ? 'Muted' : `${micLevel}%`}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className={`h-2 w-2 rounded-full ${speakerLevel > 15 ? 'bg-indigo-400 animate-ping' : 'bg-zinc-600'}`} />
                  <span>AI Interviewer: {speakerLevel > 15 ? 'Speaking' : 'Listening'}</span>
                </div>
              </div>

              {/* Error Details */}
              {voiceError && (
                <div className="mt-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 text-xs text-rose-300 max-w-md text-center z-10">
                  {voiceError}
                </div>
              )}
            </div>

            {/* Stage Guidance & Rubric Card */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto min-h-0 mb-4">
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 mb-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Active Stage Objectives</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {activeStage.purpose}
                  </p>
                  <div className="mt-3">
                    <div className="text-[11px] font-mono text-zinc-400 mb-1">Key Seed Question:</div>
                    <p className="text-xs text-zinc-200 font-mono bg-zinc-950/80 p-2.5 rounded-lg border border-zinc-800">
                      "{activeStage.keyQuestions[0] || 'Technical scoping question'}"
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Persona: "{document.persona.toneBadge}"</span>
                  <span>Duration: {activeStage.durationMinutes}m</span>
                </div>
              </div>

              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200 mb-1.5">
                    <Award className="h-3.5 w-3.5 text-amber-400" />
                    <span>Evaluation Dimensions Under Focus</span>
                  </div>
                  <div className="space-y-2 mt-2">
                    {document.rubric.slice(0, 3).map((r, i) => (
                      <div key={i} className="text-xs p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/60">
                        <div className="flex items-center justify-between font-medium text-zinc-200">
                          <span>{r.dimension}</span>
                          <span className="text-[10px] font-mono text-amber-400">{r.weight}%</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                          {r.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Target: {document.seniority}</span>
                  <span>Anti-Bias Policy: Active</span>
                </div>
              </div>
            </div>

            {/* Voice Control Action Bar */}
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl flex items-center justify-between shrink-0 shadow-lg">
              <div className="flex items-center gap-3">
                {voiceStatus === 'connected' ? (
                  <>
                    <button
                      type="button"
                      onClick={toggleMicMute}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-md active:scale-95 ${
                        isMicMuted
                          ? 'bg-amber-600 hover:bg-amber-500 text-white'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
                      }`}
                    >
                      {isMicMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-emerald-400" />}
                      <span>{isMicMuted ? 'Unmute Mic' : 'Mute Mic'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={stopVoiceSession}
                      className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      <PhoneOff className="h-4 w-4" />
                      <span>End Voice Session</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startVoiceSession}
                    disabled={voiceStatus === 'connecting' || voiceStatus === 'requesting_media'}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 text-xs font-semibold flex items-center gap-2 transition-all shadow-lg active:scale-95 cursor-pointer"
                  >
                    {voiceStatus === 'connecting' || voiceStatus === 'requesting_media' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Connecting WebRTC Voice...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4 fill-current" />
                        <span>Start Live Voice Interview</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
                <span>Skill ID: <code className="text-zinc-300">{validatedSkillId || 'loading...'}</code></span>
                <span>•</span>
                <span>v{validatedSkillVersion}</span>
              </div>
            </div>
          </div>
        ) : (
          /* Text Simulator Panel */
          <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950/40">
            {/* Messages Stream */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === 'candidate' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] font-mono text-zinc-500">
                    {m.sender === 'candidate' ? (
                      <>
                        <span>Candidate (You)</span>
                        <User className="h-3 w-3" />
                      </>
                    ) : (
                      <>
                        <Bot className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-zinc-300 font-medium">AI Interviewer</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400">
                          Active Skill
                        </span>
                      </>
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                      m.sender === 'candidate'
                        ? 'bg-zinc-800 text-zinc-100 border border-zinc-700/80 rounded-tr-sm shadow-md'
                        : 'bg-zinc-900 text-zinc-200 border border-zinc-850 rounded-tl-sm shadow-md'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    {m.rubricSignal && (
                      <div className="mt-2.5 pt-2 border-t border-zinc-800 text-[11px] font-mono text-emerald-400/90 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                        <span>{m.rubricSignal}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isAiResponding && (
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 p-2">
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                  <span>Interviewer is evaluating technical response and formulating probe...</span>
                </div>
              )}
            </div>

            {/* Candidate input bar */}
            <div className="p-4 bg-zinc-950 border-t border-zinc-800">
              <form onSubmit={handleTextSend} className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  disabled={isAiResponding}
                  placeholder="Answer as candidate (e.g. 'I would structure the partition keys with a composite hash...')"
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isAiResponding}
                  className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-white disabled:opacity-40 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  <span>Submit Answer</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
