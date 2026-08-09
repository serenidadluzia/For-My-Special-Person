export const FloatingBalloons = () => {
  // Generate random positions and animation delays for balloons
  const balloons = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDuration: `${10 + Math.random() * 15}s`,
    animationDelay: `${Math.random() * 5}s`,
    color: ['#FFB6C1', '#87CEFA', '#98FB98', '#FFD700', '#FFA07A'][Math.floor(Math.random() * 5)],
    scale: 0.8 + Math.random() * 0.4
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {balloons.map((b) => (
        <div
          key={b.id}
          className="absolute bottom-[-100px] animate-float opacity-70 flex flex-col items-center"
          style={{
            left: b.left,
            animationDuration: b.animationDuration,
            animationDelay: b.animationDelay,
            transform: `scale(${b.scale})`
          }}
        >
          {/* Balloon shape */}
          <div 
            className="w-16 h-20 rounded-[50%] relative"
            style={{ 
              backgroundColor: b.color,
              boxShadow: `inset -5px -5px 15px rgba(0,0,0,0.1), inset 5px 5px 15px rgba(255,255,255,0.4)`
            }}
          >
            {/* Balloon knot */}
            <div 
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[8px] border-l-transparent border-r-transparent"
              style={{ borderBottomColor: b.color }}
            />
          </div>
          {/* Balloon string */}
          <div className="w-[1px] h-24 bg-gray-300 opacity-50 relative top-2" />
        </div>
      ))}
    </div>
  );
};
