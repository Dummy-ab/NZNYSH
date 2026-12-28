import React, { useEffect, useRef, useState } from 'react';

interface Props {
  seconds: number;
  running: boolean;
  onDone: () => void;
}

/** A thin progress bar that counts up while `running`, then calls `onDone` once. Mount it fresh for each page. */
export const AutoAdvance: React.FC<Props> = ({ seconds, running, onDone }) => {
  const [ms, setMs] = useState(0);
  const fired = useRef(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => setMs((v) => v + 100), 100);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (ms >= seconds * 1000 && !fired.current) {
      fired.current = true;
      onDone();
    }
  }, [ms, seconds, onDone]);

  return (
    <div className="timer" role="progressbar" aria-label="Time until the next page" aria-valuemin={0} aria-valuemax={seconds} aria-valuenow={Math.min(seconds, Math.round(ms / 1000))}>
      <div className="timer__bar" style={{ width: `${Math.min(100, (ms / (seconds * 10)))}%` }} />
    </div>
  );
};
