// frontend/src/pages/Results.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { downloadLatestReport, getTherapistMatch } from "../services/api";

export default function Results() {
  const [analysis, setAnalysis] = useState(null);
  const [therapistData, setTherapistData] = useState(null);

  const [selectedCity, setSelectedCity] = useState("");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // ---------------------------------------
  // LOAD ANALYSIS + THERAPIST MATCH ON LOAD
  // ---------------------------------------
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("analysis") || "null");
    setAnalysis(data);

    if (user?.email) fetchTherapists(1, "", false);
  }, []);

  // ---------------------------------------
  // FETCH THERAPISTS WITH PAGINATION & CITY
  // ---------------------------------------
  const fetchTherapists = async (page = 1, city = "", updateFilter = true) => {
    let url = `/therapist/match/${user.email}?page=${page}`;

    if (city) url += `&city=${city}`;

    const token = localStorage.getItem("token");

    const res = await fetch(`http://127.0.0.1:8000${url}`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

    const data = await res.json();
    setTherapistData(data);

    if (updateFilter) setSelectedCity(city);
  };

  // PAGE CHANGE HANDLER
  const handlePageChange = (page) => {
    fetchTherapists(page, selectedCity);
  };

  // BOOKING POPUP
  const openBookingModal = (therapist) => {
    alert(
      `Your booking request has been sent to ${therapist.name}!\n` +
        `They will contact you shortly.`
    );
  };

  // DOWNLOAD PDF
  const handleDownloadPDF = async () => {
    try {
      const res = await downloadLatestReport(user.email);
      if (!res.ok) return alert("Unable to generate report");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "NeuroVibeNet_Report.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Error downloading report");
    }
  };

  if (!analysis) {
    return (
      <p className="text-center mt-10 animate-pulse text-lg">
        Loading results...
      </p>
    );
  }

  const severityColor =
    analysis.severity?.includes("Severe") ||
    analysis.severity?.includes("Critical")
      ? "text-red-600"
      : analysis.severity?.includes("Moderate")
      ? "text-orange-500"
      : analysis.severity?.includes("Mild")
      ? "text-yellow-500"
      : "text-green-600";

  const surveyScore =
    analysis.survey_score ?? analysis.components?.survey_score ?? "N/A";

  const behaviorScore =
    analysis.behavior_score ?? analysis.components?.behavior_score ?? "N/A";

  return (
    <motion.div
      className="p-10 max-w-3xl mx-auto space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold text-indigo-700">
          Your Assessment Result
        </h1>
        <button
          onClick={handleDownloadPDF}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
        >
          Download PDF
        </button>
      </div>

      {/* RESULT CARD */}
      <motion.div
        className="bg-white shadow-xl rounded-xl p-6 border space-y-2"
        initial={{ y: 20 }}
        animate={{ y: 0 }}
      >
        <p className="text-gray-600 text-xl">Mental Health Status:</p>
        <p className={`mt-1 text-3xl font-bold ${severityColor}`}>
          {analysis.severity}
        </p>

        <p className="mt-2 text-lg">
          🧠 Final Score: <strong>{analysis.final_score}/100</strong>
        </p>

        <p className="mt-2">
          📋 Survey Score: <strong>{surveyScore}</strong>
        </p>

        <p className="mt-1">
          🎙 Audio Emotion:{" "}
          <strong>{analysis.audio_emotion || "Not detected"}</strong>
        </p>

        <p className="mt-1">
          📹 Video Emotion:{" "}
          <strong>{analysis.video_emotion || "Not detected"}</strong>
        </p>

        <p className="mt-1">
          🧩 Behavior Score: <strong>{behaviorScore}</strong>
        </p>
      </motion.div>

      {/* THERAPISTS */}
      {therapistData?.results?.length > 0 && (
        <motion.div className="bg-white shadow-lg rounded-xl p-6 border">
          <h2 className="text-2xl font-semibold text-indigo-700 mb-3">
            Suggested Therapist Matches
          </h2>

          <p className="text-sm text-gray-600 mb-4">
            Based on screening level: <b>{therapistData.severity}</b>
          </p>

          {/* CITY FILTER */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700">
              Filter by City:
            </label>
            <select
              className="ml-2 px-3 py-1 border rounded"
              value={selectedCity}
              onChange={(e) => fetchTherapists(1, e.target.value)}
            >
              <option value="">All</option>
              <option>Mumbai</option>
              <option>Delhi</option>
              <option>Bangalore</option>
              <option>Chennai</option>
              <option>Hyderabad</option>
              <option>Pune</option>
              <option>Kolkata</option>
              <option>Goa</option>
              <option>Ahmedabad</option>
            </select>
          </div>

          {/* PAGINATION */}
          <div className="flex justify-between items-center mb-3">
            <button
              disabled={!therapistData.prev_page}
              onClick={() => handlePageChange(therapistData.prev_page)}
              className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-40"
            >
              ⬅ Prev
            </button>

            <p className="text-gray-700">
              Page <b>{therapistData.page}</b> of{" "}
              {therapistData.total_pages}
            </p>

            <button
              disabled={!therapistData.next_page}
              onClick={() => handlePageChange(therapistData.next_page)}
              className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-40"
            >
              Next ➡
            </button>
          </div>

          {/* THERAPIST LIST */}
          <div className="space-y-4">
            {therapistData.results.map((t, idx) => (
              <div
                key={idx}
                className="border rounded-lg p-4 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {t.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {t.city} • {t.mode}
                    </p>
                    <p className="text-xs text-gray-500">
                      Speciality: {t.speciality.join(", ")}
                    </p>
                  </div>

                  <button
                    onClick={() => openBookingModal(t)}
                    className="px-3 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                  >
                    Book Appointment
                  </button>
                </div>

                {/* AVAILABILITY */}
                <div className="mt-3 bg-indigo-50 p-3 rounded">
                  <p className="text-sm font-semibold text-indigo-700">
                    Availability (Static Demo)
                  </p>
                  <div className="grid grid-cols-3 gap-2 mt-2 text-xs text-gray-700">
                    <p>Mon: 10 AM – 4 PM</p>
                    <p>Tue: 2 PM – 6 PM</p>
                    <p>Wed: 11 AM – 5 PM</p>
                    <p>Thu: 10 AM – 3 PM</p>
                    <p>Fri: 1 PM – 6 PM</p>
                    <p>Sat: 10 AM – 1 PM</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* RECOMMENDATION BOX */}
      <motion.div
        className="mt-2 p-5 bg-indigo-100 rounded-xl text-indigo-800 font-medium"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.3 } }}
      >
        <p className="mb-1">💡 Recommendation:</p>
        {analysis.severity.includes("Severe") ||
        analysis.severity.includes("Critical") ? (
          <p>⚠ Please consult a licensed therapist ASAP.</p>
        ) : analysis.severity.includes("Moderate") ? (
          <p>
            Consider regular check-ins, mindfulness, and speaking with a
            professional.
          </p>
        ) : analysis.severity.includes("Mild") ? (
          <p>
            Some stress detected — journaling, breathing exercises, and
            routine can help.
          </p>
        ) : (
          <p>😊 You’re doing well — keep maintaining healthy habits!</p>
        )}
      </motion.div>
    </motion.div>
  );
}
