export function InstagramIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="var(--cyan)" stroke="none" />
    </svg>
  );
}

export function WifiIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M4.5 12a10.5 10.5 0 0 1 15 0" />
      <path d="M7.8 15a6 6 0 0 1 8.4 0" />
      <circle cx="12" cy="18.3" r="1.2" fill="var(--cyan)" stroke="none" />
    </svg>
  );
}

export function AllergenIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5 21 19.5H3Z" />
      <path d="M12 10v4.2" />
      <circle cx="12" cy="16.9" r=".9" fill="var(--gold)" stroke="none" />
    </svg>
  );
}

export function MenuReceiptIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--lilac)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M7 6h10M7 10.5h10M7 15h6" />
      <path d="M5 4v16l2-1 2 1 2-1 2 1 2-1 2 1V4" />
    </svg>
  );
}

export function BellIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 6-2.8 7-2.8 7H9.3S6.5 15.5 6.5 9.5Z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function CardIcon({ size = 22, color = '#a78bfa' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </svg>
  );
}

export function CashIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 9v.01M18 15v.01" />
    </svg>
  );
}

export function TakeawayBagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9h16l-1.5 10.5a1.5 1.5 0 0 1-1.5 1.3H7a1.5 1.5 0 0 1-1.5-1.3Z" />
      <path d="M8 9V7a4 4 0 0 1 8 0v2" />
    </svg>
  );
}

export function CoffeeCupIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9Z" />
      <path d="M16 10h1.5a2 2 0 0 1 0 4H16" />
    </svg>
  );
}

export function StarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8Z" />
    </svg>
  );
}

export function GoogleDotsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="8" cy="8" r="2.2" fill="#4285F4" />
      <circle cx="16" cy="8" r="2.2" fill="#EA4335" />
      <circle cx="8" cy="16" r="2.2" fill="#FBBC04" />
      <circle cx="16" cy="16" r="2.2" fill="#34A853" />
    </svg>
  );
}

export function MessageIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 5.5h15v10h-8l-4.5 3.5v-3.5H4.5Z" />
    </svg>
  );
}

export function ImpulsoProStamp() {
  return (
    <span className="dl-by" role="img" aria-label="by Impulso Pro" title="by Impulso Pro">
      <span className="dl-txt" aria-hidden="true">by</span>
      <span className="dl-brand">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 17.5 11.5 5l3 6.2L20 6.5l-5.8 12.5-3.1-5.8L4 17.5Z"
            fill="url(#impulsoGrad)"
          />
          <defs>
            <linearGradient id="impulsoGrad" x1="4" y1="19" x2="20" y2="5" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--cyan)" />
              <stop offset="1" stopColor="var(--lilac)" />
            </linearGradient>
          </defs>
        </svg>
        <span>impulso <span className="dl-brand-pro">pro</span></span>
      </span>
    </span>
  );
}
