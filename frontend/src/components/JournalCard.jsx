import { useState } from "react";
import { FaPlus, FaRegEdit } from "react-icons/fa";
import "../styles/components/journal.css";

export default function JournalCard() {
  const [entries, setEntries] = useState([
    {
      text: "Feeling a bit tired today but managed to stay productive.",
      date: "2025-02-07",
    },
    {
      text: "Did a 5-minute mindfulness session. Felt refreshing!",
      date: "2025-02-06",
    },
    {
      text: "Had a meaningful talk with a friend today.",
      date: "2025-02-05",
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [newEntry, setNewEntry] = useState("");

  const addEntry = () => {
    if (!newEntry.trim()) return;

    const entry = {
      text: newEntry,
      date: new Date().toISOString().slice(0, 10),
    };

    setEntries([entry, ...entries]);
    setNewEntry("");
    setShowModal(false);
  };

  return (
    <div className="journal-wrapper">

      {/* Entries */}
      <div className="journal-list">
        {entries.slice(0, 3).map((entry, i) => (
          <div key={i} className="journal-entry">
            <div className="entry-text">{entry.text}</div>
            <div className="entry-date">{entry.date}</div>
          </div>
        ))}
      </div>

      {/* Add Button (Bottom Right) */}
      <div className="journal-footer">
        <button className="journal-add-btn" onClick={() => setShowModal(true)}>
          <FaPlus /> Add Entry
        </button>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="journal-modal-overlay">
          <div className="journal-modal">
            <h3 className="modal-title">
              <FaRegEdit /> New Journal Entry
            </h3>

            <textarea
              className="journal-textarea"
              rows="5"
              placeholder="Write how you feel today..."
              value={newEntry}
              onChange={(e) => setNewEntry(e.target.value)}
            />

            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="btn-save" onClick={addEntry}>
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
