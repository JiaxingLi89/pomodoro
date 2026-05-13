import { useState, useEffect, useRef } from "react";
import "./App.css";

type Mode = "work" | "shortBreak" | "longBreak";

const DEFAULT_MODE_TIMES = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

const MODE_LABELS = {
  work: "专注时间",
  shortBreak: "短休息",
  longBreak: "长休息",
};

function App() {
  const [mode, setMode] = useState<Mode>("work");
  const [modeTimes, setModeTimes] = useState<Record<Mode, number>>(DEFAULT_MODE_TIMES);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_MODE_TIMES.work);
  const [isRunning, setIsRunning] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [cycleCount, setCycleCount] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [tempTimes, setTempTimes] = useState(DEFAULT_MODE_TIMES);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("pomodoroModeTimes");
    if (saved) {
      const parsed = JSON.parse(saved);
      setModeTimes(parsed);
      setTempTimes(parsed);
      setTimeLeft(parsed[mode]);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            playSound();
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const playSound = () => {
    const audio = new Audio("/notification.mp3");
    audio.play().catch(() => {});
  };

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (mode === "work") {
      const newCycle = cycleCount + 1;
      setCycleCount(newCycle);
      if (newCycle % 4 === 0) {
        setMode("longBreak");
        setTimeLeft(modeTimes.longBreak);
      } else {
        setMode("shortBreak");
        setTimeLeft(modeTimes.shortBreak);
      }
    } else {
      setMode("work");
      setTimeLeft(modeTimes.work);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);
  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(modeTimes[mode]);
  };

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setTimeLeft(modeTimes[newMode]);
    setIsRunning(false);
  };

  const handleOpenSettings = () => {
    setTempTimes(modeTimes);
    setShowSettings(true);
  };

  const handleCloseSettings = () => setShowSettings(false);

  const handleSaveSettings = () => {
    setModeTimes(tempTimes);
    localStorage.setItem("pomodoroModeTimes", JSON.stringify(tempTimes));
    if (!isRunning) {
      setTimeLeft(tempTimes[mode]);
    }
    setShowSettings(false);
  };

  const handleTimeChange = (m: Mode, minutes: number) => {
    setTempTimes((prev) => ({
      ...prev,
      [m]: Math.max(1, Math.min(120, minutes)) * 60,
    }));
  };

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">番茄钟</h1>

        <div className="task-input">
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="输入任务名称..."
            className="task-field"
          />
        </div>

        <div className="mode-selector">
          <button
            className={`mode-btn ${mode === "work" ? "active" : ""}`}
            onClick={() => switchMode("work")}
          >
            专注
          </button>
          <button
            className={`mode-btn ${mode === "shortBreak" ? "active" : ""}`}
            onClick={() => switchMode("shortBreak")}
          >
            短休
          </button>
          <button
            className={`mode-btn ${mode === "longBreak" ? "active" : ""}`}
            onClick={() => switchMode("longBreak")}
          >
            长休
          </button>
        </div>

        <div className="timer-display">
          <div className="timer-label">{MODE_LABELS[mode]}</div>
          <div className="timer-time">{formatTime(timeLeft)}</div>
        </div>

        <div className="controls">
          {!isRunning ? (
            <button className="btn btn-start" onClick={handleStart}>
              开始
            </button>
          ) : (
            <button className="btn btn-pause" onClick={handlePause}>
              暂停
            </button>
          )}
          <button className="btn btn-reset" onClick={handleReset}>
            重置
          </button>
          <button className="btn btn-reset" onClick={handleOpenSettings}>
            设置
          </button>
        </div>

        <div className="stats">
          已完成 {cycleCount} 个番茄
        </div>
      </div>

      {showSettings && (
        <div className="modal-overlay" onClick={handleCloseSettings}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">设置时间</h2>
            <div className="setting-item">
              <label>专注时间 (分钟)</label>
              <input
                type="number"
                min="1"
                max="120"
                value={tempTimes.work / 60}
                onChange={(e) => handleTimeChange("work", parseInt(e.target.value) || 1)}
                className="time-input"
              />
            </div>
            <div className="setting-item">
              <label>短休息 (分钟)</label>
              <input
                type="number"
                min="1"
                max="120"
                value={tempTimes.shortBreak / 60}
                onChange={(e) => handleTimeChange("shortBreak", parseInt(e.target.value) || 1)}
                className="time-input"
              />
            </div>
            <div className="setting-item">
              <label>长休息 (分钟)</label>
              <input
                type="number"
                min="1"
                max="120"
                value={tempTimes.longBreak / 60}
                onChange={(e) => handleTimeChange("longBreak", parseInt(e.target.value) || 1)}
                className="time-input"
              />
            </div>
            <div className="modal-buttons">
              <button className="btn btn-reset" onClick={handleCloseSettings}>
                取消
              </button>
              <button className="btn btn-start" onClick={handleSaveSettings}>
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
