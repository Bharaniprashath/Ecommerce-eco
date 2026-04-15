import { IndianRupee, Layers, Leaf, Star } from "lucide-react";
import "./ProductComparison.css";

const mockProductA = {
  name: "Bamboo Water Bottle",
  price: 499,
  material: "Organic Bamboo & Stainless Steel",
  carbonScore: 1.2,
  rating: 4.5,
};

const mockProductB = {
  name: "Recycled PET Bottle",
  price: 349,
  material: "100% Recycled PET Plastic",
  carbonScore: 2.8,
  rating: 4.0,
};

function WinnerBadge() {
  return <span className="pc-winner-badge">Winner</span>;
}

export default function ProductComparison({ productA = mockProductA, productB = mockProductB }) {
  const rows = [
    {
      icon: <IndianRupee size={18} />,
      label: "Price",
      keyA: productA.price,
      keyB: productB.price,
      render: (v) => `₹${v}`,
      winnerA: productA.price < productB.price,
      winnerB: productB.price < productA.price,
    },
    {
      icon: <Layers size={18} />,
      label: "Material",
      keyA: productA.material,
      keyB: productB.material,
      render: (v) => v,
      winnerA: false,
      winnerB: false,
    },
    {
      icon: <Leaf size={18} />,
      label: "Carbon Score",
      keyA: productA.carbonScore,
      keyB: productB.carbonScore,
      render: (v) => `${v} kg CO2`,
      winnerA: productA.carbonScore < productB.carbonScore,
      winnerB: productB.carbonScore < productA.carbonScore,
    },
    {
      icon: <Star size={18} />,
      label: "Rating",
      keyA: productA.rating,
      keyB: productB.rating,
      render: (v) => `${v} / 5`,
      winnerA: productA.rating > productB.rating,
      winnerB: productB.rating > productA.rating,
    },
  ];

  return (
    <div className="pc-wrapper">
      <h2 className="pc-title">Product Comparison</h2>
      <div className="pc-grid">
        {/* Header row */}
        <div className="pc-header-cell pc-label-col" />
        <div className="pc-header-cell">{productA.name}</div>
        <div className="pc-header-cell">{productB.name}</div>

        {/* Metric rows */}
        {rows.map((row) => (
          <>
            <div key={`${row.label}-label`} className="pc-label-cell">
              <span className="pc-row-icon">{row.icon}</span>
              {row.label}
            </div>
            <div
              key={`${row.label}-a`}
              className={`pc-value-cell${row.winnerA ? " pc-winner" : ""}`}
            >
              {row.render(row.keyA)}
              {row.winnerA && <WinnerBadge />}
            </div>
            <div
              key={`${row.label}-b`}
              className={`pc-value-cell${row.winnerB ? " pc-winner" : ""}`}
            >
              {row.render(row.keyB)}
              {row.winnerB && <WinnerBadge />}
            </div>
          </>
        ))}
      </div>
    </div>
  );
}
