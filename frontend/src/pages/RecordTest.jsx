// frontend/src/pages/RecordTest.jsx
import { useState, useRef, useEffect } from "react";
import { FiMic, FiPause, FiPlay, FiSquare } from "react-icons/fi";
import { analyzeMentalState, saveRecordingSession } from "../services/api"; // see note below
import { useNavigate } from "react-router-dom";
import "../styles/pages/record.css";

/**
 * Recording page with:
 * - instruction modal
 * - randomized prompts (questions, words, paragraphs)
 * - gesture + breathing prompts
 * - simple VAD (AudioContext RMS) to mark if user spoke after prompt
 * - sends two forms:
 *    1) analyzeMentalState(formData) - existing analysis endpoint (audio + video)
 *    2) /recording/session - save metadata & file (optional)
 *
 * NOTE: You must have analyzeMentalState and saveRecordingSession in frontend/services/api.
 */

const PROMPTS_TEXT = [
  // questions (deeper)
  "Tell me about your day in a couple of sentences.",
  "Describe a recent moment that made you smile.",
  "Explain a small challenge you faced this week and how you handled it.",
  // paragraphs (for fluency)
  "Read this: 'Today is a new opportunity to grow. I am learning to understand myself better.'",
  "Read: 'I am present in this moment. I notice my breath and sensations.'",
  // short phrases / words (language neutral fallback)
  "Say: Apple, River, Morning, Peace.",
  "Say: Hello, Yes, No, Thank you.",
  // gestures / breathing (display only)
  "Breathe slowly: Inhale... 1, 2, 3... Exhale.",
  "Please smile gently for 2 seconds.",
];

const GESTURE_PROMPTS = [
  "Smile gently",
  "Raise your eyebrows briefly",
  "Relax your shoulders",
];

const BREATH_PROMPTS = ["Take a slow deep breath — inhale... exhale."];

export default function RecordTest() {
  const [showInstructions, setShowInstructions] = useState(true);
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [timer, setTimer] = useState(0);
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [promptsUsed, setPromptsUsed] = useState([]); // { prompt, shown_at, spoke (bool), speak_timestamp? }
  const [analyzing, setAnalyzing] = useState(false);

  const videoRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const promptIntervalRef = useRef(null);
  const vadIntervalRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const sourceRef = useRef(null);

  const navigate = useNavigate();

  // --------- VAD helpers ----------
  const setupVAD = (stream) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContext();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      sourceRef.current = source;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      const bufferLength = analyser.fftSize;
      const dataArray = new Uint8Array(bufferLength);
      dataArrayRef.current = dataArray;
    } catch (e) {
      console.warn("VAD setup failed:", e);
    }
  };

  const getRMS = () => {
    try {
      const analyser = analyserRef.current;
      const data = dataArrayRef.current;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      return rms;
    } catch (e) {
      return 0;
    }
  };

  // Mark prompt as spoken if RMS crosses threshold within window
  const startVADLoop = () => {
    // run every 200ms and check RMS; if above threshold, mark last prompt as spoken
    vadIntervalRef.current = setInterval(() => {
      const rms = getRMS();
      // threshold empirical - tune as needed
      const THRESH = 0.015;
      if (rms > THRESH && promptsUsed.length > 0) {
        // mark last prompt as spoken if not already
        setPromptsUsed((prev) => {
          const copy = [...prev];
          const last = copy[copy.length - 1];
          if (last && !last.spoke) {
            last.spoke = true;
            last.speak_rms = rms;
            last.speak_at = Date.now();
          }
          return copy;
        });
      }
    }, 250);
  };

  const stopVADLoop = () => {
    try {
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    } catch (e) {}
    try {
      if (sourceRef.current) sourceRef.current.disconnect();
      if (analyserRef.current) analyserRef.current.disconnect();
      if (audioContextRef.current && audioContextRef.current.state !== "closed")
        audioContextRef.current.close();
    } catch (e) {}
    audioContextRef.current = null;
    analyserRef.current = null;
    sourceRef.current = null;
  };

  // --------- Prompt rotation ----------
  const getRandomPrompt = () => {
    // Weighted random: mostly text prompts, occasionally gesture/breath
    const r = Math.random();
    if (r < 0.12) {
      return BREATH_PROMPTS[Math.floor(Math.random() * BREATH_PROMPTS.length)];
    }
    if (r < 0.22) {
      return GESTURE_PROMPTS[
        Math.floor(Math.random() * GESTURE_PROMPTS.length)
      ];
    }
    return PROMPTS_TEXT[Math.floor(Math.random() * PROMPTS_TEXT.length)];
  };

  const startPromptRotation = () => {
    // Immediately show one
    const first = getRandomPrompt();
    showPrompt(first);
    // rotate every 10-14 seconds (random)
    promptIntervalRef.current = setInterval(() => {
      const p = getRandomPrompt();
      showPrompt(p);
    }, 11000); // 11s; setInterval consistent — inside showPrompt we'll timestamp
  };

  const stopPromptRotation = () => {
    clearInterval(promptIntervalRef.current);
    promptIntervalRef.current = null;
  };

  const showPrompt = (text) => {
    setCurrentPrompt(text);
    setPromptsUsed((prev) => [
      ...prev,
      {
        prompt: text,
        shown_at: Date.now(),
        spoke: false,
        speak_at: null,
        speak_rms: null,
      },
    ]);
  };

  // --------- Recording controls ----------
  const startRecording = async () => {
    try {
      setShowInstructions(false);

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
      });

      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});

      // Setup VAD
      setupVAD(stream);
      startVADLoop();

      // MediaRecorder
      const options = { mimeType: "video/webm; codecs=vp9,opus" };
      const recorder = new MediaRecorder(stream, options);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.start(200); // collect in 200ms chunks
      setRecording(true);
      setPaused(false);

      // timer
      let count = 0;
      timerRef.current = setInterval(() => {
        count++;
        setTimer(count);
      }, 1000);

      // prompts
      startPromptRotation();
    } catch (err) {
      console.error("Start recording error:", err);
      alert("Unable to access camera/microphone. Check permissions.");
    }
  };

  const pauseRecording = () => {
    try {
      if (recorderRef.current && recorderRef.current.state === "recording")
        recorderRef.current.pause();
      setPaused(true);
      clearInterval(timerRef.current);
      stopPromptRotation();
    } catch (e) {
      console.warn(e);
    }
  };

  const resumeRecording = () => {
    try {
      if (recorderRef.current && recorderRef.current.state === "paused")
        recorderRef.current.resume();
      setPaused(false);
      // resume timer
      let count = timer;
      timerRef.current = setInterval(() => {
        count++;
        setTimer(count);
      }, 1000);
      // resume prompts
      startPromptRotation();
    } catch (e) {
      console.warn(e);
    }
  };

  // STOP and upload
  const stopRecording = async () => {
    try {
      stopPromptRotation();
      stopVADLoop();

      if (!recorderRef.current) return;
      // stop recorder; onstop handler will run
      recorderRef.current.onstop = async () => {
        // build blob
        const blob = new Blob(chunksRef.current, { type: "video/webm" });

        // Prepare analyze form (existing prediction endpoint expects audio_file + video_file)
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const surveyScore = Number(localStorage.getItem("surveyScore") || 0);
        const behaviorPayload = JSON.parse(
          localStorage.getItem("behaviorPayload") || "{}"
        );

        // ANALYSIS (existing)
        try {
          setAnalyzing(true);
          const formData = new FormData();
          formData.append("email", user.email || "anonymous@example.com");
          formData.append("survey_score", String(surveyScore));
          formData.append("behavior_json", JSON.stringify(behaviorPayload));
          // send same blob as audio/video (your backend handles conversion)
          formData.append("audio_file", blob, "recording.webm");
          formData.append("video_file", blob, "recording.webm");

          // call existing analyze endpoint (wrap in your existing service)
          const analysisRes = await analyzeMentalState(formData); // should return JSON
          // Save analysis locally and navigate
          if (analysisRes && analysisRes.analysis) {
            localStorage.setItem(
              "analysis",
              JSON.stringify(analysisRes.analysis)
            );
          } else {
            // still continue
          }
        } catch (err) {
          console.error("Analysis error:", err);
        }

        // SAVE METADATA to /recording/session
        try {
          const metaFd = new FormData();
          metaFd.append("email", user.email || "anonymous@example.com");
          metaFd.append("duration_seconds", String(timer || 0));
          metaFd.append("prompts_json", JSON.stringify(promptsUsed));
          metaFd.append("notes", "Recorded via web client");

          // include video file for storage
          metaFd.append("video_file", blob, `recording_${Date.now()}.webm`);
          // optionally include audio_file separately if you generate it separately
          await saveRecordingSession(metaFd);
        } catch (err) {
          console.error("Saving session metadata error:", err);
        } finally {
          setAnalyzing(false);
        }

        // cleanup tracks
        try {
          const tracks = streamRef.current?.getTracks() || [];
          tracks.forEach((t) => t.stop());
        } catch (e) {}

        // navigate to results if analysis set
        navigate("/results");
      };

      // stop recorder & other loops
      recorderRef.current.stop();
      clearInterval(timerRef.current);
      setRecording(false);
      setPaused(false);
    } catch (e) {
      console.error("Stop error:", e);
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      try {
        clearInterval(timerRef.current);
        clearInterval(promptIntervalRef.current);
        clearInterval(vadIntervalRef.current);
        stopVADLoop();
      } catch (e) {}
    };
  }, []);

  // instruction modal will optionally allow language selection later
  return (
    <div className="record-page container">
      {/* Instruction modal */}
      {showInstructions && (
        <div className="recording-instruction-overlay">
          <div className="recording-instruction-box">
            <h2 className="rec-title">Before You Start Recording</h2>
            <p className="rec-subtitle">
              Find a quiet place, sit comfortably, look at the camera and speak
              naturally.
            </p>

            <ul className="rec-list">
              <li>Ensure your face is clearly visible in good lighting.</li>
              <li>Look directly at the camera while speaking.</li>
              <li>Avoid background noise for best audio quality.</li>
              <li>Speak naturally, at your normal pace.</li>
            </ul>

            <div className="instr-actions">
              <button
                className="btn btn-primary"
                onClick={() => startRecording()}
              >
                Start Recording
              </button>

              <button
                className="btn btn-ghost"
                onClick={() => {
                  setShowInstructions(false);
                }}
              >
                Skip (Start immediately)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main UI */}
      {!showInstructions && (
        <div className="record-main">
          <h1 className="page-title">Voice & Video Test</h1>
          <p className="subtitle">
            Speak naturally, AI will analyze tone, emotion and behavior.
          </p>

          <div className="video-area">
            <video ref={videoRef} className="video-preview" playsInline muted />
          </div>

          {/* Prompt display */}
          <div className="prompt-area">
            {recording ? (
              <>
                <div className="prompt-box">
                  <strong>Prompt:</strong>
                  <div className="prompt-text">{currentPrompt}</div>
                </div>
                <div className="prompt-info">
                  <small>{promptsUsed.length} prompts shown</small>
                </div>
              </>
            ) : (
              <div className="hint-box">
                Press Start to receive speaking prompts & gestures.
              </div>
            )}
          </div>

          {/* Timer */}
          <div className="timer">
            ⏱ {String(Math.floor(timer / 60)).padStart(2, "0")}:
            {String(timer % 60).padStart(2, "0")}
          </div>

          {/* Controls */}
          <div className="record-btn-row">
            {!recording && (
              <button
                onClick={startRecording}
                className="btn-style bg-green-600 hover:bg-green-500"
              >
                <FiMic /> Start
              </button>
            )}

            {recording && !paused && (
              <button
                onClick={pauseRecording}
                className="btn-style bg-yellow-500 hover:bg-yellow-400"
              >
                <FiPause /> Pause
              </button>
            )}

            {paused && (
              <>
                <button
                  onClick={resumeRecording}
                  className="btn-style bg-blue-600 hover:bg-blue-500"
                >
                  <FiPlay /> Resume
                </button>

                <button
                  onClick={stopRecording}
                  className="btn-style bg-red-600 hover:bg-red-500 animate-pulse"
                >
                  <FiSquare /> Stop & Analyze
                </button>
              </>
            )}

            {recording && !paused && (
              <button
                onClick={stopRecording}
                className="btn-style bg-red-600 hover:bg-red-500 animate-pulse"
              >
                <FiSquare /> Stop & Analyze
              </button>
            )}
          </div>

          {analyzing && (
            <div className="analyzing">Analyzing — please wait...</div>
          )}
        </div>
      )}
    </div>
  );
}
