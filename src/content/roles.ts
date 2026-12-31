/** Whose project it is. A visitor must see at once what is Dovid's own and what he did for an employer. */
export interface Role {
  kind: "own" | "job" | "contribution";
  label: string;
}

export const OWN_PRODUCT: Role = { kind: "own", label: "My own product" };
export const OWN_OPEN_SOURCE: Role = { kind: "own", label: "My own, open source" };
export const SWAP_JOB: Role = { kind: "job", label: "My job at Swap Commerce" };
export const TRUSSTOR_JOB: Role = { kind: "job", label: "My job at Trusstor" };
export const CONTRIBUTION: Role = { kind: "contribution", label: "Open source I contributed to" };
