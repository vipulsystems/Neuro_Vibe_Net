import { useRef, useState } from "react";
import { uploadVideo } from "../services/api";

export default function VideoRecorder({ onUploaded }) {
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const [recording,setRecording] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));

  const startRecording=async()=>{
    const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    videoRef.current.srcObject=stream;

    mediaRecorderRef.current=new MediaRecorder(stream);
    chunksRef.current=[];

    mediaRecorderRef.current.ondataavailable=e=>chunksRef.current.push(e.data);
    mediaRecorderRef.current.onstop=async()=>{
      const blob=new Blob(chunksRef.current,{type:"video/webm"});
      const formData=new FormData();
      formData.append("email",user.email);
      formData.append("file",blob,"recording.webm");
      const res=await uploadVideo(formData);
      onUploaded(res);
    };
    mediaRecorderRef.current.start();
    setRecording(true);
  };

  const stopRecording=()=>{
    mediaRecorderRef.current.stop();
    setRecording(false);
    videoRef.current.srcObject.getTracks().forEach(t=>t.stop());
  };

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h3 className="font-semibold mb-2">Facial Emotion Test</h3>
      <video ref={videoRef} autoPlay className="w-full h-48 bg-black mb-2 rounded" />
      {!recording ? 
        <button onClick={startRecording} className="bg-indigo-600 text-white px-4 py-2 rounded">🎥 Start Recording</button>
      :
        <button onClick={stopRecording} className="bg-red-500 text-white px-4 py-2 rounded">⏹ Stop & Upload</button>
      }
    </div>
  );
}
