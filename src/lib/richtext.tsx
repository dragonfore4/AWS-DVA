import React from "react";

/**
 * Renders a string with **bold** markers and `inline code` into React nodes.
 * Keeps everything else as plain text. Used across content blocks.
 */
export function rich(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // split on **bold** or `code`, keeping delimiters
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(regex);
  parts.forEach((part, i) => {
    if (!part) return;
    if (part.startsWith("**") && part.endsWith("**")) {
      nodes.push(<strong key={i}>{part.slice(2, -2)}</strong>);
    } else if (part.startsWith("`") && part.endsWith("`")) {
      nodes.push(<code key={i}>{part.slice(1, -1)}</code>);
    } else {
      nodes.push(<React.Fragment key={i}>{part}</React.Fragment>);
    }
  });
  return nodes;
}
