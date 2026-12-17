export const DEFAULT_OBSTACLES = [
  { id: 1, name: "Tower Alpha", x: 35, y: 38, z: 0, radius: 11, height: 65 },
  { id: 2, name: "Relay Spire", x: 66, y: 42, z: 0, radius: 10, height: 75 },
  { id: 3, name: "No-Fly Zone", x: 50, y: 70, z: 0, radius: 12, height: 55 },
];

export function createInitialSwarm(count = 5) {
  const colors = ["#38bdf8", "#10b981", "#f59e0b", "#a855f7", "#f43f5e", "#22d3ee"];
  const drones = [];
  for (let i = 0; i < count; i++) {
    const startX = 10 + (i % 3) * 7;
    const startY = 12 + Math.floor(i / 3) * 8;
    const startZ = 18 + (i % 2) * 10;
    const goalX = 82 + (i % 2) * 8;
    const goalY = 80 + Math.floor(i / 3) * 7;
    const goalZ = 35 + (i % 3) * 10;

    drones.push({
      id: `UAV-0${i + 1}`,
      color: colors[i % colors.length],
      x: startX,
      y: startY,
      z: startZ,
      vx: 0,
      vy: 0,
      vz: 0,
      goal: { x: goalX, y: goalY, z: goalZ },
      trail: [{ x: startX, y: startY, z: startZ }],
      arrived: false,
      minClearance: 999,
      distanceTraveled: 0,
    });
  }
  return drones;
}

export function stepSwarmPhysics(drones, obstacles, params) {
  const {
    dt = 0.25,
    maxSpeed = 2.4,
    kAtt = 0.08,
    kRepObs = 420,
    kRepUav = 180,
    safeDistUav = 10,
  } = params;

  let globalMinSep = 999;

  for (let i = 0; i < drones.length; i++) {
    for (let j = i + 1; j < drones.length; j++) {
      const dist = Math.hypot(
        drones[i].x - drones[j].x,
        drones[i].y - drones[j].y,
        drones[i].z - drones[j].z
      );
      if (dist < globalMinSep) globalMinSep = dist;
    }
  }

  const nextDrones = drones.map((drone, idx) => {
    const dxGoal = drone.goal.x - drone.x;
    const dyGoal = drone.goal.y - drone.y;
    const dzGoal = drone.goal.z - drone.z;
    const distGoal = Math.hypot(dxGoal, dyGoal, dzGoal);

    if (distGoal < 2.2) {
      return {
        ...drone,
        x: drone.goal.x,
        y: drone.goal.y,
        z: drone.goal.z,
        vx: 0,
        vy: 0,
        vz: 0,
        arrived: true,
      };
    }

    // 1. Attractive Force toward 3D Waypoint Goal
    let fx = kAtt * dxGoal;
    let fy = kAtt * dyGoal;
    let fz = kAtt * dzGoal;

    // 2. Repulsive Force from 3D Cylindrical Buildings / No-Fly Zones
    let localMinClearance = 999;
    obstacles.forEach((obs) => {
      if (drone.z <= obs.height + 6) {
        const rx = drone.x - obs.x;
        const ry = drone.y - obs.y;
        const horizDist = Math.hypot(rx, ry) || 0.01;
        const surfaceClearance = horizDist - obs.radius;
        if (surfaceClearance < localMinClearance) {
          localMinClearance = surfaceClearance;
        }

        const influenceRange = 16;
        if (surfaceClearance < influenceRange) {
          const effDist = Math.max(surfaceClearance, 1.2);
          const repMag =
            kRepObs * (1 / effDist - 1 / influenceRange) * (1 / (effDist * effDist));
          fx += (rx / horizDist) * repMag;
          fy += (ry / horizDist) * repMag;
          // Slight upward 3D altitude climb assist near tall towers
          fz += repMag * 0.28;
        }
      }
    });

    // 3. Inter-UAV Swarm Collision Avoidance Repulsion
    drones.forEach((other, j) => {
      if (idx === j) return;
      const ux = drone.x - other.x;
      const uy = drone.y - other.y;
      const uz = drone.z - other.z;
      const uDist = Math.hypot(ux, uy, uz) || 0.01;
      if (uDist < safeDistUav) {
        const uRep = kRepUav * (1 / uDist - 1 / safeDistUav) * (1 / (uDist * uDist));
        fx += (ux / uDist) * uRep;
        fy += (uy / uDist) * uRep;
        fz += (uz / uDist) * uRep;
      }
    });

    // Velocity damping + speed clamping
    let vx = drone.vx * 0.65 + fx * dt;
    let vy = drone.vy * 0.65 + fy * dt;
    let vz = drone.vz * 0.65 + fz * dt;

    const speed = Math.hypot(vx, vy, vz);
    if (speed > maxSpeed) {
      vx = (vx / speed) * maxSpeed;
      vy = (vy / speed) * maxSpeed;
      vz = (vz / speed) * maxSpeed;
    }

    const nx = Math.max(2, Math.min(98, drone.x + vx * dt));
    const ny = Math.max(2, Math.min(98, drone.y + vy * dt));
    const nz = Math.max(5, Math.min(90, drone.z + vz * dt));
    const stepDist = Math.hypot(nx - drone.x, ny - drone.y, nz - drone.z);

    const updatedTrail = [...drone.trail, { x: nx, y: ny, z: nz }].slice(-45);

    return {
      ...drone,
      x: nx,
      y: ny,
      z: nz,
      vx,
      vy,
      vz,
      trail: updatedTrail,
      arrived: false,
      minClearance: Math.min(drone.minClearance, localMinClearance),
      distanceTraveled: drone.distanceTraveled + stepDist,
    };
  });

  return {
    drones: nextDrones,
    globalMinSep: globalMinSep === 999 ? 0 : globalMinSep,
  };
}
