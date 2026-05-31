import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/pages/survey.css";

const questions = [
  "How often do you feel stressed?",
  "Do you have trouble sleeping?",
  "Do you have trouble focusing?",
  "How often do you feel sad or hopeless?",
];

const scoring = { Never: 0, Sometimes: 1, Often: 2, Always: 3 };

export default function Survey() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [behavior, setBehavior] = useState({
    sleep_quality: 5,
    energy_level: 5,
    social_withdrawal: 5,
    concentration: 5,
    irritability: 5,
    self_esteem: 5,
  });

  const navigate = useNavigate();

  // Redirect after final screen
  useEffect(() => {
    if (step === questions.length + 1) {
      setTimeout(() => navigate("/record"), 2000);
    }
  }, [step]);

  const handleSubmitBehavior = () => {
    const score = Object.values(answers).reduce((a, b) => a + b, 0);
    const surveyScore = Math.round((score / (questions.length * 3)) * 100);

    localStorage.setItem("surveyScore", String(surveyScore));
    localStorage.setItem("behaviorPayload", JSON.stringify(behavior));

    setStep(step + 1);
  };

  return (
    <div className="survey-container">

      {/* STEP PROGRESS INDICATOR */}
      <div className="step-indicator">
        {[...Array(questions.length + 1)].map((_, i) => (
          <div key={i} className={`step-circle ${i === step ? "active" : ""}`} />
        ))}
      </div>


      {/* ----- Questions (Step 1-4) ----- */}
      {step < questions.length && (
        <div className="survey-card">
          <div className="question-title">{questions[step]}</div>

          <div className="flex flex-col gap-4">
            {["Never", "Sometimes", "Often", "Always"].map((option) => (
              <button
                key={option}
                onClick={() =>
                  setAnswers({ ...answers, [step]: scoring[option] })
                }
                className={`answer-btn ${
                  answers[step] === scoring[option] ? "active" : ""
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <button
            className="next-btn"
            disabled={answers[step] === undefined}
            onClick={() => setStep(step + 1)}
          >
            Next →
          </button>
        </div>
      )}


      {/* ----- Step 5: Behavioral Sliders ----- */}
      {step === questions.length && (
        <div className="behavior-card">
          <h2 className="behavior-title">Behavioral Snapshot</h2>
          <p className="behavior-desc">Describe your last 7 days.</p>

          {[
            { key: "sleep_quality", label: "Sleep Quality" },
            { key: "energy_level", label: "Energy Level" },
            { key: "social_withdrawal", label: "Social Withdrawal" },
            { key: "concentration", label: "Concentration Ability" },
            { key: "irritability", label: "Irritability" },
            { key: "self_esteem", label: "Self-esteem" },
          ].map((item) => (
            <div key={item.key} className="slider-row">
              <div className="slider-label">
                <span>{item.label}</span>
                <span className="slider-value">{behavior[item.key]}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={behavior[item.key]}
                onChange={(e) =>
                  setBehavior((prev) => ({
                    ...prev,
                    [item.key]: Number(e.target.value),
                  }))
                }
              />
            </div>
          ))}

          <button className="next-btn" onClick={handleSubmitBehavior}>
            Submit →
          </button>
        </div>
      )}


      {/* ----- THANK YOU SCREEN ----- */}
      {step === questions.length + 1 && (
        <div className="success-screen">
          <h2>Thank you! 🎉</h2>
          <p>Redirecting to next step...</p>
        </div>
      )}
    </div>
  );
}
