import { useEffect, useRef, useState, useCallback } from "react";
import PollCard from "../components/PollCard";
import CreatePoll from "../components/CreatePoll";

const VOTED_KEY = "pollwave_voted";

function loadVoted() {
  try {
    return JSON.parse(localStorage.getItem(VOTED_KEY)) || {};
  } catch {
    return {};
  }
}

export default function Home() {
  const [polls, setPolls] = useState([]);
  const [connected, setConnected] = useState(false);
  const [voted, setVoted] = useState({});
  const wsRef = useRef(null);

  useEffect(() => setVoted(loadVoted()), []);

  const load = useCallback(async () => {
    const res = await fetch("/api/polls");
    setPolls(await res.json());
  }, []);

  useEffect(() => {
    load();

    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (evt) => {
      const data = JSON.parse(evt.data);
      if (data.type === "results") {
        setPolls((prev) =>
          prev.map((p) =>
            p.id === data.pollId ? { ...p, results: data.results } : p,
          ),
        );
      }
    };

    return () => ws.close();
  }, [load]);

  const vote = async (pollId, optionId) => {
    if (voted[pollId]) return; // one vote per poll per browser
    const next = { ...voted, [pollId]: optionId };
    setVoted(next);
    localStorage.setItem(VOTED_KEY, JSON.stringify(next));
    await fetch(`/api/polls/${pollId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId }),
    });
    // live update arrives via WebSocket broadcast
  };

  const removePoll = async (pollId) => {
    if (!window.confirm("Delete this poll?")) return;
    await fetch(`/api/polls/${pollId}`, { method: "DELETE" });
    setPolls((prev) => prev.filter((p) => p.id !== pollId));
  };

  const createPoll = async (question, options) => {
    await fetch("/api/polls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, options }),
    });
    load();
  };

  return (
    <div className="page">
      <header className="head">
        <div className="brand">
          <span className="wave">📊</span> PollWave
        </div>
        <div className={connected ? "live on" : "live"}>
          <span className="dot" /> {connected ? "Live" : "Connecting…"}
        </div>
      </header>
      <p className="tag">
        Vote and watch results update in real time — open this in two windows.
      </p>

      <CreatePoll onCreate={createPoll} />

      <div className="polls">
        {polls.map((p) => (
          <PollCard
            key={p.id}
            poll={p}
            onVote={vote}
            onDelete={removePoll}
            votedOption={voted[p.id]}
          />
        ))}
      </div>

      <footer className="foot">
        PollWave · Next.js + WebSockets + Redis pub/sub + PostgreSQL
      </footer>
    </div>
  );
}
