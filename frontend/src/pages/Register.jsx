import React, { useState } from "react";
import { registerUser } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    dob: "",
    gender: "",
    occupation: "",
    marital_status: "",
    education_level: "",
    location: "",
    previous_diagnosis: [],
    on_medication: false,
    therapy_before: false,
    family_history: false,
    self_harm_history: false,
    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_relationship: "",
    consent_ai: false,
    consent_terms: false,
  });

  const toggleDiagnosis = (value) => {
    setForm((prev) => ({
      ...prev,
      previous_diagnosis: prev.previous_diagnosis.includes(value)
        ? prev.previous_diagnosis.filter((d) => d !== value)
        : [...prev.previous_diagnosis, value],
    }));
  };

  const handleSubmit = async () => {
    const res = await registerUser(form);
    if (res.ok) {
      navigate("/");
    } else {
      alert("Registration failed. Please check your details again.");
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-[#dce8ff] to-[#e7f7ff]">
      <div className="bg-white rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.14)] p-6 w-full max-w-4xl animate-fadeIn border border-indigo-100">

        {/* APP NAME / BRAND */}
        <div className="flex flex-col items-center mb-3">
          <h1 className="text-5xl font-extrabold tracking-wide mb-2 text-indigo-600 drop-shadow-sm">
            NeuroVibe<span className="text-sky-600">Net</span>
          </h1>
          <p className="text-gray-600 text-sm font-medium mt-1 leading-tight">
            Personalized mental health insights — at your own pace, safely.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 h-2 rounded-full mb-6">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 transition-all duration-500"
            style={{ width: step === 1 ? "33%" : step === 2 ? "66%" : "100%" }}
          ></div>
        </div>

        {/* ---------- STEP 1 ---------- */}
        {step === 1 && (
          <div className="animate-fadeIn">
            <h2 className="step-title">Step 1 — Your Basic Details</h2>

            <div className="grid grid-cols-2 gap-3 mt-2">
              <input className="input-soft" placeholder="Full Name"
                onChange={(e) => setForm({ ...form, name: e.target.value })} />

              <input className="input-soft" placeholder="Email" type="email"
                onChange={(e) => setForm({ ...form, email: e.target.value })} />

              <input className="input-soft" placeholder="Password" type="password"
                onChange={(e) => setForm({ ...form, password: e.target.value })} />

              <input className="input-soft" placeholder="Phone Number"
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />

              <input className="input-soft" type="date"
                onChange={(e) => setForm({ ...form, dob: e.target.value })} />

              <select className="input-soft"
                onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="">Gender</option>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>

              <input className="input-soft" placeholder="Occupation"
                onChange={(e) => setForm({ ...form, occupation: e.target.value })} />

              <select className="input-soft"
                onChange={(e) => setForm({ ...form, marital_status: e.target.value })}>
                <option value="">Marital Status</option>
                <option>Single</option><option>Married</option><option>Divorced</option>
              </select>

              <select className="input-soft"
                onChange={(e) => setForm({ ...form, education_level: e.target.value })}>
                <option value="">Education Level</option>
                <option>High School</option><option>Graduate</option><option>Post Graduate</option>
              </select>

              <input className="input-soft" placeholder="Location"
                onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>
        )}

        {/* ---------- STEP 2 ---------- */}
        {step === 2 && (
          <div className="animate-fadeIn">
            <h2 className="step-title">Step 2 — Mental Health History</h2>
            <p className="small-label">Select all that apply</p>

            <div className="flex flex-wrap gap-2 mb-5">
              {["Depression", "Anxiety", "PTSD", "Bipolar Disorder", "None"].map((d) => {
                const active = form.previous_diagnosis.includes(d);
                return (
                  <button
                    key={d}
                    className={`chip ${active ? "chip-active" : ""}`}
                    onClick={() => toggleDiagnosis(d)}
                  >
                    {d}
                  </button>
                );
              })}
            </div>

            {[
              ["On Medication", "on_medication"],
              ["Taken Therapy Before", "therapy_before"],
              ["Family History of Mental Illness", "family_history"],
              ["History of Self-Harm / Suicidal Thoughts", "self_harm_history", "danger"],
            ].map(([label, field, danger]) => (
              <label key={field}
                className={`block mb-2 ${danger ? "text-red-600 font-semibold" : "text-gray-700"}`}>
                <input type="checkbox" className="mr-1"
                  onChange={(e) => setForm({ ...form, [field]: e.target.checked })} />
                {label}
              </label>
            ))}
          </div>
        )}

        {/* ---------- STEP 3 ---------- */}
        {step === 3 && (
          <div className="animate-fadeIn">
            <h2 className="step-title">Step 3 — Emergency Contact</h2>

            <input className="input-soft mt-4 mb-2" placeholder="Contact Name"
              onChange={(e) => setForm({ ...form, emergency_contact_name: e.target.value })} />

            <input className="input-soft mb-2" placeholder="Phone Number"
              onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })} />

            <input className="input-soft mb-4" placeholder="Relationship"
              onChange={(e) => setForm({ ...form, emergency_relationship: e.target.value })} />

            {/* Consent */}
            <label className="block mb-2 text-gray-700">
              <input type="checkbox" className="mr-1"
                onChange={(e) => setForm({ ...form, consent_ai: e.target.checked })} />
              I consent to AI-based evaluation
            </label>

            <label className="block text-indigo-600 font-semibold">
              <input type="checkbox" className="mr-1"
                onChange={(e) => setForm({ ...form, consent_terms: e.target.checked })} />
              I accept Terms & Privacy Policy
            </label>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-4">
          {step > 1 ? (
            <button className="btn-secondary" onClick={() => setStep(step - 1)}>
              Back
            </button>
          ) : <span></span>}

          {step < 3 ? (
            <button className="btn-primary" onClick={() => setStep(step + 1)}>
              Next
            </button>
          ) : (
            <button
              disabled={!form.consent_terms}
              className="btn-primary disabled:opacity-50"
              onClick={handleSubmit}
            >
              Create Account
            </button>
          )}
        </div>

        <p className="text-center text-gray-600 text-sm">
          Already have an account?{" "}
          <span className="text-indigo-600 cursor-pointer font-semibold"
            onClick={() => navigate("/")}>
            Login
          </span>
        </p>
      </div>
    </div>
  );
}
