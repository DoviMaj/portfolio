// The agents, outfits, tickets and sensors here are examples, not real data.

export interface Agent {
  name: string;
  task: string;
  colors: { clothes: string; skin: string; hair: string };
  question?: AgentQuestion;
}

export interface AgentQuestion {
  title: string;
  text: string;
  command?: string;
  answers: { label: string; result: string }[];
}

export const AGENTS: readonly Agent[] = [
  {
    name: "Nova",
    task: "Speed up the API build",
    colors: { clothes: "#6C4FD0", skin: "#F2BE94", hair: "#6B2F14" },
    question: {
      title: "Nova wants to run a command",
      text: "List the settings screen files",
      command: "$ ls app/settings",
      answers: [
        { label: "Allow", result: "You allowed it, so Nova carried on." },
        { label: "Deny", result: "You said no, so Nova is trying another way." },
      ],
    },
  },
  {
    name: "Quill",
    task: "Pick a chart library",
    colors: { clothes: "#2F6FEB", skin: "#F6CFAE", hair: "#C93F15" },
    question: {
      title: "Quill has a question",
      text: "Which chart library should I use for billing?",
      answers: [
        { label: "Recharts", result: "You picked Recharts. Quill is adding it now." },
        { label: "visx", result: "You picked visx. Quill is adding it now." },
      ],
    },
  },
  {
    name: "Maple",
    task: "Orders migration",
    colors: { clothes: "#1FA588", skin: "#8A5636", hair: "#14100E" },
  },
  {
    name: "Cedar",
    task: "Billing page tests",
    colors: { clothes: "#C0476A", skin: "#C98B5E", hair: "#2A1A10" },
  },
  {
    name: "Iris",
    task: "Terraform cost review",
    colors: { clothes: "#E08A1E", skin: "#6E4128", hair: "#120C09" },
  },
];

export interface Garment {
  drawing: { outline: string; seams: string };
  choices: [Colorway, Colorway];
}

export interface Colorway {
  name: string;
  light: string;
  dark: string;
}

export interface Outfit {
  request: string;
  answer: string;
  garments: Garment[];
}

const DRAWINGS = {
  dress: {
    outline: "M38 8L46 8Q50 18 54 8L62 8Q60 26 62 36Q68 44 72 64Q80 92 86 112Q50 122 14 112Q20 92 28 64Q32 44 38 36Q40 26 38 8Z",
    seams: "M38 37Q50 41 62 37 M44 42Q38 78 30 113 M50 42V117 M56 42Q62 78 70 113",
  },
  hat: {
    outline: "M30 62C30 30 70 30 70 62C88 64 98 72 96 78C84 92 16 92 4 78C2 72 12 64 30 62Z",
    seams: "M30 62C42 71 58 71 70 62 M10 77C30 87 70 87 90 77",
  },
  bag: {
    outline: "M16 50Q50 44 84 50L78 104Q50 112 22 104Z",
    seams: "M32 48C32 14 68 14 68 48 M20 66Q50 72 80 66 M21 84Q50 91 79 84",
  },
  coat: {
    outline: "M36 10L50 18L64 10L84 26L92 78L78 80L74 48L76 114H24L26 48L22 80L8 78L16 26Z",
    seams: "M50 20V112 M58 58H68 M32 58H42 M36 12L50 34L64 12",
  },
  boot: {
    outline: "M32 12H62V70C72 80 92 82 92 98V106H32Z",
    seams: "M32 97H92 M62 34L54 38 M62 46L54 50 M62 58L54 62",
  },
  scarf: {
    outline: "M28 14C40 6 60 6 72 14L68 34C66 40 62 42 58 42L64 112H42L40 42C34 40 32 36 30 32Z",
    seams: "M42 98H63 M42 88H62 M32 24C44 32 58 32 70 22",
  },
  shirt: {
    outline: "M34 16L50 24L66 16L92 32L84 54L72 48V108H28V48L16 54L8 32Z",
    seams: "M50 26V106 M36 18L50 32L64 18",
  },
  trousers: {
    outline: "M30 10H70L78 112H56L50 44L44 112H22Z",
    seams: "M30 20H70 M38 22L34 110 M62 22L66 110",
  },
  shoe: {
    outline: "M8 52C20 60 32 50 40 46C56 66 76 66 92 76V92H8Z",
    seams: "M8 84H92 M44 54L38 62 M54 60L48 68",
  },
};

export const OUTFITS: readonly [Outfit, ...Outfit[]] = [
  {
    request: "A beach wedding in June",
    answer: "Light enough for the heat, dressed up enough for the photos.",
    garments: [
      {
        drawing: DRAWINGS.dress,
        choices: [
          { name: "Tiered dress", light: "#FFCF83", dark: "#E0902A" },
          { name: "Sea-green dress", light: "#A7E3D0", dark: "#3E9C86" },
        ],
      },
      {
        drawing: DRAWINGS.hat,
        choices: [
          { name: "Sun hat", light: "#EBC288", dark: "#B87838" },
          { name: "White sun hat", light: "#FFFFFF", dark: "#CFC6B8" },
        ],
      },
      {
        drawing: DRAWINGS.bag,
        choices: [
          { name: "Woven bag", light: "#CF8E5F", dark: "#8F4F2C" },
          { name: "Coral bag", light: "#FFA48C", dark: "#D9553A" },
        ],
      },
    ],
  },
  {
    request: "Rain, all week",
    answer: "A coat you can live in, and boots that don’t mind puddles.",
    garments: [
      {
        drawing: DRAWINGS.coat,
        choices: [
          { name: "Long raincoat", light: "#5FA0C7", dark: "#255C80" },
          { name: "Yellow raincoat", light: "#FFDC73", dark: "#DE9A0B" },
        ],
      },
      {
        drawing: DRAWINGS.boot,
        choices: [
          { name: "Rubber boots", light: "#5F9A78", dark: "#2A553E" },
          { name: "Red boots", light: "#F07B66", dark: "#A8301C" },
        ],
      },
      {
        drawing: DRAWINGS.scarf,
        choices: [
          { name: "Wool scarf", light: "#EE7A64", dark: "#B23A26" },
          { name: "Grey scarf", light: "#C9CDD6", dark: "#7C8494" },
        ],
      },
    ],
  },
  {
    request: "First day at a new job",
    answer: "Sharp, but you’ll still look like yourself.",
    garments: [
      {
        drawing: DRAWINGS.shirt,
        choices: [
          { name: "Oxford shirt", light: "#A9C5F2", dark: "#5E86C9" },
          { name: "White shirt", light: "#FFFFFF", dark: "#CBD2DE" },
        ],
      },
      {
        drawing: DRAWINGS.trousers,
        choices: [
          { name: "Pleated trousers", light: "#7B6E8C", dark: "#40364C" },
          { name: "Olive trousers", light: "#A3A772", dark: "#646A38" },
        ],
      },
      {
        drawing: DRAWINGS.shoe,
        choices: [
          { name: "Leather loafers", light: "#B0653F", dark: "#6D3119" },
          { name: "Black loafers", light: "#5C5966", dark: "#211F28" },
        ],
      },
    ],
  },
];

export const SKILLS = [
  { name: "/implement", does: "Takes a ticket from scope to a verified draft pull request", color: "#FF8A5C" },
  { name: "/ui-design", does: "Designs UI that fits its subject, with three directions first", color: "#FFC44D" },
  { name: "/review-loop", does: "Reviews the branch, fixes what it finds, and repeats", color: "#8FB4FF" },
  { name: "/prove-it", does: "Checks every claim in the pull request against evidence", color: "#F58AA5" },
  { name: "/babysit", does: "Fixes checks and comments, then merges it", color: "#5FD3B3" },
  { name: "/xray", does: "Reviews a whole codebase, with what to fix first", color: "#FFA65C" },
  { name: "/perf-profile", does: "Proves what makes an app slow", color: "#C3A5FF" },
];
/** The skills a ticket goes through, one after the other. */
export const TICKET_ROUTE = ["/ui-design", "/implement", "/review-loop", "/prove-it", "/babysit"];

export interface Sensor {
  name: string;
  value: string;
  note: string;
  /** Where it is on the plan, in percent. */
  x: number;
  y: number;
  needsLook: boolean;
  /** Its activity through the day: how far below the top of the chart the line is, from 0 to 80. */
  activity: (step: number) => number;
}

export const FIRST_SENSOR: Sensor = {
  name: "Digging zone",
  value: "1 person too close",
  note: "Someone walked in while the excavator was running. The foreman gets an alert.",
  x: 74,
  y: 28,
  needsLook: true,
  activity: (step) => (step > 34 && step < 42 ? 14 : 66 + 2 * Math.sin(step)),
};

export const SENSORS: readonly Sensor[] = [
  {
    name: "Drywall crew",
    value: "6 people",
    note: "On the north side since 8:10, right where the plan has them.",
    x: 27,
    y: 26,
    needsLook: false,
    activity: (step) => (step < 8 ? 74 : 30 + 5 * Math.sin(step / 3)),
  },
  FIRST_SENSOR,
  {
    name: "Electricians",
    value: "4 people",
    note: "Moved here after lunch, one floor ahead of plan.",
    x: 24,
    y: 72,
    needsLook: false,
    activity: (step) => (step < 26 ? 70 : 38 + 4 * Math.sin(step / 2)),
  },
  {
    name: "Tower crane",
    value: "Idle for 2 hours",
    note: "Free if another crew needs a lift.",
    x: 50,
    y: 62,
    needsLook: false,
    activity: (step) => (step < 32 ? 24 + 8 * Math.sin(step / 2) : 72),
  },
  {
    name: "Concrete pump",
    value: "Running",
    note: "Started at 9:30 and halfway through the pour.",
    x: 80,
    y: 78,
    needsLook: false,
    activity: (step) => (step < 12 ? 72 : 26 + 3 * Math.sin(step)),
  },
];

/** Counted on GitHub: these are real. */
export const PULL_REQUEST_GROUPS = [
  { label: "26 to lessons", count: 26, color: "#FFC233", note: "Lessons: what students read and practise with." },
  { label: "21 to the website", count: 21, color: "#7DB0FF", note: "The website: the app that runs the course." },
  { label: "3 to the Discord bot", count: 3, color: "#FF7A4D", note: "The Discord bot: helps out where students talk." },
];
