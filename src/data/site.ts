import type { NavLink, SocialLink } from "../types/content";

export const site = {
  name: "Imagist Media",
  title: "Imagist Media — Creative & Social Media Agency",
  description:
    "Imagist Media is a creative and social media agency. We bring together creativity, strategy, and storytelling to create content that connects brands with their audiences.",
  email: "imagistmedia@gmail.com",
  location: "Remote-first, worldwide",
  themeColor: "#350A15",
  url: "https://imagist.media",
} as const;

export const primaryNav: NavLink[] = [
  { label: "Work", href: "/#work" },
  { label: "Process", href: "/#approach" },
  { label: "Video Work", href: "/video-work" },
  { label: "Services", href: "/#services" },
  { label: "About", href: "/#about" },
  { label: "Feedback", href: "/#client-feedback" },
];

export const footerNav: NavLink[] = [
  { label: "Work", href: "/#work" },
  { label: "Process", href: "/#approach" },
  { label: "Video Work", href: "/video-work" },
  { label: "MORVÉ Story", href: "/work/morve" },
  { label: "Services", href: "/#services" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export const socialLinks: SocialLink[] = [
  {
    label: "Instagram",
    href: "https://instagram.com/imagist.media",
    icon: "i-instagram",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/company/imagist-media",
    icon: "i-linkedin",
  },
  {
    label: "TikTok",
    href: "https://tiktok.com/@imagist.media",
    icon: "i-tiktok",
  },
  {
    label: "X",
    href: "https://x.com/imagistmedia",
    icon: "i-x",
  },
];
