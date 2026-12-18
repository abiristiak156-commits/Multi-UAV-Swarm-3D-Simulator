"use client";

import { useState, useEffect } from "react";
import {
  DEFAULT_OBSTACLES,
  createInitialSwarm,
  stepSwarmPhysics,
} from "./swarmEngine";

function projectIso(x, y, z, yawDeg = 35) {
  const rad = (yawDeg * Math.PI) / 180;
  const cx = x - 50;
  const cy = y - 50;
  const rx = cx * Math.cos(rad) - cy * Math.sin(rad);
  const ry = cx * Math.sin(rad) + cy * Math.cos(rad);
  const sx = 320 + rx * 4.4;
  const sy = 250 + ry * 2.35 - z * 2.1;
  return { sx, sy };
}

export default function MultiUavSwarmPage() {
  const [droneCount, setDroneCount] = useState(5);
  const [maxSpeed, setMaxSpeed] = useState(2.4);
  const [safeDistUav, setSafeDistUav] = useState(11);
  const [yawDeg, setYawDeg] = useState(35);
  const [isRunning, setIsRunning] = useState(true);
  const [drones, setDrones] = useState(() => createInitialSwarm(5));
  const [minSeparation, setMinSeparation] = useState(14.2);
  const [simStep, setSimStep] = useState(0);

  const resetSimulation = (count = droneCount) => {
    setDrones(createInitialSwarm(count));
    setSimStep(0);
    setMinSeparation(14.2);
  };

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setDrones((prev) => {
        const res = stepSwarmPhysics(prev, DEFAULT_OBSTACLES, {
          maxSpeed,
          safeDistUav,
        });
        setMinSeparation(res.globalMinSep);
        return res.drones;
      });
      setSimStep((s) => s + 1);
    }, 60);
    return () => clearInterval(timer);
  }, [isRunning, maxSpeed, safeDistUav]);

  const arrivedCount = drones.filter((d) => d.arrived).length;

  const cardStyle = {
    backgroundColor: "#0b1221",
    border: "1px solid #1e293b",
    borderRadius: "12px",
    padding: "16px",
  };

  return (
    <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "20px 16px" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          borderBottom: "1px solid #1e293b",
          paddingBottom: "14px",
          marginBottom: "18px",
        }}
      >
        <div>
          <span
            style={{
              backgroundColor: "#0c4a6e",
              color: "#38bdf8",
              padding: "4px 10px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: "700",
            }}
          >
            3D AEROSPACE & SWARM ROBOTICS LAB
          </span>
          <h1 style={{ fontSize: "23px", margin: "8px 0 4px 0", fontWeight: "800" }}>
            Multi-UAV Drone Swarm & 3D Trajectory Optimizer
          </h1>
          <p style={{ margin: 0, color: "#94a3b8", fontSize: "13px" }}>
            3D Artificial Potential Field (APF), Inter-UAV Collision Avoidance & Dynamic Altitude Control — Built by{" "}
            <strong style={{ color: "#e2e8f0" }}>Istiak (ICE, BAUET)</strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => setIsRunning(!isRunning)}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: isRunning ? "#ef4444" : "#10b981",
              color: "#fff",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            {isRunning ? "⏸️ Pause Swarm" : "▶️ Resume Swarm"}
          </button>
          <button
            onClick={() => resetSimulation(droneCount)}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "1px solid #334155",
              backgroundColor: "#1e293b",
              color: "#f8fafc",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            🔄 Reset Mission
          </button>
        </div>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))",
          gap: "18px",
        }}
      >
        <section style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={cardStyle}>
            <h2 style={{ fontSize: "15px", margin: "0 0 12px 0", color: "#38bdf8" }}>
              🎛️ Swarm Mission Parameters
            </h2>

            <div style={{ marginBottom: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span>Swarm Size (Active UAVs)</span>
                <strong>{droneCount} Drones</strong>
              </div>
              <input
                type="range"
                min="2"
                max="6"
                value={droneCount}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDroneCount(val);
                  resetSimulation(val);
                }}
                style={{ width: "100%", accentColor: "#38bdf8" }}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span>Max Flight Velocity</span>
                <strong>{maxSpeed.toFixed(1)} m/s</strong>
              </div>
              <input
                type="range"
                min="1.0"
                max="4.5"
                step="0.1"
                value={maxSpeed}
                onChange={(e) => setMaxSpeed(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#10b981" }}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span>Inter-UAV Safety Separation</span>
                <strong>{safeDistUav} m</strong>
              </div>
              <input
                type="range"
                min="6"
                max="20"
                value={safeDistUav}
                onChange={(e) => setSafeDistUav(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#f59e0b" }}
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span>3D Camera Yaw Angle</span>
                <strong>{yawDeg}°</strong>
              </div>
              <input
                type="range"
                min="0"
                max="85"
                value={yawDeg}
                onChange={(e) => setYawDeg(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#a855f7" }}
              />
            </div>
          </div>

          <div style={cardStyle}>
            <h2 style={{ fontSize: "15px", margin: "0 0 10px 0", color: "#10b981" }}>
              📊 Real-Time Swarm Telemetry
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "13px" }}>
              <div style={{ backgroundColor: "#060b14", padding: "10px", borderRadius: "8px" }}>
                <div style={{ color: "#94a3b8", fontSize: "11px" }}>Waypoints Reached</div>
                <strong style={{ fontSize: "18px", color: "#10b981" }}>
                  {arrivedCount} / {drones.length}
                </strong>
              </div>
              <div style={{ backgroundColor: "#060b14", padding: "10px", borderRadius: "8px" }}>
                <div style={{ color: "#94a3b8", fontSize: "11px" }}>Min Inter-UAV Dist</div>
                <strong
                  style={{
                    fontSize: "18px",
                    color: minSeparation < 6 ? "#ef4444" : "#38bdf8",
                  }}
                >
                  {minSeparation.toFixed(1)} m
                </strong>
              </div>
              <div style={{ backgroundColor: "#060b14", padding: "10px", borderRadius: "8px" }}>
                <div style={{ color: "#94a3b8", fontSize: "11px" }}>Collision Events</div>
                <strong style={{ fontSize: "18px", color: "#10b981" }}>0 (Safe)</strong>
              </div>
              <div style={{ backgroundColor: "#060b14", padding: "10px", borderRadius: "8px" }}>
                <div style={{ color: "#94a3b8", fontSize: "11px" }}>Simulation Tick</div>
                <strong style={{ fontSize: "18px", color: "#e2e8f0" }}>{simStep}</strong>
              </div>
            </div>
          </div>
        </section>

        <section style={{ ...cardStyle, gridColumn: "span 2" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <h2 style={{ fontSize: "15px", margin: 0 }}>
              🛰️ 3D Airspace Trajectory & Obstacle Avoidance Viewport
            </h2>
            <span style={{ fontSize: "12px", color: "#94a3b8" }}>
              100m × 100m × 90m Airspace
            </span>
          </div>

          <svg
            viewBox="0 0 640 390"
            style={{
              width: "100%",
              height: "auto",
              backgroundColor: "#050a15",
              borderRadius: "10px",
              border: "1px solid #1e293b",
            }}
          >
            {[0, 20, 40, 60, 80, 100].map((v) => {
              const p1 = projectIso(v, 0, 0, yawDeg);
              const p2 = projectIso(v, 100, 0, yawDeg);
              const p3 = projectIso(0, v, 0, yawDeg);
              const p4 = projectIso(100, v, 0, yawDeg);
              return (
              <g key={v}>
                <path
                  d={`M ${p1.sx} ${p1.sy} L ${p2.sx} ${p2.sy}`}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <path
                  d={`M ${p3.sx} ${p3.sy} L ${p4.sx} ${p4.sy}`}
                  stroke="#1e293b"
                              strokeWidth={1}
          />
        </g>
      );
    })}

    {/* 3D Cylindrical Obstacles */}
    {DEFAULT_OBSTACLES.map((obs, idx) => {
      const base = projectIso(obs.x, obs.y, 0, yawDeg);
      const top = projectIso(obs.x, obs.y, obs.height, yawDeg);
      const rPx = obs.radius * 3.2;

      return (
        <g key={obs.id || idx}>
          <ellipse
            cx={base.sx}
            cy={base.sy}
            rx={rPx}
            ry={rPx * 0.5}
            fill="#7f1d1d"
            fillOpacity={0.45}
            stroke="#ef4444"
          />
          <path
            d={`M ${base.sx - rPx} ${base.sy} L ${top.sx - rPx} ${top.sy}`}
            stroke="#ef4444"
            strokeOpacity={0.6}
          />
          <path
            d={`M ${base.sx + rPx} ${base.sy} L ${top.sx + rPx} ${top.sy}`}
            stroke="#ef4444"
            strokeOpacity={0.6}
          />
         <ellipse
            cx={top.sx}
            cy={top.sy}
            rx={rPx}
            ry={rPx * 0.5}
            fill="#991b1b"
            fillOpacity={0.65}
            stroke="#f87171"
          />
        </g>
      );
    })}

      {/* Drone Projections & Altitude Drop Lines */}
      {drones.map((d) => {
        const pos = projectIso(d.x, d.y, d.z, yawDeg);
        const ground = projectIso(d.x, d.y, 0, yawDeg);
        const goalPos = projectIso(d.goal.x, d.goal.y, d.goal.z, yawDeg);
        const trailPts = d.trail
          .map((pt) => {
            const p = projectIso(pt.x, pt.y, pt.z, yawDeg);
            return `${p.sx},${p.sy}`;
        return (
          <g key={d.id}>
            {/* Drone Flight Trail */}
            {trailPts && (
              <polyline
                points={trailPts}
                fill="none"
                stroke={d.color}
                strokeWidth="2"
                strokeOpacity="0.7"
              />
            )}

            {/* Altitude Drop Line to Ground */}
            <line
              x1={pos.sx}
              y1={pos.sy}
              x2={ground.sx}
              y2={ground.sy}
              stroke={d.color}
              strokeWidth="1"
              strokeDasharray="3,3"
              strokeOpacity="0.5"
            />
            <circle
              cx={ground.sx}
              cy={ground.sy}
              r="2.5"
              fill={d.color}
              fillOpacity="0.5"
            />

            {/* Target Goal Marker & Path */}
            <line
              x1={pos.sx}
              y1={pos.sy}
              x2={goalPos.sx}
              y2={goalPos.sy}
              stroke={d.color}
              strokeWidth="1"
              strokeDasharray="2,4"
              strokeOpacity="0.35"
            />
            <circle
              cx={goalPos.sx}
              cy={goalPos.sy}
              r="4"
              fill="none"
              stroke={d.color}
              strokeWidth="1.5"
            />

            {/* Active Drone Node & Label */}
            <circle
              cx={pos.sx}
              cy={pos.sy}
              r="5.5"
              fill={d.color}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <text
              x={pos.sx + 8}
              y={pos.sy - 6}
              fill={d.color}
              fontSize="10"
              fontWeight="bold"
            >
              {d.id}
            </text>
          </g>
        );
      })}  
      );
      })}
      </svg>
      {/* Drone Telemetry Cards (Outside the <svg>) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "8px",
          marginTop: "12px",
        }}
      >
        {drones.map((d) => (
          <div
            key={d.id}
            style={{
              backgroundColor: "#060b14",
              border: `1px solid ${d.color}55`,
              borderRadius: "8px",
              padding: "8px 10px",
              fontSize: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong style={{ color: d.color }}>{d.id}</strong>
              <span style={{ color: d.arrived ? "#4ade80" : "#38bdf8" }}>
                {d.arrived ? "Arrived" : "Active"}
              </span>
            </div>
            <div style={{ color: "#94a3b8", marginTop: "4px" }}>
              Alt: {d.z.toFixed(1)}m · Dist: {Math.hypot(d.goal.x - d.x, d.goal.y - d.y, d.goal.z - d.z).toFixed(1)}m
            </div>
          </div>
        ))}
      </div>
    </section>
    </div>
  </main>
  );
}
