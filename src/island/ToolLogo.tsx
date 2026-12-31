import type { Tool } from "./content/tools";

export default function ToolLogo({ tool, size }: { tool: Tool; size: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 26 26">
      <rect width="26" height="26" rx="6.5" fill={tool.background} />
      <path transform="translate(5 5) scale(.6667)" d={tool.path} fill={tool.color} />
    </svg>
  );
}
