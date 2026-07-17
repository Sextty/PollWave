import { useState } from "react";

const COLORS = ["#6366f1", "#06b6d4", "#22c55e", "#f59e0b", "#ec4899", "#ef4444"];

export default function PollCard({ poll, onVote }) {
  const [voted, setVoted] = useState(false);
  const total = poll.results.reduce((s, o) => s + o.votes, 0);

  const cast = (optionId) => {
    setVoted(true);
    onVote(poll.id, optionId);
  };

  return (
    <div className="poll">
      <div className="poll-q">{poll.question}</div>
      <div className="options">
        {poll.results.map((o, i) => {
          const pct = total ? Math.round((o.votes / total) * 100) : 0;
          return (
            <button
              key={o.id}
              className="option"
              onClick={() => cast(o.id)}
              title="Click to vote"
            >
              <span
                className="fill"
                style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }}
              />
              <span className="opt-text">{o.text}</span>
              <span className="opt-pct">
                {pct}% · {o.votes}
              </span>
            </button>
          );
        })}
      </div>
      <div className="poll-total">
        {total} vote{total === 1 ? "" : "s"}
        {voted && <span className="thanks"> · thanks for voting!</span>}
      </div>
    </div>
  );
}
