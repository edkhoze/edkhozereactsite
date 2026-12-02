import type { SVGProps } from "react";

/**
 * LinkedIn icon. lucide-react 1.0 removed all brand icons, so this is the same drawing the
 * site used from lucide-react 0.x ("linkedin", ISC licence), with lucide's default styling,
 * so it sits alongside the other lucide icons unchanged.
 */
const LinkedinIcon = ({ className, ...props }: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={["lucide lucide-linkedin", className].filter(Boolean).join(" ")}
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default LinkedinIcon;
