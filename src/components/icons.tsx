/** Stroke icons drawn to match the app's Ionicons outline style. */
type P = { className?: string; size?: number };

function Svg({ className, size = 20, children, fill = "none" }: P & { children: React.ReactNode; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

export const SearchIcon = (p: P) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>;
export const PinIcon = (p: P) => <Svg {...p}><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></Svg>;
export const ClockIcon = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
export const PhoneIcon = (p: P) => <Svg {...p}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></Svg>;
export const NavIcon = (p: P) => <Svg {...p}><path d="M3 11l18-8-8 18-2-8z" /></Svg>;
export const GlobeIcon = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></Svg>;
export const InstagramIcon = (p: P) => <Svg {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></Svg>;
export const FacebookIcon = (p: P) => <Svg {...p}><path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" /></Svg>;
export const HomeIcon = (p: P) => <Svg {...p}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></Svg>;
export const TagIcon = (p: P) => <Svg {...p}><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.5" /></Svg>;
export const CameraIcon = (p: P) => <Svg {...p}><rect x="3" y="6" width="18" height="13" rx="2" /><circle cx="12" cy="12.5" r="3.5" /><path d="M8 6l1.5-2h5L16 6" /></Svg>;
export const CalendarIcon = (p: P) => <Svg {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></Svg>;
export const MenuIcon = (p: P) => <Svg {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>;
export const CloseIcon = (p: P) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
export const CheckIcon = (p: P) => <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7" /></Svg>;
export const BedIcon = (p: P) => <Svg {...p}><path d="M3 18V8M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3" /><circle cx="7" cy="11" r="1.6" /></Svg>;
export const CupIcon = (p: P) => <Svg {...p}><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3" /></Svg>;
export const ToothIcon = (p: P) => <Svg {...p}><path d="M7 3c-2 0-3 1.6-3 4 0 3 1.4 4 2 7s1 7 2.5 7S10 16 12 16s2 5 3.5 5 1.9-4 2.5-7 2-4 2-7c0-2.4-1-4-3-4-2.2 0-3 1.2-5 1.2S9.2 3 7 3z" /></Svg>;
export const ArrowIcon = (p: P) => <Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
export const ForkIcon = (p: P) => <Svg {...p}><path d="M7 3v8M5 3v5a2 2 0 0 0 2 2 2 2 0 0 0 2-2V3M7 11v10" /><path d="M17 21V3c-2.5 1.5-3.5 4-3.5 7v3H17" /></Svg>;
export const ScissorsIcon = (p: P) => <Svg {...p}><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" /></Svg>;
export const DumbbellIcon = (p: P) => <Svg {...p}><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" /></Svg>;
export const BookIcon = (p: P) => <Svg {...p}><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" /></Svg>;
export const CarIcon = (p: P) => <Svg {...p}><path d="M5 16l1.5-5.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 16" /><rect x="3" y="16" width="18" height="4" rx="1.5" /></Svg>;
export const ShopIcon = (p: P) => <Svg {...p}><path d="M4 9l1-5h14l1 5" /><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9" /><path d="M5 12v8h14v-8" /></Svg>;
export const SparkleIcon = (p: P) => <Svg {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></Svg>;
export const BuildingIcon = (p: P) => <Svg {...p}><rect x="5" y="3" width="10" height="18" rx="1" /><path d="M15 9h4v12h-4M9 7h2M9 11h2M9 15h2" /></Svg>;
export const InfoIcon = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.5" /></Svg>;
export const MedicalIcon = (p: P) => <Svg {...p}><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M12 8v8M8 12h8" /></Svg>;

/** Apple's logo for the App Store badges. `size` is a string so the width/height attributes stay strings. */
export function AppleLogo({ size }: { size: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="currentColor"><path d="M16.37 1.43c0 1.14-.5 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.2-2.98.81-.94 2.15-1.64 3.25-1.68.03.13.06.28.06.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.67.95 3.6.95.86 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z" /></svg>;
}

/** Google Play's four-colour logo for the Play badges. */
export function PlayLogo({ size }: { size: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size}><path fill="#4285F4" d="M3.61 1.81 13.79 12 3.61 22.19A1.4 1.4 0 0 1 3 20.99V3.01c0-.5.23-.94.61-1.2z" /><path fill="#34A853" d="M17.1 8.69 13.79 12 3.61 1.81c.4-.27.94-.31 1.43-.04z" /><path fill="#EA4335" d="M17.1 15.31 5.04 22.23c-.49.27-1.03.23-1.43-.04L13.79 12z" /><path fill="#FBBC04" d="M20.72 10.79c.88.5.88 1.92 0 2.42l-3.62 2.1L13.79 12l3.31-3.31z" /></svg>;
}
