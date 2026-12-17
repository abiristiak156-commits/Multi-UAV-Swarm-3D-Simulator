export const metadata = {
  title: "Multi-UAV Drone Swarm & 3D Trajectory Simulator | Istiak (BAUET)",
  description: "3D Artificial Potential Field Swarm Coordination & Obstacle Avoidance Simulator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#040814", color: "#f8fafc", fontFamily: "system-ui, -apple-system, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
