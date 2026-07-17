import { useState } from "react";

const COLORS = ["#6366f1", "#06b6d4", "#22c55e", "#f59e0b", "#ec4899", "#ef4444"];

export default function PollCard({ poll, onVote, onDelete, votedOption }) {
  const [copied, setCopied] = useState(false);
  const total = poll.results.reduce((s, o) => s + o.votes, 0);
  const hasVoted = votedOption != null;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/#poll-${poll.id}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="poll" id={`poll-${poll.id}`}>
      <div className="poll-head">
        <div className="poll-q">{poll.question}</div>
        <div className="poll-tools">
          <button className="tool" onClick={share} title="Copy share link">
            {copied ? "✓ Copied" : "🔗 Share"}
          </button>
          <button className="tool danger" onClick={() => onDelete(poll.id)} title="Delete poll">
            🗑
          </button>
        </div>
      </div>
      <div className="options">
        {poll.results.map((o, i) => {
          const pct = total ? Math.round((o.votes / total) * 100) : 0;
          const chosen = votedOption === o.id;
          return (
            <button
              key={o.id}
              className={`option${hasVoted ? " locked" : ""}${chosen ? " chosen" : ""}`}
              onClick={() => onVote(poll.id, o.id)}
              disabled={hasVoted}
              title={hasVoted ? "You already voted on this poll" : "Click to vote"}
            >
              <span
                className="fill"
                style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }}
              />
              <span className="opt-text">
                {chosen && <span className="check">✓ </span>}
                {o.text}
              </span>
              <span className="opt-pct">
                {pct}% · {o.votes}
              </span>
            </button>
          );
        })}
      </div>
      <div className="poll-total">
        {total} vote{total === 1 ? "" : "s"}
        {hasVoted && <span className="thanks"> · thanks for voting!</span>}
      </div>
    </div>
  );
}
