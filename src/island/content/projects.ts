import * as links from "../../content/links";
import { manorsStore, moreWorkers, tabrowInbox, type Picture } from "../../content/pictures";
import { manorsStore as manors, picturedStores, type Store } from "../../content/storefront";
import {
  CONTRIBUTION,
  OWN_OPEN_SOURCE,
  OWN_PRODUCT,
  SWAP_JOB,
  TRUSSTOR_JOB,
  type Role,
} from "../../content/roles";
import * as tools from "./tools";
import type { Tool } from "./tools";

// The words of the island. The first building is project 1, as in the scene.

export interface Step {
  title: string;
  text: string;
}

export interface HardPart {
  title: string;
  problem: string;
  answer: string;
}

export interface UsedTool {
  tool: Tool;
  usedFor: string;
}

export interface Screenshot {
  picture: Picture;
  alt: string;
  caption: string;
  /** Where to see it live. */
  url: string;
  /** Where the part that matters is, from left to right. A phone shows only that part. */
  focus?: string;
  alsoAt?: readonly Store[];
}

export interface Project {
  name: string;
  role: Role;
  summary: string;
  body: string;
  link?: { label: string; href: string };
  demoText: string;
  screen: { background: string; color: string };
  builtText: string;
  /** The real product, where there is a picture that may be shown. */
  screenshot?: Screenshot;
  tools: UsedTool[];
  steps: { title: string; isInOrder: boolean; items: Step[] };
  hardText: string;
  hardParts: HardPart[];
}

export const PROJECTS: readonly Project[] = [
  {
    name: "Swap Commerce",
    role: SWAP_JOB,
    summary: "Team lead for its AI shopping assistant",
    body: "Swap makes software for online brands, and raised $100 million in January 2026. I led a squad of 6+ engineers on its Agentic Storefront, live in 52 brands’ stores.",
    link: { label: "Visit Swap", href: links.SWAP },
    demoText: "I led the squad on Agentic Storefront, Swap’s AI shopping assistant. Shoppers say what they need, and it puts an outfit together.",
    screen: { background: "#FFF7F6", color: "#3B0A19" },
    builtText: "It also talks out loud and lets shoppers try clothes on virtually.",
    screenshot: {
      picture: manorsStore,
      alt: "The Manors store: products on the left, the shopping assistant on the right",
      caption: "Live at Manors, a golf brand, with the assistant on the right.",
      url: manors.url,
      focus: "right",
      alsoAt: picturedStores,
    },
    tools: [
      { tool: tools.react, usedFor: "The chat and shop screens" },
      { tool: tools.typescript, usedFor: "All the code" },
      { tool: tools.node, usedFor: "The server" },
      { tool: tools.graphql, usedFor: "The API" },
      { tool: tools.googleCloud, usedFor: "Where it runs" },
    ],
    steps: {
      title: "When a shopper asks for something",
      isInOrder: true,
      items: [
        { title: "They type or talk", text: "In their own words, inside the brand’s own store." },
        { title: "The model works it out", text: "What it’s for, the style, and what they said before." },
        { title: "It finds real products", text: "From that store’s catalogue, put together as an outfit." },
        { title: "They try it on", text: "On their own avatar, before they add it to the cart." },
      ],
    },
    hardText: "One product runs in dozens of live stores. If it’s slow or broken, every brand sees it.",
    hardParts: [
      {
        title: "From 2 stores to 52 in a year",
        problem: "Every brand has its own products, its own style and its own shoppers.",
        answer: "My squad and I took retailers live on one shared platform, one launch after the other.",
      },
      {
        title: "Pages that load slowly",
        problem: "A shopper who waits for a page often doesn’t wait for the assistant.",
        answer: "I moved the landing pages to server-side rendering, so the page arrives ready to read.",
      },
      {
        title: "Many engineers, one widget",
        problem: "A small change in one place can break how it looks in another.",
        answer: "I built tests that compare screenshots before a merge, and a live preview link for each pull request.",
      },
    ],
  },
  {
    name: "Tabrow",
    role: OWN_PRODUCT,
    summary: "A Mac app for coding agents, iPhone coming soon",
    body: "One inbox for Claude Code, Codex, OpenCode and Antigravity. When an agent gets stuck, it comes to you.",
    link: { label: "Open tabrow.dev", href: links.TABROW },
    demoText: "Your coding agents all report to one inbox. This one wants to run a command, and your answer is one click.",
    screen: { background: "#141D57", color: "#FFFFFF" },
    builtText: "A Mac app, an iPhone app on the way, and a small relay between them.",
    screenshot: {
      picture: tabrowInbox,
      alt: "Tabrow’s inbox: a list of agents, and one that asks to run a command",
      caption: "The real app, with example agents.",
      url: links.TABROW,
      focus: "55%",
    },
    tools: [
      { tool: tools.electron, usedFor: "The Mac app" },
      { tool: tools.react, usedFor: "Every screen" },
      { tool: tools.typescript, usedFor: "All the code" },
      { tool: tools.expo, usedFor: "The iPhone app, coming soon" },
      { tool: tools.threejs, usedFor: "3D graphics" },
      { tool: tools.cloudflare, usedFor: "Server and database" },
    ],
    steps: {
      title: "When an agent gets stuck",
      isInOrder: true,
      items: [
        { title: "The agent asks", text: "It runs in a terminal, on the plan you already pay for." },
        { title: "A hook reports it", text: "Claude Code tells Tabrow each time its state changes." },
        { title: "It lands in your Inbox", text: "One list of everything that’s waiting for you." },
        { title: "You answer", text: "On the Mac, or on your phone through an encrypted relay." },
      ],
    },
    hardText: "A stuck agent is wasted time, and nobody is watching the terminal.",
    hardParts: [
      {
        title: "Four agents, four ways of asking",
        problem: "Claude Code, Codex, OpenCode and Antigravity share no common format.",
        answer: "Every request becomes the same kind of question in one Inbox, so a yes is always one click.",
      },
      {
        title: "Agents started somewhere else",
        problem: "People open agents in any terminal, not just in Tabrow.",
        answer: "For Claude Code I add hooks to its settings file. Those sessions then join the list by themselves.",
      },
      {
        title: "Saying yes from a phone",
        problem: "That yes runs a command on your Mac, so nobody in between should be able to read it.",
        answer: "The link is end-to-end encrypted with the Noise protocol. The relay passes on messages it can’t open.",
      },
    ],
  },
  {
    name: "learnctl",
    role: OWN_OPEN_SOURCE,
    summary: "Five-minute lessons for developers",
    body: "60 lessons online, each read aloud, with animations of real systems. A new version in React, with 125, is on the way.",
    link: { label: "Open learnctl", href: links.LEARNCTL },
    demoText:
      "Lessons show systems at work. This one is about queues: upload some videos and see who gets stuck waiting.",
    screen: { background: "#E1EEF6", color: "#0B1B45" },
    builtText: "This is the new version. The one online now is plain JavaScript, with the same voices and database.",
    screenshot: {
      picture: moreWorkers,
      alt: "A lesson: videos wait in a queue, and three workers take them",
      caption: "A lesson in the new version, on queues.",
      url: links.LEARNCTL,
    },
    tools: [
      { tool: tools.react, usedFor: "Lessons and animations" },
      { tool: tools.typescript, usedFor: "All the code" },
      { tool: tools.vite, usedFor: "Builds the site" },
      { tool: tools.postgres, usedFor: "Keeps your progress, on Neon" },
      { tool: tools.vercel, usedFor: "Hosts it" },
    ],
    steps: {
      title: "How one level works",
      isInOrder: true,
      items: [
        { title: "Five short lessons", text: "System design, cybersecurity or how LLMs work." },
        { title: "The system moves", text: "An animation shows what the words describe." },
        { title: "It reads itself out", text: "You pick the voice and the speed." },
        { title: "Then a quiz", text: "What you miss is saved, and comes back in review." },
      ],
    },
    hardText: "You can read about a system for an hour and still not see it.",
    hardParts: [
      {
        title: "Queues are hard to picture",
        problem: "A diagram shows the boxes, but not what happens when they fill up.",
        answer: "So the lesson shows a small queue at work: jobs come in, workers take them, and the rest wait.",
      },
      {
        title: "Every lesson, read aloud",
        problem: "Making the audio on demand would mean a wait and a bill for every listen.",
        answer: "I record it ahead of time with Kokoro, a free voice model, and just play the file.",
      },
      {
        title: "Knowing it next week",
        problem: "People finish a lesson and forget it.",
        answer: "Missed questions are saved and come back in review, on any device you sign in to.",
      },
    ],
  },
  {
    name: "Seven skills",
    role: OWN_OPEN_SOURCE,
    summary: "Open-source tools for Claude Code",
    body: "One roof each. They carry a ticket all the way to a merged pull request.",
    link: { label: "Get the code", href: links.SKILLS },
    demoText: "You hand Claude Code a ticket and the skills carry it to a merged pull request. Run one and watch.",
    screen: { background: "#24180F", color: "#F9EAD6" },
    builtText: "Each skill is a set of instructions that Claude Code follows. They work alone or one after the other.",
    tools: [
      { tool: tools.claudeCode, usedFor: "Runs the skills" },
      { tool: tools.github, usedFor: "Pull requests and checks" },
      { tool: tools.linear, usedFor: "Where tickets come from" },
    ],
    steps: {
      title: "What /implement does with a ticket",
      isInOrder: true,
      items: [
        { title: "Writes the code", text: "On its own branch, with tests, and only what the ticket asks." },
        { title: "Runs it for real", text: "It opens the app and keeps screenshots or logs as proof." },
        { title: "Gets two reviews", text: "A loop until nothing blocks, then a fresh pair of eyes." },
        { title: "Opens a draft", text: "With a risk score, and a list of what it couldn’t check." },
      ],
    },
    hardText: "An AI agent will happily tell you it’s done.",
    hardParts: [
      {
        title: "“It works.” Does it?",
        problem: "Agents report success after reading their own code, without running it.",
        answer: "/implement can’t claim a thing works without proof: a screenshot, a log or a real response.",
      },
      {
        title: "Marking its own homework",
        problem: "An agent that wrote the code tends to approve the code.",
        answer: "The last reviewer starts fresh. It sees the ticket and the diff, and none of the reasoning.",
      },
      {
        title: "Too big to review",
        problem: "Agents write a lot, and nobody reads a huge pull request well.",
        answer: "A risk score splits big changes into a stack of small ones, and a person still decides the merge.",
      },
    ],
  },
  {
    name: "Trusstor",
    role: TRUSSTOR_JOB,
    summary: "Full-stack developer, led the app’s redesign",
    body: "A construction tech company in Tel Aviv. Its sensors show builders who and what is where on site. I led the redesign of the whole app and made it work on phones.",
    link: { label: "Trusstor on LinkedIn", href: links.TRUSSTOR_LINKEDIN },
    demoText: "I was a full-stack developer at this construction tech company. Its sensors show what’s happening on site. This site is made up.",
    screen: { background: "#E3EDE9", color: "#12312A" },
    builtText: "I led the redesign, created the design system and added full phone support.",
    tools: [
      { tool: tools.react, usedFor: "Every screen" },
      { tool: tools.typescript, usedFor: "The front end’s code" },
      { tool: tools.node, usedFor: "Services behind it" },
      { tool: tools.docker, usedFor: "Packages those services" },
      { tool: tools.jest, usedFor: "Tests" },
    ],
    steps: {
      title: "From the site to the screen",
      isInOrder: true,
      items: [
        { title: "Sensors on site", text: "On crews and machines, sending where they are." },
        { title: "Services take it in", text: "Node.js in Docker, on AWS. I worked on these too." },
        { title: "The app shows it", text: "React, built from the design system I made." },
        { title: "Someone acts", text: "An alert says where to look first." },
      ],
    },
    hardText: "The people who need it are standing on a building site, not sitting at a desk.",
    hardParts: [
      {
        title: "Built for a big screen",
        problem: "The platform didn’t work properly on a phone, and a phone is what people carry on site.",
        answer: "I added full phone support across the platform.",
      },
      {
        title: "Redesigning a live product",
        problem: "Every screen had to change while builders kept using it.",
        answer: "I led the redesign of the whole app and created its design system, so every screen came from the same parts.",
      },
      {
        title: "Data from other products",
        problem: "A builder’s information is spread over several tools.",
        answer: "I led the integrations that bring other companies’ products into the platform.",
      },
    ],
  },
  {
    name: "The Odin Project",
    role: CONTRIBUTION,
    summary: "A free course that taught me to code",
    body: "I stayed to help improve it, and 50 of my pull requests were merged. The ship carries a shield for each.",
    demoText:
      "I learned to code with this free course, then helped improve it. Every square is a pull request that got merged.",
    screen: { background: "#2A1F08", color: "#FFF3D1" },
    builtText: "It’s open source. I worked on its lessons, its website and its Discord bot.",
    tools: [
      { tool: tools.react, usedFor: "Lessons and components" },
      { tool: tools.javascript, usedFor: "New Discord bot features" },
      { tool: tools.html, usedFor: "Text that describes images" },
      { tool: tools.css, usedFor: "Safari and iPhone layouts" },
    ],
    steps: {
      title: "Where the 50 went",
      isInOrder: false,
      items: [
        { title: "26 to lessons", text: "JavaScript, React, Node.js and Rails." },
        { title: "21 to the website", text: "Phone layouts, Safari and component tests." },
        { title: "3 to the Discord bot", text: "Richer messages, and code you can read on a phone." },
      ],
    },
    hardText: "Its readers are beginners, on every kind of device. If something breaks, they blame themselves.",
    hardParts: [
      {
        title: "Broken in Safari",
        problem: "The navbar and layout went wrong on iPhones, and content ran off small screens.",
        answer: "I fixed them for Safari and iOS, and added component tests.",
      },
      {
        title: "Code in a chat window",
        problem: "Learners ask for help in Discord, where long code is hard to read on a phone.",
        answer: "I gave the bot phone-friendly code formatting and richer messages.",
      },
      {
        title: "Lessons that age",
        problem: "JavaScript moves on, and a beginner can’t tell which part is out of date.",
        answer: "I updated lessons on authentication, API security and React hooks.",
      },
    ],
  },
];

export const START_NAME = "Start";
export const CONTACT_NAME = "Contact";
export const PLACE_NAMES: readonly string[] = [START_NAME, ...PROJECTS.map(({ name }) => name), CONTACT_NAME];
export const CONTACT_STOP = PLACE_NAMES.length - 1;

export const CONTACT_SUMMARY = "I’m looking for my next senior full-stack role";
export const CONTACT_TEXT =
  "React, TypeScript, Node.js and LLM integrations, from the first idea to production. Tell me what your team is working on.";

/** In the order of HIDDEN in scene/layout.ts. */
export const HIDDEN_THINGS: readonly Step[] = [
  { title: "You made a friend", text: "The cat follows you now." },
  { title: "404, path not found", text: "You left the path. Good." },
  { title: "You found a bug", text: "It’s the friendly kind." },
  { title: "Shh, this one is asleep", text: "Even agents need a break." },
  { title: "The rubber duck", text: "It has solved more bugs than I have." },
  { title: "Treasure", text: "It was behind the house all along." },
];
