export const Logo = ({ size = 'default', showText = true }) => {
  const sizes = {
    small: { container: 'w-8 h-8', text: 'text-lg', one: 'text-xl', euro: 'text-sm' },
    default: { container: 'w-10 h-10', text: 'text-xl', one: 'text-2xl', euro: 'text-base' },
    large: { container: 'w-16 h-16', text: 'text-2xl', one: 'text-4xl', euro: 'text-xl' },
    hero: { container: 'w-20 h-20', text: 'text-3xl', one: 'text-5xl', euro: 'text-2xl' },
  };

  const s = sizes[size] || sizes.default;

  return (
    <div className="flex items-center gap-2">
      <div className={`${s.container} bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center relative overflow-hidden`}>
        <span className={`${s.one} font-bold text-[#1e2a3a] leading-none`}>1</span>
        <span className={`${s.euro} font-bold text-[#c9a962] absolute bottom-1 right-1 leading-none`}>€</span>
      </div>
      {showText && (
        <span className={`${s.text} font-bold text-[#1e2a3a]`}>
          1Euro<span className="text-[#c9a962]">Wunder</span>
        </span>
      )}
    </div>
  );
};
