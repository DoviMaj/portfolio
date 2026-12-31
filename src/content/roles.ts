/** Whose project it is. A visitor must see at once what is Dovid's own and what he did for an employer. */
export interface Role {
  kind: "own" | "job" | "contribution";
  label: string;
}

export const OWN_PRODUCT: Role = { kind: "own", label: "Product" };
export const OWN_OPEN_SOURCE: Role = { kind: "own", label: "Open source" };
// For a job, the label is the years. The company’s name and the job title stand next to it.
export const SWAP_JOB: Role = { kind: "job", label: "2024–2026" };
export const TRUSSTOR_JOB: Role = { kind: "job", label: "2021–2024" };
export const CONTRIBUTION: Role = { kind: "contribution", label: "Contributor" };
