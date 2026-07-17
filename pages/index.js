import { useEffect, useRef, useState, useCallback } from "react";
import PollCard from "../components/PollCard";
import CreatePoll from "../components/CreatePoll";

export default function Home() {
  const [polls, setPolls] = useState([]);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);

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
    await fetch(`/api/polls/${pollId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId }),
    });
    // live update arrives via WebSocket broadcast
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
          <PollCard key={p.id} poll={p} onVote={vote} />
        ))}
      </div>

      <footer className="foot">
        PollWave · Next.js + WebSockets + Redis pub/sub + PostgreSQL
      </footer>
    </div>
  );
}
