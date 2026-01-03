const LOGO_URL = "https://customer-assets.emergentagent.com/job_auction-hub-45/artifacts/7crfo6ub_minimal-flat-app-icon-for-a-mobile-aucti_ayS6qKPCRfSorF25AKLl8g_3FFoC4dHSKyy15Y3XtynKA.jpeg";

export const Logo = ({ size = 'default', showText = true }) => {
  const sizes = {
    small: { img: 'w-8 h-8', text: 'text-lg' },
    default: { img: 'w-10 h-10', text: 'text-xl' },
    large: { img: 'w-16 h-16', text: 'text-2xl' },
    hero: { img: 'w-24 h-24', text: 'text-3xl' },
    xlarge: { img: 'w-32 h-32', text: 'text-4xl' },
  };

  const s = sizes[size] || sizes.default;

  return (
    <div className="flex items-center gap-3">
      <img 
        src={LOGO_URL} 
        alt="1EuroWunder Logo" 
        className={`${s.img} rounded-xl object-contain`}
      />
      {showText && (
        <span className={`${s.text} font-bold text-[#1e2a3a]`}>
          1Euro<span className="text-[#c9a962]">Wunder</span>
        </span>
      )}
    </div>
  );
};

export { LOGO_URL };
