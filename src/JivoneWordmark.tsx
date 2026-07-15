import jivoneLogo from './assets/jivone_logo.svg';

type JivoneWordmarkProps = {
  mouse?: { x: number; y: number };
};

export default function JivoneWordmark({ mouse = { x: 0, y: 0 } }: JivoneWordmarkProps) {
  const shadowX = mouse.x * 10;
  const shadowY = mouse.y * 8;

  return (
    <div className="relative z-10 flex items-center justify-center gap-3 select-none">
      <img
        src={jivoneLogo}
        alt=""
        className="w-[clamp(2.2rem,4.4vw,3.2rem)] h-auto shrink-0 opacity-100"
        style={{
          filter: `brightness(1.16) contrast(1.1) drop-shadow(${shadowX * 0.45}px ${shadowY * 0.45}px 4px rgba(0,0,0,0.95))`,
        }}
      />
      <span
        className="bg-clip-text text-transparent"
        style={{
          fontFamily: 'Verdana, Geneva, Tahoma, sans-serif',
          fontSize: 'clamp(2.4rem, 7.2vw, 4.2rem)',
          fontWeight: 400,
          letterSpacing: '0.24em',
          textTransform: 'uppercase',
          backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #f1f4f8 25%, #d7dde6 50%, #f9fbff 70%, #b8c2cd 100%)',
          backgroundSize: '180% 180%',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          textShadow: 'none',
          filter: `drop-shadow(${shadowX * 0.3}px ${shadowY * 0.2}px 12px rgba(0,0,0,0.9))`,
          transform: 'translateY(-2px)',
        }}
      >
        JIV.ONE
      </span>
    </div>
  );
}
