import { ReactElement } from "react";

export interface WinterSprite {
  id: string;
  label: string;
  render: () => ReactElement;
}

const SVG_CLS = "h-11 w-11 drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]";

export const WINTER_SPRITES: WinterSprite[] = [
  {
    id: "christmas-tree",
    label: "Christmas Tree",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <rect x="21" y="37" width="6" height="8" rx="1" fill="#78350f" />
        <polygon points="24,10 9,26 39,26" fill="#15803d" />
        <polygon points="24,16 7,33 41,33" fill="#166534" />
        <polygon points="24,22 5,39 43,39" fill="#14532d" />
        <polygon
          points="24,3 25.8,7.6 30.8,7.8 26.8,10.8 28.2,15.6 24,12.8 19.8,15.6 21.2,10.8 17.2,7.8 22.2,7.6"
          fill="#facc15"
        />
        <circle cx="19" cy="24" r="2" fill="#ef4444" />
        <circle cx="29" cy="25" r="2" fill="#38bdf8" />
        <circle cx="15" cy="34" r="2.2" fill="#facc15" />
        <circle cx="25" cy="31" r="2" fill="#f43f5e" />
        <circle cx="33" cy="35" r="2.2" fill="#a855f7" />
      </svg>
    ),
  },
  {
    id: "rudolph",
    label: "Rudolph",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M16 14 L12 5 M12 10 L8 8 M15 8 L17 4" stroke="#78350f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M32 14 L36 5 M36 10 L40 8 M33 8 L31 4" stroke="#78350f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <ellipse cx="14" cy="18" rx="4.5" ry="2.6" transform="rotate(-25 14 18)" fill="#92400e" />
        <ellipse cx="34" cy="18" rx="4.5" ry="2.6" transform="rotate(25 34 18)" fill="#92400e" />
        <ellipse cx="24" cy="27" rx="11" ry="12" fill="#a16207" />
        <ellipse cx="24" cy="31" rx="8.5" ry="7.5" fill="#d97706" />
        <circle cx="19.5" cy="23.5" r="2" fill="#0f172a" />
        <circle cx="28.5" cy="23.5" r="2" fill="#0f172a" />
        <circle cx="20.1" cy="22.8" r="0.7" fill="#ffffff" />
        <circle cx="29.1" cy="22.8" r="0.7" fill="#ffffff" />
        <circle cx="24" cy="29.5" r="4.2" fill="#ef4444" />
        <circle cx="22.7" cy="28.2" r="1.2" fill="#fca5a5" />
      </svg>
    ),
  },
  {
    id: "frosty",
    label: "Frosty the Snowman",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <circle cx="24" cy="36" r="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        <circle cx="24" cy="22" r="7.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        <rect x="15" y="14" width="18" height="2.8" rx="1.2" fill="#1e293b" />
        <rect x="18" y="6" width="12" height="8.5" rx="1.2" fill="#1e293b" />
        <rect x="18" y="12.2" width="12" height="2" fill="#ef4444" />
        <circle cx="21.5" cy="20.5" r="1.2" fill="#0f172a" />
        <circle cx="26.5" cy="20.5" r="1.2" fill="#0f172a" />
        <polygon points="24,22 32,23.5 24,24.5" fill="#f97316" />
        <path d="M17 28 Q24 31 31 28" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <rect x="27" y="28.5" width="3.2" height="7" rx="1.2" fill="#dc2626" />
        <circle cx="24" cy="35" r="1.2" fill="#0f172a" />
        <circle cx="24" cy="39" r="1.2" fill="#0f172a" />
      </svg>
    ),
  },
  {
    id: "santa",
    label: "Santa Claus",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M13 20 Q24 4 36 18 L35 22 L13 22 Z" fill="#dc2626" />
        <circle cx="37" cy="18" r="3.2" fill="#f8fafc" />
        <rect x="11.5" y="19" width="25" height="4.5" rx="2.2" fill="#f8fafc" />
        <circle cx="24" cy="27" r="9" fill="#fed7aa" />
        <circle cx="20.5" cy="25.5" r="1.3" fill="#0f172a" />
        <circle cx="27.5" cy="25.5" r="1.3" fill="#0f172a" />
        <circle cx="24" cy="28.2" r="2.1" fill="#fb7185" />
        <path d="M14 29 Q14 43 24 44 Q34 43 34 29 Q29 31 24 31 Q19 31 14 29 Z" fill="#f8fafc" />
        <path d="M18 30 Q24 33 30 30" stroke="#e2e8f0" strokeWidth="1.4" fill="none" />
      </svg>
    ),
  },
  {
    id: "cookies",
    label: "Plate of Cookies",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <ellipse cx="24" cy="36" rx="18" ry="6.5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
        <ellipse cx="24" cy="35" rx="13" ry="4" fill="#cbd5e1" />
        <circle cx="18" cy="31" r="6" fill="#d97706" />
        <circle cx="30" cy="31" r="6" fill="#b45309" />
        <circle cx="24" cy="25" r="6.2" fill="#f59e0b" />
        <circle cx="16.5" cy="29.5" r="1.1" fill="#451a03" />
        <circle cx="20" cy="32" r="1" fill="#451a03" />
        <circle cx="28.5" cy="29.5" r="1" fill="#451a03" />
        <circle cx="32" cy="32" r="1.1" fill="#451a03" />
        <circle cx="22.5" cy="23.5" r="1.1" fill="#451a03" />
        <circle cx="26" cy="25.5" r="1" fill="#451a03" />
        <circle cx="23.5" cy="27.2" r="1" fill="#451a03" />
      </svg>
    ),
  },
  {
    id: "skifree-yeti",
    label: "SkiFree Yeti",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS} shapeRendering="crispEdges">
        {/* Classic retro pixel-art SkiFree Abominable Snowman */}
        <rect x="18" y="6" width="12" height="4" fill="#cbd5e1" />
        <rect x="16" y="10" width="16" height="8" fill="#e2e8f0" />
        <rect x="19" y="12" width="3" height="3" fill="#ef4444" />
        <rect x="26" y="12" width="3" height="3" fill="#ef4444" />
        <rect x="18" y="18" width="12" height="4" fill="#1e293b" />
        <rect x="20" y="18" width="2" height="2" fill="#ffffff" />
        <rect x="26" y="18" width="2" height="2" fill="#ffffff" />
        {/* Raised arms */}
        <rect x="6" y="10" width="4" height="10" fill="#cbd5e1" />
        <rect x="10" y="16" width="6" height="6" fill="#cbd5e1" />
        <rect x="38" y="10" width="4" height="10" fill="#cbd5e1" />
        <rect x="32" y="16" width="6" height="6" fill="#cbd5e1" />
        {/* Torso & legs */}
        <rect x="14" y="22" width="20" height="12" fill="#94a3b8" />
        <rect x="16" y="23" width="16" height="10" fill="#e2e8f0" />
        <rect x="15" y="34" width="6" height="9" fill="#cbd5e1" />
        <rect x="27" y="34" width="6" height="9" fill="#cbd5e1" />
        <rect x="13" y="41" width="8" height="3" fill="#64748b" />
        <rect x="27" y="41" width="8" height="3" fill="#64748b" />
      </svg>
    ),
  },
  {
    id: "gingerbread-man",
    label: "Gingerbread Man",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <circle cx="24" cy="13" r="7.5" fill="#b45309" />
        <rect x="11" y="21" width="26" height="6.5" rx="3.2" fill="#b45309" />
        <rect x="17.5" y="20" width="13" height="14" rx="4" fill="#b45309" />
        <rect x="17" y="31" width="6" height="12" rx="3" fill="#b45309" />
        <rect x="25" y="31" width="6" height="12" rx="3" fill="#b45309" />
        <circle cx="21.5" cy="12" r="1.2" fill="#ffffff" />
        <circle cx="26.5" cy="12" r="1.2" fill="#ffffff" />
        <path d="M21 15.5 Q24 18 27 15.5" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <circle cx="24" cy="24.5" r="1.6" fill="#ef4444" />
        <circle cx="24" cy="29.5" r="1.6" fill="#22c55e" />
      </svg>
    ),
  },
  {
    id: "candy-cane",
    label: "Candy Cane",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path
          d="M28 41 L28 17 A7 7 0 0 0 14 17"
          stroke="#f8fafc"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M28 41 L28 17 A7 7 0 0 0 14 17"
          stroke="#ef4444"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="5 5"
          fill="none"
        />
      </svg>
    ),
  },
  {
    id: "gift-box",
    label: "Wrapped Gift Box",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <rect x="11" y="20" width="26" height="22" rx="2.5" fill="#dc2626" />
        <rect x="9" y="15" width="30" height="6" rx="2" fill="#ef4444" />
        <rect x="21.5" y="15" width="5" height="27" fill="#facc15" />
        <rect x="11" y="28" width="26" height="4.5" fill="#facc15" />
        <ellipse cx="19" cy="12.5" rx="5" ry="3.2" transform="rotate(-20 19 12.5)" fill="none" stroke="#facc15" strokeWidth="2.8" />
        <ellipse cx="29" cy="12.5" rx="5" ry="3.2" transform="rotate(20 29 12.5)" fill="none" stroke="#facc15" strokeWidth="2.8" />
      </svg>
    ),
  },
  {
    id: "stocking",
    label: "Christmas Stocking",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path
          d="M17 12 H31 V28 L35 32 A6 6 0 0 1 28 41 L18 36 A4 4 0 0 1 17 33 Z"
          fill="#dc2626"
        />
        <rect x="15" y="8" width="18" height="7" rx="3" fill="#f8fafc" />
        <circle cx="31" cy="36" r="4.5" fill="#facc15" opacity="0.85" />
      </svg>
    ),
  },
  {
    id: "jingle-bells",
    label: "Jingle Bells",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M12 31 Q14 17 21 16 Q26 17 26 31 Z" fill="#facc15" transform="rotate(-15 19 25)" />
        <path d="M22 31 Q24 17 31 16 Q36 17 36 31 Z" fill="#eab308" transform="rotate(15 29 25)" />
        <circle cx="17" cy="34" r="2.6" fill="#ca8a04" />
        <circle cx="31" cy="34" r="2.6" fill="#ca8a04" />
        <circle cx="24" cy="14" r="3" fill="#dc2626" />
        <ellipse cx="19" cy="13" rx="4.5" ry="2.6" fill="#ef4444" />
        <ellipse cx="29" cy="13" rx="4.5" ry="2.6" fill="#ef4444" />
      </svg>
    ),
  },
  {
    id: "snowglobe",
    label: "Snowglobe",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <circle cx="24" cy="22" r="14" fill="#bae6fd" fillOpacity="0.35" stroke="#e0f2fe" strokeWidth="1.8" />
        <polygon points="24,14 17,27 31,27" fill="#16a34a" />
        <rect x="22.5" y="27" width="3" height="4" fill="#78350f" />
        <circle cx="17" cy="18" r="1.1" fill="#ffffff" />
        <circle cx="30" cy="17" r="1.2" fill="#ffffff" />
        <circle cx="20" cy="24" r="1" fill="#ffffff" />
        <circle cx="29" cy="25" r="1.1" fill="#ffffff" />
        <rect x="13" y="34" width="22" height="8" rx="3" fill="#78350f" />
        <rect x="15" y="35.5" width="18" height="2" fill="#facc15" opacity="0.7" />
      </svg>
    ),
  },
  {
    id: "hot-cocoa",
    label: "Mug of Hot Cocoa",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M18 12 Q16 8 19 5" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M25 11 Q23 7 26 4" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M32 12 Q30 8 33 5" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M34 22 H39 A4 4 0 0 1 39 34 H34" stroke="#dc2626" strokeWidth="3.5" fill="none" />
        <rect x="12" y="18" width="23" height="22" rx="4" fill="#dc2626" />
        <ellipse cx="23.5" cy="18.5" rx="10" ry="3" fill="#78350f" />
        <rect x="17" y="16" width="4.5" height="3.5" rx="1" fill="#f8fafc" />
        <rect x="23" y="16.5" width="4.5" height="3.5" rx="1" fill="#f8fafc" />
      </svg>
    ),
  },
  {
    id: "sleigh",
    label: "Santa's Sleigh",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M9 36 H37 Q42 36 42 31" stroke="#facc15" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <line x1="16" y1="31" x2="14" y2="36" stroke="#facc15" strokeWidth="2.4" />
        <line x1="30" y1="31" x2="32" y2="36" stroke="#facc15" strokeWidth="2.4" />
        <path d="M10 18 Q12 31 20 31 H36 Q39 24 33 22 H21 Q16 22 14 16 Z" fill="#dc2626" />
        <path d="M10 18 H15" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "nutcracker",
    label: "Nutcracker",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <rect x="16" y="6" width="16" height="10" rx="1.5" fill="#0f172a" />
        <rect x="14" y="14" width="20" height="3" rx="1" fill="#facc15" />
        <rect x="17" y="17" width="14" height="11" rx="2" fill="#fed7aa" />
        <circle cx="21" cy="21" r="1.3" fill="#0f172a" />
        <circle cx="27" cy="21" r="1.3" fill="#0f172a" />
        <path d="M16 24.5 Q24 22 32 24.5" stroke="#f8fafc" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <rect x="15" y="28" width="18" height="14" rx="2" fill="#dc2626" />
        <rect x="22" y="28" width="4" height="14" fill="#facc15" />
      </svg>
    ),
  },
  {
    id: "wreath",
    label: "Holiday Wreath",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <circle cx="24" cy="25" r="13" fill="none" stroke="#15803d" strokeWidth="8" />
        <circle cx="24" cy="25" r="13" fill="none" stroke="#22c55e" strokeWidth="3" strokeDasharray="4 6" />
        <circle cx="14" cy="20" r="2" fill="#ef4444" />
        <circle cx="34" cy="21" r="2" fill="#ef4444" />
        <circle cx="19" cy="36" r="2" fill="#ef4444" />
        <circle cx="30" cy="35" r="2" fill="#ef4444" />
        <ellipse cx="19" cy="12" rx="4.5" ry="2.8" fill="#dc2626" />
        <ellipse cx="29" cy="12" rx="4.5" ry="2.8" fill="#dc2626" />
        <circle cx="24" cy="13" r="2.6" fill="#ef4444" />
      </svg>
    ),
  },
  {
    id: "holly",
    label: "Holly & Berries",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M24 24 Q14 14 7 22 Q12 31 24 26 Z" fill="#15803d" />
        <path d="M24 24 Q34 14 41 22 Q36 31 24 26 Z" fill="#16a34a" />
        <circle cx="21" cy="26" r="3.4" fill="#dc2626" />
        <circle cx="27" cy="26" r="3.4" fill="#ef4444" />
        <circle cx="24" cy="21" r="3.4" fill="#b91c1c" />
      </svg>
    ),
  },
  {
    id: "mittens",
    label: "Cozy Winter Mittens",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <g transform="rotate(-14 17 26)">
          <rect x="11" y="14" width="12" height="19" rx="6" fill="#dc2626" />
          <rect x="20" y="21" width="6" height="4.5" rx="2.2" fill="#dc2626" />
          <rect x="11" y="29" width="12" height="4.5" rx="1.5" fill="#f8fafc" />
        </g>
        <g transform="rotate(14 31 26)">
          <rect x="25" y="14" width="12" height="19" rx="6" fill="#16a34a" />
          <rect x="22" y="21" width="6" height="4.5" rx="2.2" fill="#16a34a" />
          <rect x="25" y="29" width="12" height="4.5" rx="1.5" fill="#f8fafc" />
        </g>
      </svg>
    ),
  },
  {
    id: "ice-skate",
    label: "Ice Skate",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M15 11 H25 V25 L35 28 A4 4 0 0 1 35 35 H15 Z" fill="#f8fafc" />
        <line x1="12" y1="40" x2="38" y2="40" stroke="#94a3b8" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="18" y1="35" x2="18" y2="40" stroke="#cbd5e1" strokeWidth="2.2" />
        <line x1="31" y1="35" x2="31" y2="40" stroke="#cbd5e1" strokeWidth="2.2" />
        <line x1="21" y1="15" x2="25" y2="15" stroke="#38bdf8" strokeWidth="1.8" />
        <line x1="21" y1="19" x2="25" y2="19" stroke="#38bdf8" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    id: "penguin",
    label: "Penguin in a Scarf",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <ellipse cx="24" cy="27" rx="11" ry="15" fill="#1e293b" />
        <ellipse cx="24" cy="29" rx="7.5" ry="11.5" fill="#f8fafc" />
        <circle cx="20.5" cy="19" r="1.4" fill="#0f172a" />
        <circle cx="27.5" cy="19" r="1.4" fill="#0f172a" />
        <polygon points="21.5,21.5 26.5,21.5 24,25" fill="#f97316" />
        <rect x="14" y="25" width="20" height="4" rx="2" fill="#ef4444" />
        <rect x="26" y="27" width="4" height="8" rx="1.5" fill="#dc2626" />
        <ellipse cx="19" cy="42" rx="3.5" ry="1.8" fill="#f97316" />
        <ellipse cx="29" cy="42" rx="3.5" ry="1.8" fill="#f97316" />
      </svg>
    ),
  },
  {
    id: "polar-bear",
    label: "Polar Bear Cub",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <circle cx="15" cy="14" r="4" fill="#f8fafc" />
        <circle cx="33" cy="14" r="4" fill="#f8fafc" />
        <circle cx="24" cy="23" r="11" fill="#f8fafc" />
        <ellipse cx="24" cy="26" rx="5.5" ry="4" fill="#e2e8f0" />
        <circle cx="20" cy="20.5" r="1.4" fill="#0f172a" />
        <circle cx="28" cy="20.5" r="1.4" fill="#0f172a" />
        <ellipse cx="24" cy="24.5" rx="2.3" ry="1.6" fill="#0f172a" />
        <rect x="14" y="32" width="20" height="4.5" rx="2.2" fill="#38bdf8" />
        <rect x="17" y="36" width="14" height="6" rx="3" fill="#f8fafc" />
      </svg>
    ),
  },
  {
    id: "cardinal",
    label: "Red Winter Cardinal",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <ellipse cx="24" cy="28" rx="11" ry="9" fill="#dc2626" />
        <polygon points="24,8 19,19 29,19" fill="#dc2626" />
        <circle cx="24" cy="20" r="7" fill="#dc2626" />
        <path d="M25 18 H31 L28 24 H24 Z" fill="#0f172a" />
        <circle cx="27" cy="19.5" r="1.2" fill="#ffffff" />
        <polygon points="30,19.5 36,21 30,23" fill="#f97316" />
        <path d="M13 30 L7 36 L14 35 Z" fill="#991b1b" />
      </svg>
    ),
  },
  {
    id: "snowy-owl",
    label: "Snowy Owl",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <ellipse cx="24" cy="27" rx="11" ry="14" fill="#f8fafc" />
        <circle cx="19.5" cy="19" r="3.6" fill="#e2e8f0" />
        <circle cx="28.5" cy="19" r="3.6" fill="#e2e8f0" />
        <circle cx="19.5" cy="19" r="2" fill="#facc15" />
        <circle cx="28.5" cy="19" r="2" fill="#facc15" />
        <circle cx="19.5" cy="19" r="1" fill="#0f172a" />
        <circle cx="28.5" cy="19" r="1" fill="#0f172a" />
        <polygon points="22.5,21.5 25.5,21.5 24,25" fill="#f59e0b" />
        <path d="M18 30 H21 M26 32 H29 M20 35 H24" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "gingerbread-house",
    label: "Gingerbread House",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <rect x="11" y="22" width="26" height="19" rx="1.5" fill="#b45309" />
        <polygon points="24,8 7,23 41,23" fill="#92400e" />
        <path d="M7 23 L24 8 L41 23" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="20" y="29" width="8" height="12" rx="4" fill="#ef4444" stroke="#f8fafc" strokeWidth="1.5" />
        <circle cx="15.5" cy="28" r="2.2" fill="#bae6fd" stroke="#f8fafc" strokeWidth="1.2" />
        <circle cx="32.5" cy="28" r="2.2" fill="#bae6fd" stroke="#f8fafc" strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    id: "north-star",
    label: "Shining North Star",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <polygon
          points="24,4 28.5,19.5 44,24 28.5,28.5 24,44 19.5,28.5 4,24 19.5,19.5"
          fill="#facc15"
        />
        <polygon
          points="24,11 26.5,21.5 37,24 26.5,26.5 24,37 21.5,26.5 11,24 21.5,21.5"
          fill="#fef08a"
        />
      </svg>
    ),
  },
  {
    id: "string-lights",
    label: "Twinkling String Lights",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M4 17 Q24 27 44 17" stroke="#334155" strokeWidth="2.4" fill="none" />
        <ellipse cx="11" cy="24" rx="3" ry="4.5" fill="#ef4444" />
        <ellipse cx="20" cy="27" rx="3" ry="4.5" fill="#facc15" />
        <ellipse cx="29" cy="27" rx="3" ry="4.5" fill="#22c55e" />
        <ellipse cx="38" cy="23.5" rx="3" ry="4.5" fill="#38bdf8" />
      </svg>
    ),
  },
  {
    id: "candle",
    label: "Glowing Holiday Candle",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M24 7 Q28 13 24 17 Q20 13 24 7 Z" fill="#facc15" />
        <path d="M24 10 Q26 13.5 24 16 Q22 13.5 24 10 Z" fill="#f97316" />
        <rect x="17" y="19" width="14" height="21" rx="2" fill="#dc2626" />
        <path d="M17 19 Q21 23 24 19 Q28 24 31 19 Z" fill="#f8fafc" />
        <rect x="13" y="39" width="22" height="3.5" rx="1.5" fill="#facc15" />
      </svg>
    ),
  },
  {
    id: "beanie",
    label: "Cozy Knit Beanie",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <circle cx="24" cy="10" r="4" fill="#f8fafc" />
        <path d="M11 31 A13 15 0 0 1 37 31 Z" fill="#dc2626" />
        <path d="M13 24 H35" stroke="#16a34a" strokeWidth="4" />
        <rect x="9" y="30" width="30" height="7" rx="3.5" fill="#f8fafc" />
      </svg>
    ),
  },
  {
    id: "sled",
    label: "Wooden Sled",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS}>
        <path d="M8 35 H37 Q42 35 42 29" stroke="#cbd5e1" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <line x1="14" y1="28" x2="14" y2="35" stroke="#94a3b8" strokeWidth="2.4" />
        <line x1="32" y1="28" x2="32" y2="35" stroke="#94a3b8" strokeWidth="2.4" />
        <rect x="9" y="23" width="30" height="5" rx="2" fill="#b45309" />
        <rect x="12" y="20" width="24" height="3.5" rx="1.5" fill="#dc2626" />
      </svg>
    ),
  },
  {
    id: "skifree-skier",
    label: "Retro SkiFree Skier",
    render: () => (
      <svg viewBox="0 0 48 48" className={SVG_CLS} shapeRendering="crispEdges">
        {/* Classic retro pixel skier */}
        <rect x="21" y="7" width="6" height="3" fill="#ef4444" />
        <rect x="21" y="10" width="6" height="5" fill="#fed7aa" />
        <rect x="18" y="15" width="12" height="10" fill="#2563eb" />
        <rect x="14" y="17" width="4" height="6" fill="#2563eb" />
        <rect x="30" y="17" width="4" height="6" fill="#2563eb" />
        <rect x="19" y="25" width="4" height="9" fill="#0f172a" />
        <rect x="25" y="25" width="4" height="9" fill="#0f172a" />
        {/* Skis */}
        <rect x="13" y="34" width="10" height="3" fill="#ef4444" />
        <rect x="25" y="34" width="10" height="3" fill="#ef4444" />
        {/* Poles */}
        <rect x="12" y="22" width="2" height="13" fill="#cbd5e1" />
        <rect x="34" y="22" width="2" height="13" fill="#cbd5e1" />
      </svg>
    ),
  },
];
