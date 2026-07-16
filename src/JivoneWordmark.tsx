import jivoneLogo from './assets/jivone_logo.svg';

type JivoneWordmarkProps = {
  mouse?: { x: number; y: number };
};

export default function JivoneWordmark({ mouse = { x: 0, y: 0 } }: JivoneWordmarkProps) {
  // Cursor is the light source — shadow falls opposite to it.
  const shadowX = -mouse.x * 160;
  const shadowY = -mouse.y * 120;
  const wordmarkShadow = `drop-shadow(${shadowX}px ${shadowY}px 5px rgba(0,0,0,0.92)) drop-shadow(${shadowX * 0.55}px ${shadowY * 0.55}px 12px rgba(0,0,0,0.5))`;

  return (
    <div
      className="relative z-10 flex items-center justify-center gap-3 select-none"
      style={{ filter: wordmarkShadow }}
    >
      <img
        src={jivoneLogo}
        alt=""
        className="w-[clamp(4.4rem,8.8vw,6.4rem)] h-auto shrink-0 opacity-100"
        style={{
          filter: 'brightness(1.16) contrast(1.1)',
        }}
      />
      <span
        className="bg-clip-text text-transparent"
        style={{
          fontFamily: 'Verdana, Geneva, Tahoma, sans-serif',
          fontSize: 'clamp(3.0rem, 8vw, 5.6rem)',
          fontWeight: 200,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #f1f4f8 25%, #d7dde6 50%, #f9fbff 70%, #b8c2cd 100%)',
          backgroundSize: '180% 180%',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          transform: 'translateY(-2px)',
        }}
      >
        JIV.ONE
      </span>
    </div>
  );
}
