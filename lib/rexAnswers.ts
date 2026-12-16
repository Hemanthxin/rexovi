/**
 * Rex's brain: answers questions about Rexovi from a small curated knowledge
 * base, and anything else (technology, general topics) like a search engine —
 * via Wikipedia's public API, with a one-click Google fallback.
 */

export interface Link { label: string; href: string }
export interface Answer { text: string; links?: Link[]; source?: "rexovi" | "web" | "none" }

interface Entry { keys: string[]; text: string; links?: Link[] }

const CONTACT: Link = { label: "Start a project", href: "/contact" };

const KB: Entry[] = [
  {
    keys: ["founder", "founders", "co-founder", "cofounder", "co founder", "who founded", "founded by", "who is the founder", "who are the founders", "founder of rexovi", "who started", "who created rexovi", "who made rexovi", "who owns", "owner", "ceo", "who runs", "who is behind", "leadership", "management"],
    text: "Rexovi Technologies was founded by Subramani Reddy V and Hemanth B.",
    links: [{ label: "About Rexovi", href: "/about" }, CONTACT],
  },
  {
    keys: ["rexovi", "company", "who are you", "who is rexovi", "about rexovi", "what is rexovi", "what do you do", "what does rexovi do", "tell me about"],
    text: "Rexovi Technologies is a digital technology company building websites, web and mobile applications, UI/UX and custom digital products. We run two tracks at once: our own products (the first is Saafera) and platforms for other businesses.",
    links: [{ label: "About Rexovi", href: "/about" }],
  },
  {
    keys: ["opc", "private limited", "registered", "registration", "legal", "incorporated", "founded", "established", "since when", "when started", "year"],
    text: "Rexovi Technologies is a One Person Company (OPC) Private Limited, registered in 2026.",
    links: [{ label: "About Rexovi", href: "/about" }],
  },
  {
    keys: ["services", "offer", "provide", "what can you build", "capabilities", "do you build", "can you build"],
    text: "We build five things: Websites, Web Applications, Mobile Applications (Android, iOS and cross-platform), UI/UX Design, and Custom Digital Products. Everything is designed around real business goals, then built carefully from first sketch to launch.",
    links: [{ label: "See services", href: "/#services" }],
  },
  {
    keys: ["website", "websites", "landing page", "marketing site", "cms"],
    text: "Our websites are modern, fast and conversion-focused: marketing sites, landing systems and CMS integration, designed around real business goals.",
    links: [CONTACT],
  },
  {
    keys: ["web app", "web application", "dashboard", "portal", "internal tool", "saas"],
    text: "Web applications: dashboards, portals and internal tools with thoughtful user experiences and a scalable, modern architecture.",
    links: [CONTACT],
  },
  {
    keys: ["mobile app", "android", "ios", "iphone", "cross platform", "cross-platform", "flutter", "react native"],
    text: "We build mobile apps for Android and iOS, including cross-platform, with beautiful and practical experiences. Saafera is our own mobile product.",
    links: [CONTACT],
  },
  {
    keys: ["ui", "ux", "ui/ux", "design", "designer", "figma", "interface", "user experience"],
    text: "UI/UX is part of everything we build: research, flows, interface design and design systems, so what ships is both beautiful and easy to use.",
    links: [CONTACT],
  },
  {
    keys: ["saafera", "travel", "trip", "itinerary", "product", "your product", "first product"],
    text: "Saafera is Rexovi's first digital product: smart travel planning for India. It helps people discover places, build budget-friendly routes, compare stays, and find festivals and hidden gems. It lives at saafera.com.",
    links: [{ label: "Saafera", href: "/saafera" }, { label: "saafera.com", href: "https://saafera.com" }],
  },
  {
    keys: ["template", "templates", "theme", "ready made", "readymade", "pre built", "prebuilt"],
    text: "Rexovi Templates is a library of 10 production-ready website designs across 9 categories (business, SaaS, finance, healthcare, e-commerce, travel, education, agency and portfolio). You can preview each one and use it as a starting point, or as the base for something we build with you.",
    links: [{ label: "Browse templates", href: "/templates" }],
  },
  {
    keys: ["work", "portfolio", "projects", "case study", "case studies", "clients", "previous"],
    text: "You can see what we've built, our own product alongside client platforms, on the Work page.",
    links: [{ label: "Our work", href: "/work" }],
  },
  {
    keys: ["contact", "email", "mail", "reach", "get in touch", "hire", "start a project", "talk to", "phone", "call", "whatsapp"],
    text: "The best way to reach us is the project form, or email hello@rexovi.com. An idea in one paragraph is enough to start.",
    links: [CONTACT, { label: "Email us", href: "mailto:hello@rexovi.com" }],
  },
  {
    keys: ["price", "pricing", "cost", "quote", "budget", "how much", "rates", "charge", "fees"],
    text: "Pricing depends on scope, so we quote per project. Tell us roughly what you have in mind through the project form and we'll come back with a clear estimate.",
    links: [CONTACT],
  },
  {
    keys: ["process", "how do you work", "how does it work", "workflow", "steps", "timeline", "how long", "deliver"],
    text: "Our process runs Idea → Design → Build → Launch → Grow. We start from the goal, design the experience, build it carefully, ship it, and keep improving it after launch. Timelines depend on scope; the project form is the quickest way to get one.",
    links: [{ label: "See the process", href: "/about" }, CONTACT],
  },
  {
    keys: ["tech stack", "technology you use", "technologies you use", "what do you use", "which technology", "your stack", "built with"],
    text: "We build on modern, proven tooling: React and Next.js for web, cross-platform frameworks for mobile, and clean design systems underneath, chosen per project rather than by habit.",
    links: [CONTACT],
  },
  {
    keys: ["ai", "artificial intelligence", "machine learning", "chatbot", "automation", "robot", "robotics"],
    text: "We build AI-powered products and interfaces as part of custom digital product work. And yes, I'm Rex, Rexovi's resident robot, rendered live in your browser.",
    links: [CONTACT],
  },
  {
    keys: ["rex", "robot name", "your name", "who are you rex", "are you real", "are you ai", "are you a bot"],
    text: "I'm Rex, Rexovi's resident robot, built in code and rendered live in your browser. I answer questions about Rexovi from what I know, and look up everything else on the web.",
  },
  {
    keys: ["hello", "hi", "hey", "namaste", "good morning", "good evening", "sup"],
    text: "Hi! I'm Rex. Ask me about Rexovi's services, Saafera, templates or how to start a project. Or ask me about any technology and I'll look it up.",
  },
  {
    keys: ["thanks", "thank you", "thx", "great", "awesome", "cool"],
    text: "Anytime! Want to start a project? The form takes about a minute.",
    links: [CONTACT],
  },
];

/* Plain definitions for common technologies, so "what is X?" is answered
   correctly even when the web lookup is unavailable. */
const TECH: { names: string[]; text: string; link: Link }[] = [
  { names: ["next.js", "nextjs", "next js"], text: "Next.js is a React framework by Vercel for building fast full-stack web applications. It adds file-based routing, server-side rendering, static generation, API routes and built-in image and font optimisation on top of React. It's what rexovi.com is built with.", link: { label: "nextjs.org", href: "https://nextjs.org" } },
  { names: ["react", "reactjs", "react.js"], text: "React is a JavaScript library from Meta for building user interfaces out of reusable components. You describe what the UI should look like for a given state, and React updates the page efficiently when that state changes.", link: { label: "react.dev", href: "https://react.dev" } },
  { names: ["typescript"], text: "TypeScript is JavaScript with static types, developed by Microsoft. It catches many mistakes while you write code, improves editor autocomplete, and compiles down to plain JavaScript.", link: { label: "typescriptlang.org", href: "https://www.typescriptlang.org" } },
  { names: ["javascript", "js"], text: "JavaScript is the programming language of the web. It runs in every browser to make pages interactive, and with Node.js it also runs on servers.", link: { label: "MDN JavaScript guide", href: "https://developer.mozilla.org/docs/Web/JavaScript" } },
  { names: ["node.js", "nodejs", "node js", "node"], text: "Node.js is a JavaScript runtime built on Chrome's V8 engine that lets you run JavaScript outside the browser, mostly for servers, APIs and build tools.", link: { label: "nodejs.org", href: "https://nodejs.org" } },
  { names: ["flutter"], text: "Flutter is Google's UI toolkit for building natively compiled mobile, web and desktop apps from a single Dart codebase.", link: { label: "flutter.dev", href: "https://flutter.dev" } },
  { names: ["react native"], text: "React Native lets you build real Android and iOS apps using React and JavaScript, rendering native components instead of a web view.", link: { label: "reactnative.dev", href: "https://reactnative.dev" } },
  { names: ["tailwind", "tailwind css", "tailwindcss"], text: "Tailwind CSS is a utility-first CSS framework: you style elements by composing small classes directly in your markup instead of writing separate stylesheets.", link: { label: "tailwindcss.com", href: "https://tailwindcss.com" } },
  { names: ["figma"], text: "Figma is a collaborative, browser-based design tool used for UI/UX design, prototyping and design systems.", link: { label: "figma.com", href: "https://www.figma.com" } },
  { names: ["api"], text: "An API (application programming interface) is a defined way for one piece of software to talk to another, for example your app asking a server for data and getting a structured reply.", link: { label: "Search Google", href: "https://www.google.com/search?q=what+is+an+API" } },
  { names: ["ui/ux", "ux", "ui"], text: "UI (user interface) is how a product looks, and UX (user experience) is how it feels to use. Good UI/UX makes a product clear, quick and pleasant.", link: { label: "Rexovi UI/UX services", href: "/#services" } },
  { names: ["seo"], text: "SEO (search engine optimisation) is the practice of improving a website so it ranks higher in search results: fast pages, clear content, good structure and relevant links.", link: { label: "Search Google", href: "https://www.google.com/search?q=what+is+SEO" } },
];

function techLookup(q: string): Answer | null {
  const lower = " " + q.toLowerCase().replace(/[^a-z0-9/.+# ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  if (/\b(rexovi|you use|your stack|do you|can you|saafera)\b/.test(lower)) return null;
  if (!/\b(what|whats|explain|define|meaning|about|is)\b/.test(lower)) return null;
  let best: (typeof TECH)[number] | null = null, len = 0;
  for (const t of TECH) for (const n of t.names) if (lower.includes(" " + n + " ") && n.length > len) { best = t; len = n.length; }
  if (!best) return null;
  return { text: best.text, links: [best.link, { label: "Ask the Rexovi team", href: "/contact" }], source: "web" };
}

const STOP = new Set(["the", "a", "an", "is", "are", "was", "of", "to", "in", "on", "for", "and", "or", "do", "does", "you", "your", "me", "my", "i", "it", "can", "what", "how", "about", "with", "tell", "please", "this", "that"]);
const tok = (s: string) => s.toLowerCase().replace(/[^a-z0-9/.+# ]+/g, " ").split(/\s+/).filter(Boolean);

function matchKB(q: string): Entry | null {
  const lower = " " + q.toLowerCase().replace(/[^a-z0-9/.+# ]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  const words = tok(q).filter((w) => !STOP.has(w));
  let best: Entry | null = null, bestScore = 0;
  for (const e of KB) {
    let score = 0;
    for (const k of e.keys) {
      if (k.includes(" ") || k.length > 3) {
        if (lower.includes(" " + k + " ") || (k.length > 4 && lower.includes(k))) score += k.includes(" ") ? 3 : 2;
      } else if (words.includes(k)) score += 1.5;
    }
    if (score > bestScore) { bestScore = score; best = e; }
  }
  return bestScore >= 1.5 ? best : null;
}

async function wikiLookup(q: string): Promise<Answer | null> {
  try {
    const clean = q.replace(/^(what|who|how|why|when|where)\s+(is|are|was|were|does|do|to)\s+(a|an|the)?\s*/i, "").replace(/\?+$/, "").trim() || q;
    const base = "https://en.wikipedia.org/w/api.php?format=json&origin=*&";
    const direct = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(clean)}?redirect=true`, { signal: AbortSignal.timeout(6000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (direct?.extract && direct.type === "standard") {
      const t = direct.extract.length > 480 ? direct.extract.slice(0, 480).replace(/\s+\S*$/, "") + "…" : direct.extract;
      return { text: t, links: [{ label: `Read more: ${direct.title}`, href: direct.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(direct.title)}` }, { label: "Search Google", href: `https://www.google.com/search?q=${encodeURIComponent(q)}` }], source: "web" };
    }
    const s = await fetch(`${base}action=query&list=search&srlimit=1&srsearch=${encodeURIComponent(clean + " technology")}`, { signal: AbortSignal.timeout(6000) }).then((r) => r.json());
    let title: string | undefined = s?.query?.search?.[0]?.title;
    if (!title) {
      const s2 = await fetch(`${base}action=query&list=search&srlimit=1&srsearch=${encodeURIComponent(clean)}`, { signal: AbortSignal.timeout(6000) }).then((r) => r.json());
      title = s2?.query?.search?.[0]?.title;
    }
    if (!title) return null;
    const sum = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, { signal: AbortSignal.timeout(6000) }).then((r) => r.json());
    const extract: string | undefined = sum?.extract;
    if (!extract || sum?.type === "disambiguation") return null;
    const short = extract.length > 480 ? extract.slice(0, 480).replace(/\s+\S*$/, "") + "…" : extract;
    return {
      text: short,
      links: [{ label: `Read more: ${title}`, href: sum?.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}` }, { label: "Search Google", href: `https://www.google.com/search?q=${encodeURIComponent(q)}` }],
      source: "web",
    };
  } catch {
    return null;
  }
}

export async function askRex(question: string): Promise<Answer> {
  const q = question.trim();
  const tech = techLookup(q);
  if (tech) return tech;
  const kb = matchKB(q);
  if (kb) return { text: kb.text, links: kb.links, source: "rexovi" };
  const w = await wikiLookup(q);
  if (w) return w;
  const enc = encodeURIComponent(q);
  return {
    text: "That one is a little outside what I keep on hand, but these links will get you a proper answer quickly. And if it's about your project, the Rexovi team will gladly help.",
    links: [
      { label: "Search Google", href: `https://www.google.com/search?q=${enc}` },
      { label: "Search Wikipedia", href: `https://en.wikipedia.org/w/index.php?search=${enc}` },
      { label: "Ask the Rexovi team", href: "/contact" },
    ],
    source: "none",
  };
}

export const SUGGESTIONS = ["What does Rexovi do?", "Tell me about Saafera", "What is Next.js?", "How do I start a project?"];
