import type { ReactNode } from 'react';

interface SocialLink {
  id: string;
  label: string;
  url: string;
  icon: ReactNode;
}

// Brand marks drawn in the same 24px stroke style as the lucide icons used elsewhere.
const icons = {
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  instagram: <><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><path d="M17.5 6.5h.01" /></>,
  linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></>,
};

/**
 * ICON Sports Melbourne social profiles, from the current store's footer.
 * LinkedIn: add the company page URL here to show its icon.
 */
const LINKEDIN_URL = '';

export const socialLinks: SocialLink[] = [
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/iconsportsmelb', icon: icons.facebook },
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/iconsportsmelbourne/', icon: icons.instagram },
  { id: 'linkedin', label: 'LinkedIn', url: LINKEDIN_URL, icon: icons.linkedin },
].filter(link => link.url);

export function SocialLinks({ className = '' }: { className?: string }) {
  return <ul className={`social-links ${className}`} aria-label="ICON Sports Melbourne on social media">
    {socialLinks.map(link => <li key={link.id}>
      <a href={link.url} target="_blank" rel="noreferrer" aria-label={`${link.label} (opens in a new tab)`}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{link.icon}</svg>
      </a>
    </li>)}
  </ul>;
}
