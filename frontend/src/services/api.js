// src/services/api.js

const API_URL = "http://127.0.0.1:8000";

// Helper to attach auth headers for JSON requests
const authHeader = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// -------------------------------------------------------
// AUTH
// -------------------------------------------------------

export const registerUser = async (data) => {
  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res;
  } catch (error) {
    console.error("❌ API error:", error);
    alert("Backend unreachable. Check if FastAPI is running.");
    return { ok: false, json: async () => ({}) };
  }
};

const handleResponse = async (res) => {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Request failed");
  }
  return res.json();
};

export const loginUser = async (data) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  return handleResponse(res);
};

// -------------------------------------------------------
// MASTER PREDICTION (survey + behavior + audio + video)
// -------------------------------------------------------

export const analyzeMentalState = async (formData) => {
  const token = localStorage.getItem("token");

  try {
    const res = await fetch(`${API_URL}/predict/analyze`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        // ❗ DO NOT set Content-Type for FormData
      },
      body: formData,
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Server error:", errText);
      throw new Error("Failed to analyze mental state");
    }

    return await res.json();
  } catch (err) {
    console.error("Network/request error:", err);
    throw err;
  }
};

// -------------------------------------------------------
// RECORDING SESSION SAVER (NEW)
// -------------------------------------------------------

export const saveRecordingSession = async (formData) => {
  const token = localStorage.getItem("token");

  try {
    const res = await fetch(`${API_URL}/recording/session`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        // ❗ DO NOT add Content-Type
      },
      body: formData,
    });

    if (!res.ok) {
      const txt = await res.text();
      console.warn("Failed to save recording session:", txt);
      return null;
    }

    return await res.json();
  } catch (err) {
    console.error("Recording session error:", err);
    return null;
  }
};

// -------------------------------------------------------
// USER PROFILE
// -------------------------------------------------------

export const getUserProfile = (email) =>
  fetch(`${API_URL}/auth/profile/${email}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

// -------------------------------------------------------
// SURVEY
// -------------------------------------------------------

export const submitSurvey = (data) =>
  fetch(`${API_URL}/survey/submit`, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });

// -------------------------------------------------------
// AUDIO & VIDEO (standalone debugging)
// -------------------------------------------------------

export const uploadAudio = (formData) =>
  fetch(`${API_URL}/audio/analyze`, {
    method: "POST",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    body: formData,
  });

export const uploadVideo = (formData) =>
  fetch(`${API_URL}/video/analyze`, {
    method: "POST",
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    body: formData,
  });

// -------------------------------------------------------
// BASIC JSON MODEL PREDICTION
// -------------------------------------------------------

export const getPrediction = (data) =>
  fetch(`${API_URL}/predict/`, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });

// -------------------------------------------------------
// PDF DOWNLOAD
// -------------------------------------------------------

export const downloadLatestReport = async (email) => {
  const res = await fetch(
    `${API_URL}/reports/latest/${encodeURIComponent(email)}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
  return res;
};

// -------------------------------------------------------
// THERAPIST MATCHING
// -------------------------------------------------------

export const getTherapistMatch = async (email) => {
  const res = await fetch(
    `${API_URL}/therapist/match/${encodeURIComponent(email)}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
  return res;
};

// -------------------------------------------------------
// REMINDERS
// -------------------------------------------------------

export const createReminder = (data) =>
  fetch(`${API_URL}/reminders`, {
    method: "POST",
    headers: authHeader(),
    body: JSON.stringify(data),
  });

export const listReminders = () =>
  fetch(`${API_URL}/reminders`, {
    headers: authHeader(),
  });

// -------------------------------------------------------
// ADMIN
// -------------------------------------------------------

export const getAdminPredictions = () =>
  fetch(`${API_URL}/admin/assessments`, {
    headers: authHeader(),
  });

export const getAdminUsers = () =>
  fetch(`${API_URL}/admin/users`, {
    headers: authHeader(),
  });
