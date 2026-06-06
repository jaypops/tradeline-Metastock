import * as React from "react"

function CandlestickWatermark(): React.JSX.Element {
  return (
    <div className="absolute inset-0 opacity-5 pointer-events-none">
      <svg
        className="w-full h-full"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g transform="translate(200, 300)">
          {/* Wick */}
          <line x1="0" y1="-40" x2="0" y2="60" stroke="#059669" strokeWidth="2" />
          {/* Body */}
          <rect x="-15" y="-20" width="30" height="40" fill="#059669" />
        </g>

        <g transform="translate(400, 250)">
          {/* Wick */}
          <line x1="0" y1="-60" x2="0" y2="40" stroke="#059669" strokeWidth="2" />
          {/* Body */}
          <rect x="-15" y="-40" width="30" height="50" fill="#059669" />
        </g>

        <g transform="translate(600, 350)">
          {/* Wick */}
          <line x1="0" y1="-30" x2="0" y2="70" stroke="#059669" strokeWidth="2" />
          {/* Body */}
          <rect x="-15" y="-10" width="30" height="35" fill="#059669" />
        </g>

        <g transform="translate(800, 200)">
          {/* Wick */}
          <line x1="0" y1="-50" x2="0" y2="50" stroke="#059669" strokeWidth="2" />
          {/* Body */}
          <rect x="-15" y="-30" width="30" height="45" fill="#059669" />
        </g>

        <g transform="translate(1000, 280)">
          {/* Wick */}
          <line x1="0" y1="-45" x2="0" y2="55" stroke="#059669" strokeWidth="2" />
          {/* Body */}
          <rect x="-15" y="-25" width="30" height="40" fill="#059669" />
        </g>
      </svg>
    </div>
  )
}
export default CandlestickWatermark
