import "react";

declare module "react" {
  // Lets a component hand a value to its styles, as in style={{ "--index": index }}.
  interface CSSProperties {
    [customProperty: `--${string}`]: string | number | undefined;
  }
}
