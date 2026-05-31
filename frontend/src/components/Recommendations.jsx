import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import "../styles/components/recommendations.css";

export default function Recommendations({ user }) {
  // Example dynamic logic (you can tweak):
  const mood = user?.last_prediction?.toLowerCase() || "neutral";

  const DO_LIST = {
    neutral: [
      "Practice gratitude journaling for 2 minutes.",
      "Maintain a consistent sleep schedule.",
      "Take a 10-minute mindful breathing break.",
    ],
    happy: [
      "Share positivity with someone.",
      "Continue your healthy routines.",
      "Celebrate a small win today.",
    ],
    sad: [
      "Talk to someone you trust.",
      "Take a slow outdoor walk.",
      "Try grounding exercises.",
    ],
    anxious: [
      "Practice 4-7-8 deep breathing.",
      "Reduce caffeine intake today.",
      "Do 5 minutes of stretching.",
    ],
    angry: [
      "Pause before responding in tough moments.",
      "Practice controlled breathing.",
      "Write down what triggered the emotion.",
    ],
  };

  const DONT_LIST = {
    neutral: [
      "Don’t skip water throughout the day.",
      "Avoid overworking without breaks.",
      "Don’t ignore small emotional shifts.",
    ],
    happy: [
      "Avoid burning yourself out with too many tasks.",
      "Don’t ignore future planning.",
      "Avoid comparing progress with others.",
    ],
    sad: [
      "Don’t isolate yourself.",
      "Avoid negative self-talk.",
      "Don’t skip meals or rest.",
    ],
    anxious: [
      "Avoid doom scrolling or stressful news.",
      "Don’t bottle up emotions.",
      "Avoid multitasking excessively.",
    ],
    angry: [
      "Don’t react impulsively.",
      "Avoid arguments immediately under stress.",
      "Don’t skip cooling-down activities.",
    ],
  };

  const doItems = DO_LIST[mood] || DO_LIST.neutral;
  const dontItems = DONT_LIST[mood] || DONT_LIST.neutral;

  return (
    <div className="recommend-container">
      <div className="recommend-section">
        <h5 className="recommend-subtitle"><FaCheckCircle className="icon-do" /> Do's</h5>
        <ul className="recommend-list">
          {doItems.slice(0, 3).map((item, i) => (
            <li key={i} className="recommend-item do">{item}</li>
          ))}
        </ul>
      </div>

      <div className="recommend-section">
        <h5 className="recommend-subtitle"><FaTimesCircle className="icon-dont" /> Don'ts</h5>
        <ul className="recommend-list">
          {dontItems.slice(0, 3).map((item, i) => (
            <li key={i} className="recommend-item dont">{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
