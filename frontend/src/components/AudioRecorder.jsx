import React, { useState, useRef } from "react";
import { uploadAudio } from "../services/api";

export default function AudioRecorder({ onUploaded }) {
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const user = JSON.parse(localStorage.getItem("user"));

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    chunksRef.current = [];

    mediaRecorderRef.current.ondataavailable = (e) => {
      chunksRef.current.push(e.data);
    };

    mediaRecorderRef.current.onstop = async () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });

      const formData = new FormData();
      formData.append("email", user.email);
      formData.append("file", blob, "recording.webm");

      const res = await uploadAudio(formData);
      onUploaded(res);
    };

    mediaRecorderRef.current.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h3 className="font-semibold mb-2">Voice Analysis</h3>

      {!recording ? (
        <button
          onClick={startRecording}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          🎤 Start Recording
        </button>
      ) : (
        <button
          onClick={stopRecording}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          ⏹ Stop & Upload
        </button>
      )}
    </div>
  );
}
