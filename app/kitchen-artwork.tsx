import Image from "next/image";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

// Figma room assets / Kitchen (30:77), on its original 1440 × 960 canvas.
// Keep the sprite-sheet crops and layer order from the source frame.
const assetSizes: Record<string, [number, number]> = {
  "kitchen-cabinets": [1920, 819], "kitchen-upper": [1752, 897],
  "kitchen-accessories": [1448, 1086], "kitchen-plants": [1254, 1254],
  "kitchen-fridge": [231, 353], "kitchen-pans": [320, 280],
};
const layers = [
  { name: "L-shaped cabinets, stove and sink", asset: "kitchen-cabinets", x: 216, y: 332, w: 1224, h: 512 },
  { name: "Upper cupboard and floral hood", asset: "kitchen-upper", x: 278, y: 100.0689, w: 550.4809, h: 249.0685, rotate: -0.11 },
  { name: "Daisy pitcher", asset: "kitchen-accessories", x: 1251, y: 416, w: 102, h: 102, cols: 4, rows: 3, col: 1, row: 1 },
  { name: "Dish rack", asset: "kitchen-accessories", x: 931, y: 394, w: 107, h: 107, cols: 4, rows: 3, col: 0, row: 1 },
  { name: "Sage floral kettle", asset: "kitchen-accessories", x: 647, y: 416, w: 73, h: 73, cols: 4, rows: 3, col: 1, row: 0 },
  { name: "Floral toaster", asset: "kitchen-accessories", x: 527, y: 444, w: 70, h: 70, cols: 4, rows: 3, col: 2, row: 0 },
  { name: "Potted pothos", asset: "kitchen-plants", x: 246, y: 22, w: 157, h: 157, cols: 4, rows: 4, col: 2, row: 3 },
  { name: "Refrigerator", asset: "kitchen-fridge", x: 0, y: 274, w: 325, h: 627, imageWidth: 126.15, imageHeight: 99.93, imageLeft: -26.15 },
  { name: "Hanging pan rack", asset: "kitchen-pans", x: 325, y: 348, w: 170, h: 148.75 },
];

export default function KitchenArtwork({ action }: { action?: "stove" | "sink" | "fridge" | null }) {
  return (
    <div className="kitchen-artwork" role="img" aria-label="Cozy floral kitchen with cream cabinets, refrigerator, stove, sink, copper pans, plants, kettle, toaster, dish rack and daisy pitcher">
      {layers.map((layer) => (
        <div key={layer.name} className="kitchen-layer" data-asset={layer.name} style={{
          left: `${layer.x / 1440 * 100}%`, top: `${layer.y / 960 * 100}%`,
          width: `${layer.w / 1440 * 100}%`, height: `${layer.h / 960 * 100}%`,
          transform: layer.rotate ? `rotate(${layer.rotate}deg)` : undefined,
        }}>
          <Image src={`${base}/assets/${layer.asset}.png`} alt="" width={assetSizes[layer.asset][0]} height={assetSizes[layer.asset][1]} unoptimized draggable={false} sizes="(max-width: 760px) 90vw, 70vw" style={{
            position: "absolute", maxWidth: "none", objectFit: "fill", right: "auto", bottom: "auto",
            width: `${layer.imageWidth ?? (layer.cols ?? 1) * 100}%`,
            height: `${layer.imageHeight ?? (layer.rows ?? 1) * 100}%`,
            left: `${layer.imageLeft ?? -(layer.col ?? 0) * 100}%`,
            top: `${-(layer.row ?? 0) * 100}%`,
          }} />
        </div>
      ))}
      {action === "stove" && <div className="stove-steam" role="img" aria-label="Kettle simmering on the stove"><span /><span /><span /><i className="burner-glow" /></div>}
      {action === "sink" && <div className="sink-effect" role="img" aria-label="Running tap with soap bubbles"><span className="tap-water" /><span className="soap-bubble b1" /><span className="soap-bubble b2" /><span className="soap-bubble b3" /><span className="soap-bubble b4" /></div>}
      {action === "fridge" && <div className="open-fridge" role="img" aria-label="Open fridge with fruit, milk and vegetables"><div className="fridge-inside"><span>🥛 🍎</span><span>🥬 🥕</span></div><div className="fridge-door"><Image src={`${base}/assets/kitchen-fridge.png`} alt="" width={231} height={353} unoptimized draggable={false} /></div></div>}
    </div>
  );
}
