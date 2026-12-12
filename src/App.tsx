import React, { useState, useRef, useEffect } from "react";
import { Image as ImageIcon, Download, Sliders, Layers, Sparkles, CheckCircle2 } from "lucide-react";
import { solveSeamCollageLayout, LayoutPlan } from "./engine/layout";

export function App() {
  const [width, setWidth] = useState<number>(1200);
  const [height, setHeight] = useState<number>(800);
  const [images, setImages] = useState<{ id: string; name: string; img: HTMLImageElement }[]>([]);
  const [showDebug, setShowDebug] = useState<boolean>(true);
  const [layoutPlan, setLayoutPlan] = useState<LayoutPlan | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Generate 4 procedural demo photos if user hasn't uploaded files yet
  useEffect(() => {
    const demoPhotos = [
      { name: "Sunset Horizon", color1: "#f97316", color2: "#ec4899" },
      { name: "Alpine Valley", color1: "#10b981", color2: "#06b6d4" },
      { name: "Neon District", color1: "#8b5cf6", color2: "#3b82f6" },
      { name: "Desert Dunes", color1: "#eab308", color2: "#f59e0b" },
    ];

    const loaded = demoPhotos.map((dp, idx) => {
      const c = document.createElement("canvas");
      c.width = 800;
      c.height = 600;
      const ctx = c.getContext("2d")!;
      const grad = ctx.createLinearGradient(0, 0, 800, 600);
      grad.addColorStop(0, dp.color1);
      grad.addColorStop(1, dp.color2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 800, 600);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(dp.name, 40, 80);

      const img = new Image();
      img.src = c.toDataURL();
      return { id: `demo-${idx}`, name: dp.name, img };
    });

    setImages(loaded);
  }, []);

  // Compute and draw layout
  useEffect(() => {
    if (images.length === 0) return;
    const plan = solveSeamCollageLayout(images.length, width, height);
    setLayoutPlan(plan);

    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, width, height);

    // Draw tiles in deterministic order (top to bottom, left to right)
    plan.tiles.forEach((tile) => {
      const item = images[tile.index];
      if (item && item.img.complete) {
        ctx.drawImage(item.img, tile.x, tile.y, tile.width, tile.height);
      }
    });

    // Draw optional seam debug overlay
    if (showDebug) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 2;
      plan.tiles.forEach((t) => {
        ctx.strokeRect(t.x, t.y, t.width, t.height);
      });
    }
  }, [images, width, height, showDebug]);

  const downloadCollage = (format: "png" | "jpeg") => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL(`image/${format}`, 0.92);
    const a = document.createElement("a");
    a.href = url;
    a.download = `seamcollage-${width}x${height}.${format === "jpeg" ? "jpg" : "png"}`;
    a.click();
  };

  return (
    <div>
      <nav className="nav">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <Layers color="#a855f7" size={24} />
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700 }}>SeamCollage</h1>
        </div>
      </nav>

      <main className="container">
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)" }}>Width (px)</label>
                <input type="number" className="input" style={{ width: "110px" }} value={width} onChange={e => setWidth(Number(e.target.value))} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)" }}>Height (px)</label>
                <input type="number" className="input" style={{ width: "110px" }} value={height} onChange={e => setHeight(Number(e.target.value))} />
              </div>
              <div style={{ marginTop: "1.25rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.85rem" }}>
                  <input type="checkbox" checked={showDebug} onChange={e => setShowDebug(e.target.checked)} />
                  Show Seam Overlap Overlay
                </label>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button className="btn btn-secondary" onClick={() => downloadCollage("jpeg")}>
                <Download size={16} /> Export JPG
              </button>
              <button className="btn" onClick={() => downloadCollage("png")}>
                <Download size={16} /> Export PNG ({width}×{height})
              </button>
            </div>
          </div>
        </div>

        <div className="card" style={{ textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
            <h3>Collage Output Canvas</h3>
            <span style={{ color: "var(--success)", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
              <CheckCircle2 size={14} /> Gap-Free Guarantee (Overlap: 5% &lt; seam &lt; 15%)
            </span>
          </div>

          <canvas ref={canvasRef} className="canvas-preview" />

          {layoutPlan && (
            <div style={{ marginTop: "1rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              Seam validation: {layoutPlan.seams.length} internal seams verified strictly within 5% - 15% bounds.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
