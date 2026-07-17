import { useState } from "react";

export default function CreatePoll({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  const submit = (e) => {
    e.preventDefault();
    const clean = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || clean.length < 2) return;
    onCreate(question.trim(), clean);
    setQuestion("");
    setOptions(["", ""]);
    setOpen(false);
  };

  if (!open) {
    return (
      <button className="create-toggle" onClick={() => setOpen(true)}>
        + Create a poll
      </button>
    );
  }

  return (
    <form className="create" onSubmit={submit}>
      <input
        className="q-input"
        placeholder="Ask a question…"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        autoFocus
      />
      {options.map((o, i) => (
        <input
          key={i}
          className="o-input"
          placeholder={`Option ${i + 1}`}
          value={o}
          onChange={(e) => {
            const next = [...options];
            next[i] = e.target.value;
            setOptions(next);
          }}
        />
      ))}
      <div className="create-actions">
        <button
          type="button"
          className="ghost"
          onClick={() => setOptions([...options, ""])}
        >
          + Option
        </button>
        <button type="submit" className="primary">
          Create
        </button>
        <button type="button" className="ghost" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
