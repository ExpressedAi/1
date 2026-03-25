export type Tone = "blue" | "green" | "orange" | "red" | "purple" | "teal" | "gold" | "slate";

export type Block =
  | { type: "paragraph"; text: string }
  | { type: "callout"; tone: Tone; title: string; text: string }
  | {
      type: "cards";
      columns: 2 | 3;
      items: Array<{ title: string; text: string; bullets?: string[]; tone?: Tone }>;
    }
  | {
      type: "summary";
      columns: 2 | 3 | 4;
      items: Array<{ title: string; text: string; tone?: Tone }>;
    }
  | {
      type: "table";
      columns: string[];
      rows: string[][];
    }
  | { type: "quote"; label: string; text: string };

export type SiteTab = {
  id: string;
  label: string;
  blocks: Block[];
};

export type SiteMetric = {
  value: string;
  label: string;
};

export type SiteShortcut = {
  label: string;
  slug: string;
};

export type NavItem = {
  label: string;
  slug: string;
  icon: string;
  kind?: "hub" | "support";
};

export type NavGroup = {
  title: string;
  items: NavItem[];
  supporting?: Array<{ title: string; items: NavItem[] }>;
};

export type SitePage = {
  slug: string;
  title: string;
  eyebrow: string;
  tagline: string;
  heroTitle: string;
  heroText: string;
  heroNotes: Array<{ label: string; text: string }>;
  metrics: SiteMetric[];
  shortcuts: SiteShortcut[];
  tabs: SiteTab[];
  theme: {
    glowA: string;
    glowB: string;
    heroGlowA: string;
    heroGlowB: string;
    heroStart: string;
    heroMid: string;
    heroEnd: string;
    accentWash: string;
    accentText: string;
  };
  supportTitle?: string;
  supportText?: string;
  supportLinks?: SiteShortcut[];
  ported?: boolean;
  legacyPath?: string;
};

export const navigation: NavGroup[] = [
  {
    title: "Business",
    items: [
      { label: "Business Overview", slug: "business-overview", icon: "building-2", kind: "hub" },
      { label: "Sales & Leads", slug: "sales-and-leads", icon: "target", kind: "hub" },
      { label: "Lead Sources", slug: "lead-source-awareness", icon: "radar", kind: "hub" },
      { label: "Close CRM", slug: "close-crm", icon: "database", kind: "hub" },
      { label: "Tracker & Forecast", slug: "lead-tracker-forecasting", icon: "chart-line", kind: "hub" },
      { label: "Weekly Labor", slug: "weekly-labor", icon: "hard-hat", kind: "hub" },
      { label: "Scheduling", slug: "operational-scheduling", icon: "calendar-range", kind: "hub" }
    ],
    supporting: [
      {
        title: "Operations Lenses",
        items: [
          { label: "Calendar", slug: "calendar-truth", icon: "calendar-check-2", kind: "support" },
          { label: "Jobs & Events", slug: "jobs-events", icon: "briefcase", kind: "support" },
          { label: "Job Complexity", slug: "job-complexity", icon: "gauge", kind: "support" },
          { label: "Visual Readability", slug: "visual-readability", icon: "eye", kind: "support" }
        ]
      }
    ]
  },
  {
    title: "Runtime & Execution",
    items: [
      { label: "Agent Runtime", slug: "agent-runtime", icon: "cpu", kind: "hub" },
      { label: "Sessions", slug: "sessions", icon: "message-square", kind: "hub" }
    ],
    supporting: [
      {
        title: "Execution Modes",
        items: [
          { label: "Subagents", slug: "subagents", icon: "users", kind: "support" },
          { label: "ACP Agents", slug: "acp-agents", icon: "code", kind: "support" },
          { label: "Cron", slug: "cron", icon: "clock", kind: "support" }
        ]
      }
    ]
  },
  {
    title: "Building Blocks",
    items: [
      { label: "Tools", slug: "tools", icon: "wrench", kind: "hub" },
      { label: "Skills", slug: "skills", icon: "book-open", kind: "hub" }
    ],
    supporting: [
      {
        title: "Extensions & Interfaces",
        items: [
          { label: "Plugins", slug: "plugins", icon: "plug", kind: "support" },
          { label: "MCP Servers", slug: "mcp-servers", icon: "server", kind: "support" },
          { label: "Hooks", slug: "hooks", icon: "anchor", kind: "support" },
          { label: "Slash Commands", slug: "slash-commands", icon: "terminal", kind: "support" }
        ]
      }
    ]
  },
  {
    title: "Providers",
    items: [
      { label: "Auth Overview", slug: "auth-overview", icon: "shield", kind: "hub" },
      { label: "OpenRouter", slug: "openrouter", icon: "shuffle", kind: "hub" }
    ],
    supporting: [
      {
        title: "Provider Profiles",
        items: [
          { label: "OpenAI / GPT", slug: "openai-gpt", icon: "bot", kind: "support" },
          { label: "Anthropic / Claude", slug: "anthropic-claude", icon: "message-circle", kind: "support" },
          { label: "Google / Gemini", slug: "google-gemini", icon: "sparkles", kind: "support" },
          { label: "Cursor", slug: "cursor", icon: "mouse-pointer", kind: "support" },
          { label: "xAI / Grok", slug: "xai-grok", icon: "zap", kind: "support" }
        ]
      }
    ]
  },
  {
    title: "Workbench",
    items: [
      { label: "Architecture Ledger", slug: "architecture-ledger", icon: "book-open", kind: "hub" },
      { label: "Settings", slug: "settings", icon: "settings-2", kind: "hub" }
    ]
  }
];

const theme = {
  business: {
    glowA: "rgba(37, 99, 235, 0.08)",
    glowB: "rgba(124, 58, 237, 0.08)",
    heroGlowA: "rgba(96, 165, 250, 0.16)",
    heroGlowB: "rgba(168, 85, 247, 0.14)",
    heroStart: "#0f172a",
    heroMid: "#111827",
    heroEnd: "#1e293b",
    accentWash: "rgba(37, 99, 235, 0.10)",
    accentText: "#1d4ed8"
  },
  scheduling: {
    glowA: "rgba(59, 130, 246, 0.08)",
    glowB: "rgba(20, 184, 166, 0.08)",
    heroGlowA: "rgba(96, 165, 250, 0.16)",
    heroGlowB: "rgba(45, 212, 191, 0.14)",
    heroStart: "#172554",
    heroMid: "#0f172a",
    heroEnd: "#134e4a",
    accentWash: "rgba(59, 130, 246, 0.10)",
    accentText: "#2563eb"
  },
  provider: {
    glowA: "rgba(14, 165, 233, 0.08)",
    glowB: "rgba(249, 115, 22, 0.08)",
    heroGlowA: "rgba(56, 189, 248, 0.16)",
    heroGlowB: "rgba(251, 146, 60, 0.14)",
    heroStart: "#082f49",
    heroMid: "#0f172a",
    heroEnd: "#7c2d12",
    accentWash: "rgba(14, 165, 233, 0.10)",
    accentText: "#0369a1"
  },
  tools: {
    glowA: "rgba(59, 130, 246, 0.08)",
    glowB: "rgba(14, 165, 233, 0.08)",
    heroGlowA: "rgba(96, 165, 250, 0.16)",
    heroGlowB: "rgba(56, 189, 248, 0.14)",
    heroStart: "#172554",
    heroMid: "#0f172a",
    heroEnd: "#082f49",
    accentWash: "rgba(59, 130, 246, 0.10)",
    accentText: "#1d4ed8"
  },
  settings: {
    glowA: "rgba(14, 165, 233, 0.08)",
    glowB: "rgba(249, 115, 22, 0.08)",
    heroGlowA: "rgba(56, 189, 248, 0.16)",
    heroGlowB: "rgba(251, 146, 60, 0.14)",
    heroStart: "#082f49",
    heroMid: "#0f172a",
    heroEnd: "#7c2d12",
    accentWash: "rgba(14, 165, 233, 0.10)",
    accentText: "#0369a1"
  }
};

const portedPages: Record<string, SitePage> = {
  "business-overview": {
    slug: "business-overview",
    title: "Business Overview",
    eyebrow: "Executive Brief",
    tagline: "Operational shape, business pressure, and automation readiness in one view.",
    heroTitle: "The business is a distributed event operation with real execution pressure.",
    heroText:
      "This page is the top-level operating read. It should help someone understand how sales, staffing, logistics, labor, and execution all converge into one weekly business reality.",
    heroNotes: [
      {
        label: "Current Frame",
        text: "Use this page to orient the whole business before diving into the narrower systems."
      },
      {
        label: "Why It Matters",
        text: "When this page is clear, the rest of the architecture reads like connected layers instead of random documents."
      }
    ],
    metrics: [
      { value: "4", label: "Core Operating Systems" },
      { value: "Weekly", label: "Primary Rhythm" }
    ],
    shortcuts: [
      { label: "Scheduling", slug: "operational-scheduling" },
      { label: "Sales & Leads", slug: "sales-and-leads" },
      { label: "Close CRM", slug: "close-crm" }
    ],
    supportTitle: "Hidden Build Notes",
    supportText:
      "Keep the business-facing story clean while the provider and tooling layers stay one click away.",
    supportLinks: [
      { label: "Auth Overview", slug: "auth-overview" },
      { label: "Tools", slug: "tools" },
      { label: "Settings", slug: "settings" }
    ],
    tabs: [
      {
        id: "overview",
        label: "Overview",
        blocks: [
          {
            type: "paragraph",
            text:
              "Comeketo is not a one-location, one-sequence business. It is a distributed event operation where booked work creates cascading demands across labor, logistics, prep, and execution quality."
          },
          {
            type: "summary",
            columns: 4,
            items: [
              { title: "Sales", text: "Pipeline becomes obligation the moment work is booked.", tone: "blue" },
              { title: "Operations", text: "The week has to be interpreted, not just listed.", tone: "teal" },
              { title: "Labor", text: "Staffing burden changes with job shape, not just count.", tone: "green" },
              { title: "Execution", text: "Every commitment becomes a readiness trigger.", tone: "orange" }
            ]
          },
          {
            type: "quote",
            label: "Clean Summary",
            text:
              "The business should be understood as a coordination system that turns booked event demand into weekly operational reality."
          }
        ]
      },
      {
        id: "operating-shape",
        label: "Operating Shape",
        blocks: [
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Distributed Workload",
                text: "Multiple events can happen in different places with different staffing and travel requirements in the same week.",
                bullets: [
                  "Different job types",
                  "Different locations",
                  "Different burden profiles"
                ],
                tone: "blue"
              },
              {
                title: "Seasonal Compression",
                text: "The shape of the business changes with the season, which means the operating system has to absorb fluctuation cleanly.",
                bullets: [
                  "Volume changes",
                  "Labor changes",
                  "Complexity changes"
                ],
                tone: "orange"
              }
            ]
          },
          {
            type: "callout",
            tone: "purple",
            title: "Why this matters",
            text:
              "When the operating shape is hidden, everything downstream looks like isolated problems. When it is visible, AI and automation can attach to real coordination pressure."
          }
        ]
      },
      {
        id: "systems",
        label: "System Layers",
        blocks: [
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Sales and Lead Management",
                text: "The business needs visibility into source quality, qualification, tastings, deal flow, and forecast pressure.",
                tone: "blue"
              },
              {
                title: "Operational Scheduling",
                text: "The company turns future commitments into coordinated weekly reality through scheduling, staffing, and interpretation.",
                tone: "teal"
              },
              {
                title: "Systems of Record",
                text: "Close CRM, lead tracker, tasting sheets, and reporting hold the structured record of what happened and what should happen next.",
                tone: "red"
              },
              {
                title: "Execution Intelligence",
                text: "Visual readability and complexity judgment help leadership understand risk before the week becomes painful.",
                tone: "purple"
              }
            ]
          }
        ]
      },
      {
        id: "build-readiness",
        label: "Build Readiness",
        blocks: [
          {
            type: "table",
            columns: ["Area", "Current Signal", "What The Build Should Do"],
            rows: [
              ["Scheduling", "Already interpreted manually", "Turn it into a shared intelligence surface"],
              ["Leads", "Tracked across multiple artifacts", "Create clearer sales-state visibility"],
              ["Labor", "Weekly burden awareness exists", "Make strain and staffing easier to compare"],
              ["Knowledge", "Lives in people plus documents", "Centralize it into the ledger and site"]
            ]
          },
          {
            type: "callout",
            tone: "green",
            title: "Automation readiness",
            text:
              "The company already thinks in systems. The build does not have to invent the logic from scratch; it mostly needs to surface, connect, and operationalize what already exists."
          }
        ]
      }
    ],
    theme: theme.business,
    ported: true
  },
  "sales-and-leads": {
    slug: "sales-and-leads",
    title: "Sales & Leads",
    eyebrow: "Executive Brief",
    tagline: "Pipeline ownership, conversion logic, and downstream operational impact.",
    heroTitle: "One of the most mature systems in the business: tracked, owner-assigned, source-aware, and operationally consequential.",
    heroText:
      "Sales is not a vague front-end function here. It already has ownership, stages, conversion events, pipeline logic, and direct ties to forecasting, staffing, and financial timing. The opportunity is precision and coherence, not invention.",
    heroNotes: [
      {
        label: "Best Summary",
        text: "A tracked, owner-assigned sales engine with real conversion logic and clear downstream implications."
      },
      {
        label: "Automation Posture",
        text: "Standardize handoffs, clean signals, improve follow-through, and reduce distributed manual assembly."
      }
    ],
    metrics: [
      { value: "4", label: "Salespeople" },
      { value: "5", label: "Pipeline Stages" },
      { value: "3+", label: "Lead Source Families" }
    ],
    shortcuts: [
      { label: "Lead Sources", slug: "lead-source-awareness" },
      { label: "Close CRM", slug: "close-crm" },
      { label: "Tracker & Forecast", slug: "lead-tracker-forecasting" }
    ],
    supportTitle: "System Notes",
    supportText:
      "Treat this page as the business-facing read on the sales engine while auth, tools, and runtime setup stay tucked into the workbench and provider layers.",
    supportLinks: [
      { label: "Auth Overview", slug: "auth-overview" },
      { label: "Tools", slug: "tools" },
      { label: "Settings", slug: "settings" }
    ],
    tabs: [
      {
        id: "overview",
        label: "Overview",
        blocks: [
          {
            type: "summary",
            columns: 4,
            items: [
              { title: "System Character", text: "Ownership-based and source-aware, not pooled or ad hoc.", tone: "blue" },
              { title: "Conversion Event", text: "Tastings are a real mid/late-funnel mechanism.", tone: "green" },
              { title: "Management Rhythm", text: "Weekly operating cadence, not just monthly hindsight.", tone: "orange" },
              { title: "Business Impact", text: "Sales feeds forecasting, staffing demand, and prep reality.", tone: "purple" }
            ]
          },
          {
            type: "paragraph",
            text:
              "Sales is one of the most mature and clearly structured parts of the company. It already has tracking, ownership, source attribution, pipeline stages, and meaningful conversion logic."
          },
          {
            type: "quote",
            label: "Clean Summary",
            text:
              "A tracked, owner-assigned, source-aware sales system with meaningful pipeline stages, tasting-driven conversion, weekly close visibility, and direct relevance to forecasting and operations."
          },
          {
            type: "cards",
            columns: 3,
            items: [
              { title: "Ownership-Based", text: "Leads have owners, so accountability lives with named people instead of a pooled queue.", tone: "blue" },
              { title: "Source-Aware", text: "Where leads come from is actively tracked and matters to channel decisions.", tone: "green" },
              { title: "Weekly Cadence", text: "Sales is a live operating signal, not something reviewed only after the fact.", tone: "orange" }
            ]
          }
        ]
      },
      {
        id: "pipeline",
        label: "Pipeline & Stages",
        blocks: [
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Core Funnel",
                text: "Lead sources, intake, qualification, tastings, closed deals, and operations handoff already form a real funnel.",
                bullets: ["Lead tracker", "Close CRM", "Tastings", "Commission reporting"],
                tone: "blue"
              },
              {
                title: "Operational Tie-In",
                text: "This is not just a sales dashboard. It shapes cash expectation, staffing demand, and preparation timing.",
                bullets: ["Forecasting", "Staffing", "Prep readiness"],
                tone: "purple"
              }
            ]
          },
          {
            type: "table",
            columns: ["Aspect", "Current State", "Implication"],
            rows: [
              ["Lead Ownership", "Leads have individual owners", "Accountability is clear, not pooled"],
              ["Team Size", "4 salespeople plus remote sales manager", "Small enough for direct visibility"],
              ["Commission", "Tracked with reporting", "Attribution has financial consequences"],
              ["Progress", "Still partly human-follow-through dependent", "Execution quality varies by person"]
            ]
          },
          {
            type: "callout",
            tone: "orange",
            title: "Source attribution is important but still imperfect",
            text:
              "Leadership cares a lot about where leads come from, but capture is not perfectly clean yet. That makes source discipline one of the clearest automation opportunities in the whole sales stack."
          }
        ]
      },
      {
        id: "tastings",
        label: "Tastings & Conversion",
        blocks: [
          {
            type: "summary",
            columns: 3,
            items: [
              { title: "Frequency", text: "A couple of times a week, not an occasional exception.", tone: "green" },
              { title: "Format", text: "Structured presentation, not a casual courtesy meeting.", tone: "blue" },
              { title: "Conversion", text: "Many close on the spot, making tastings a diagnostic sales stage.", tone: "orange" }
            ]
          },
          {
            type: "quote",
            label: "Diagnostic Surface",
            text:
              "Tastings reveal lead quality, attendance patterns, presentation effectiveness, conversion rates, and follow-up quality all in one measurable stage."
          },
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Tasting Sheet Fields",
                text: "The tasting sheet already captures structured data the broader pipeline should be using.",
                bullets: ["Customer name", "Lead owner", "Event context", "Deal details"],
                tone: "purple"
              },
              {
                title: "Diagnostic Metrics",
                text: "The tasting stage can tell leadership much more than whether someone showed up.",
                bullets: ["Lead quality", "Attendance rate", "Presentation quality", "Conversion rate", "Follow-up quality"],
                tone: "blue"
              }
            ]
          }
        ]
      },
      {
        id: "friction",
        label: "Friction & Opportunity",
        blocks: [
          {
            type: "paragraph",
            text:
              "The sales structure is strong but distributed. The logic is real. The coherence is still manual. Data lives in Close, Sheets, tasting records, and leadership context, so visibility quality still depends heavily on human consistency."
          },
          {
            type: "callout",
            tone: "red",
            title: "What actually hurts here",
            text:
              "The stress is not lack of hustle. It is that lead handling quality still depends too heavily on people keeping disconnected surfaces aligned by hand."
          },
          {
            type: "table",
            columns: ["Target", "Current Pain", "Automation Layer", "Impact"],
            rows: [
              ["Source Attribution", "Inconsistent tagging", "Auto-capture from intake channels", "Cleaner analytics and better channel decisions"],
              ["Ownership Visibility", "Distributed across tools", "Unified ownership dashboard", "Clearer accountability"],
              ["Stage Consistency", "Manual updates across surfaces", "CRM-driven sync", "Reliable pipeline picture"],
              ["Tasting to Pipeline", "Data stays in tasting sheets", "Structured capture into CRM/tracker", "Better conversion analytics"],
              ["Follow-Up", "Person-dependent execution", "Nudges plus escalation", "Fewer dropped leads"],
              ["Forecast Signals", "Manual interpretation", "Auto-aggregated operating views", "Faster planning decisions"]
            ]
          },
          {
            type: "quote",
            label: "Key Principle",
            text:
              "The opportunity is not inventing a sales process from scratch. The opportunity is making the existing process more visible, more consistent, and less manual."
          }
        ]
      }
    ],
    theme: theme.business,
    ported: true
  },
  "lead-source-awareness": {
    slug: "lead-source-awareness",
    title: "Lead Sources",
    eyebrow: "Executive Brief",
    tagline: "Channel intelligence, attribution quality, and relationship ROI.",
    heroTitle: "Source is one of the clearest lenses the business has for understanding where growth is actually coming from.",
    heroText:
      "In this company, source is not a disposable CRM field. It sits at the intersection of sales quality, partner value, growth strategy, forecasting confidence, and relationship ROI. Clean attribution changes decision quality.",
    heroNotes: [
      {
        label: "Best Summary",
        text: "Source is not just metadata. It is one of the company’s core business-intelligence surfaces."
      },
      {
        label: "Core Risk",
        text: "If source capture is inconsistent, lead inflow blurs together and growth effort turns into guesswork."
      }
    ],
    metrics: [
      { value: "8+", label: "Source Channels" },
      { value: "2", label: "Tracking Systems" },
      { value: "5", label: "Connected Domains" }
    ],
    shortcuts: [
      { label: "Sales & Leads", slug: "sales-and-leads" },
      { label: "Close CRM", slug: "close-crm" },
      { label: "Tracker & Forecast", slug: "lead-tracker-forecasting" }
    ],
    supportTitle: "System Notes",
    supportText:
      "Attribution logic stays business-first here while provider setup and tooling pages remain nearby when someone needs implementation detail.",
    supportLinks: [
      { label: "Auth Overview", slug: "auth-overview" },
      { label: "Tools", slug: "tools" },
      { label: "Settings", slug: "settings" }
    ],
    tabs: [
      {
        id: "overview",
        label: "Overview",
        blocks: [
          {
            type: "paragraph",
            text:
              "Lead source tracking is a core business-intelligence priority, not a minor admin detail. Leadership wants to know where leads came from, how many came from each source, and which channels actually produce business."
          },
          {
            type: "summary",
            columns: 3,
            items: [
              { title: "Where", text: "Which channel or relationship created the lead.", tone: "green" },
              { title: "How Many", text: "Volume by source over time.", tone: "blue" },
              { title: "Which Convert", text: "Channel quality, not just activity count.", tone: "orange" }
            ]
          },
          {
            type: "quote",
            label: "Clean Summary",
            text:
              "Source is one of the main ways leadership interprets where business is coming from, which relationships are producing results, and where future growth effort should go."
          }
        ]
      },
      {
        id: "channels",
        label: "Channel Landscape",
        blocks: [
          {
            type: "table",
            columns: ["Channel", "Type", "Nature", "What It Tells You"],
            rows: [
              ["Venue Referrals", "Relationship", "Partner-driven", "Which venue partnerships produce real business"],
              ["Planner Referrals", "Relationship", "Trust-driven", "Which planners trust the company enough to recommend it"],
              ["Repeat Customers", "Retention", "Experience-driven", "Quality of service and client satisfaction"],
              ["Word of Mouth", "Organic", "Reputation-driven", "Market presence and community standing"],
              ["Direct Outreach", "Active", "Effort-driven", "Sales initiative and outreach health"],
              ["Social Channels", "Digital", "Content-driven", "Brand visibility and digital ROI"],
              ["Paid Efforts", "Paid", "Budget-driven", "Advertising ROI and spend efficiency"]
            ]
          },
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "What Good Attribution Reveals",
                text: "Some sources bring better-fit clients and close faster than others.",
                bullets: [
                  "Better-fit clients",
                  "Higher reliability",
                  "Stronger forecasting value"
                ],
                tone: "green"
              },
              {
                title: "What Poor Attribution Hides",
                text: "Without discipline, all lead inflow blurs together and relationship ROI becomes hard to see.",
                bullets: [
                  "Noise channels look important",
                  "Partnership value becomes fuzzy",
                  "Growth effort loses direction"
                ],
                tone: "red"
              }
            ]
          }
        ]
      },
      {
        id: "friction",
        label: "Friction & Gaps",
        blocks: [
          {
            type: "callout",
            tone: "red",
            title: "Why this hits hard",
            text:
              "When source capture is weak, the business does not just lose a field. It loses clarity about which relationships, channels, and efforts are actually driving revenue."
          },
          {
            type: "cards",
            columns: 3,
            items: [
              { title: "Growth Blindness", text: "Leadership cannot tell with confidence what is really working.", tone: "red" },
              { title: "Relationship ROI Blur", text: "Venues, planners, and referrals start blending together.", tone: "orange" },
              { title: "Manual Intake Fragility", text: "The earliest moment of capture is also the noisiest.", tone: "blue" }
            ]
          },
          {
            type: "table",
            columns: ["Friction Point", "Root Cause", "Automation Layer"],
            rows: [
              ["Forgotten Entry", "Manual at a busy moment", "Auto-capture from intake channel"],
              ["Inconsistent Naming", "No enforced taxonomy", "Controlled vocabulary at intake"],
              ["Cross-System Fragmentation", "Sheets and CRM drift apart", "Source sync across systems"],
              ["Blank Fields", "No enforcement", "Required source before progression"],
              ["Late Capture", "Added after the fact", "Assign source at first contact"]
            ]
          }
        ]
      },
      {
        id: "strategy",
        label: "Strategic Value",
        blocks: [
          {
            type: "summary",
            columns: 3,
            items: [
              { title: "Volume", text: "Monthly lead volume by source.", tone: "purple" },
              { title: "Mix", text: "How the source blend is shifting over time.", tone: "blue" },
              { title: "Outcomes", text: "Which channels actually convert.", tone: "green" }
            ]
          },
          {
            type: "cards",
            columns: 3,
            items: [
              { title: "Venue Value", text: "Which venues actually generate closed business.", tone: "green" },
              { title: "Planner Value", text: "Which planners behave like true strategic partners.", tone: "blue" },
              { title: "Social vs Financial", text: "Which channels feel visible versus which channels actually produce revenue.", tone: "orange" }
            ]
          },
          {
            type: "quote",
            label: "Strategic Implication",
            text:
              "Without clean source tracking, all lead inflow blurs together. With clean source tracking, the business can understand what is really driving growth."
          }
        ]
      }
    ],
    theme: theme.business,
    ported: true
  },
  "close-crm": {
    slug: "close-crm",
    title: "Close CRM",
    eyebrow: "Executive Brief",
    tagline: "Structured sales memory, pipeline authority, and friction detection.",
    heroTitle: "Close matters because it converts sales activity into durable, structured business memory.",
    heroText:
      "In a company that still relies on many Sheets and human coordination loops, Close stands out as one of the clearest normalized systems: searchable, accountable, and well-shaped for ownership, source attribution, deal progression, and sales-state visibility.",
    heroNotes: [
      {
        label: "Best Summary",
        text: "One of the clearest structured records of sales reality in the entire business."
      },
      {
        label: "Why It Matters",
        text: "If Close is clean, the business can see pipeline truth faster and act on it more confidently."
      }
    ],
    metrics: [
      { value: "5", label: "Core Functions" },
      { value: "4", label: "Connected Systems" },
      { value: "6+", label: "Pattern Signals" }
    ],
    shortcuts: [
      { label: "Sales & Leads", slug: "sales-and-leads" },
      { label: "Lead Sources", slug: "lead-source-awareness" },
      { label: "Architecture Ledger", slug: "architecture-ledger" }
    ],
    supportTitle: "System Notes",
    supportText:
      "Keep CRM reality front and center here while the AI plumbing that supports it stays tucked into the workbench and provider layers.",
    supportLinks: [
      { label: "Auth Overview", slug: "auth-overview" },
      { label: "Settings", slug: "settings" }
    ],
    tabs: [
      {
        id: "overview",
        label: "Overview",
        blocks: [
          {
            type: "paragraph",
            text:
              "Close is one of the company’s main structured sales systems, not a side tool or backup database. It is part of the real operating workflow and one of the cleanest places to see sales-state truth."
          },
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "What Close Holds",
                text: "Lead records, source, ownership, activity history, and deal movement all become visible here.",
                bullets: ["Lead records", "Source tracking", "Ownership", "Activity history", "Sales-state visibility"],
                tone: "blue"
              },
              {
                title: "Why It Stands Out",
                text: "Close is more structured than ad hoc docs and more searchable than shared spreadsheets.",
                bullets: ["Durable business memory", "Role-aware", "Reviewable", "Pipeline-friendly"],
                tone: "green"
              }
            ]
          },
          {
            type: "quote",
            label: "Clean Summary",
            text:
              "Close is one of the clearest structured records of sales reality, where leads, source, ownership, and opportunity movement become visible, organized, and accountable."
          }
        ]
      },
      {
        id: "authority",
        label: "Authority & Scope",
        blocks: [
          {
            type: "callout",
            tone: "orange",
            title: "Central but not total",
            text:
              "Close is a core authority, but not the only one. Important truth still lives in Sheets, tasting records, and leadership context, so coherence across systems still requires effort."
          },
          {
            type: "table",
            columns: ["System", "What It Holds", "Role"],
            rows: [
              ["Close CRM", "Lead records, stages, ownership, source, activity history", "Primary structured sales record"],
              ["Google Sheets", "Lead tracker, volume metrics, revenue estimates, weekly ops data", "Parallel tracking and planning"],
              ["Tasting Records", "Customer name, owner, event context, deal details", "Conversion-event data"],
              ["Leadership Context", "Relationship intelligence and deal nuance", "Mental model and strategic interpretation"]
            ]
          },
          {
            type: "summary",
            columns: 3,
            items: [
              { title: "Incoming Leads", text: "First contact and early qualification.", tone: "blue" },
              { title: "Serious Opportunities", text: "Locked-in leads and active engagement.", tone: "orange" },
              { title: "Closed Business", text: "Confirmed revenue that starts ops handoff.", tone: "green" }
            ]
          }
        ]
      },
      {
        id: "friction",
        label: "Friction Detection",
        blocks: [
          {
            type: "callout",
            tone: "red",
            title: "Why this system matters so much",
            text:
              "If Close is stale, the company’s picture of pipeline reality becomes stale too. That means weaker forecasting, slower intervention, and poorer sales visibility."
          },
          {
            type: "cards",
            columns: 3,
            items: [
              { title: "Pipeline Truth Decay", text: "Stage, source, and activity quality degrade when hygiene slips.", tone: "red" },
              { title: "Ownership Ambiguity", text: "Assigned owner and actual actor can drift apart.", tone: "orange" },
              { title: "Hidden Friction Signals", text: "The patterns are already in the CRM, but nobody is watching them systematically.", tone: "blue" }
            ]
          },
          {
            type: "table",
            columns: ["Signal", "What It Looks Like", "What It Means"],
            rows: [
              ["Stale Deals", "No activity for 7+ days on an open opportunity", "Follow-up dropped or lead is decaying"],
              ["Slow Follow-Up", "New lead to first action takes too long", "Response speed below competitive threshold"],
              ["Irregular Progression", "Deals skip or bounce stages", "Pipeline logic is not being followed consistently"],
              ["Blank Source", "Meaningful share of leads have empty source", "Attribution quality is unreliable"],
              ["Unclear Ownership", "Lead assigned to one rep, activity from another", "Accountability is blurred"]
            ]
          }
        ]
      },
      {
        id: "leverage",
        label: "Future Leverage",
        blocks: [
          {
            type: "cards",
            columns: 3,
            items: [
              { title: "Source Quality", text: "Which sources close best and which channels deserve investment.", tone: "purple" },
              { title: "Deal Velocity", text: "How long deals take to move and where time is being lost.", tone: "blue" },
              { title: "Rep Performance", text: "Which reps move deals well and where coaching should focus.", tone: "green" },
              { title: "Pipeline Decay", text: "Which stages lose the most deals and where friction accumulates.", tone: "red" },
              { title: "Lead Type Analysis", text: "Which lead types convert best by fit, size, and source.", tone: "orange" },
              { title: "Tasting Correlation", text: "How tasting behavior maps to close behavior.", tone: "blue" }
            ]
          },
          {
            type: "table",
            columns: ["Area", "What AI Should Understand", "Why It Matters"],
            rows: [
              ["Close Fields", "What data lives where and which fields matter", "Foundation for reading and writing CRM truth"],
              ["Deal Stages", "The progression model and stage meanings", "Pipeline logic and transition rules"],
              ["Ownership Structure", "How leads are assigned and who owns what", "Routing, accountability, escalation"],
              ["Source Discipline", "How source is captured and validated", "Attribution reliability"],
              ["Sheets Connection", "What overlaps and what stays separate", "Sync logic and deduplication"],
              ["Downstream Ops", "How closed deals trigger staffing and logistics", "Reliable handoff to execution"]
            ]
          },
          {
            type: "quote",
            label: "Build Principle",
            text:
              "The AI system should treat Close as a first-class data source. Clean CRM data is one of the highest-leverage, lowest-risk ways to improve sales visibility, accountability, and forecasting."
          }
        ]
      }
    ],
    theme: theme.business,
    ported: true
  },
  "operational-scheduling": {
    slug: "operational-scheduling",
    title: "Scheduling",
    eyebrow: "Executive Brief",
    tagline: "Weekly coordination, burden visibility, and execution readiness.",
    heroTitle: "Scheduling is the main hub for turning booked work into weekly operational reality.",
    heroText:
      "This page now acts as the hub for the operations cluster. Calendar, jobs, complexity, and readability all live underneath this surface as supporting lenses instead of competing top-level systems.",
    heroNotes: [
      {
        label: "Current Frame",
        text: "Use this page to read the shape of the week before diving into any specialist lens."
      },
      {
        label: "Use This For",
        text: "Weekly load, staffing pressure, travel strain, setup demand, and execution readiness."
      }
    ],
    metrics: [
      { value: "7", label: "Core Inputs" },
      { value: "Weekly", label: "Main Planning Horizon" }
    ],
    shortcuts: [
      { label: "Calendar", slug: "calendar-truth" },
      { label: "Jobs & Events", slug: "jobs-events" },
      { label: "Job Complexity", slug: "job-complexity" }
    ],
    supportTitle: "Hidden Build Notes",
    supportText:
      "Keep the weekly operations story front and center while the underlying provider and build layers stay nearby.",
    supportLinks: [
      { label: "Business Overview", slug: "business-overview" },
      { label: "Weekly Labor", slug: "weekly-labor" },
      { label: "Tools", slug: "tools" }
    ],
    tabs: [
      {
        id: "overview",
        label: "Overview",
        blocks: [
          {
            type: "paragraph",
            text:
              "Scheduling is not calendar convenience. It is one of the business's main coordination and intelligence layers. It turns future booked work into something the team can staff, prep, travel for, and execute."
          },
          {
            type: "summary",
            columns: 4,
            items: [
              { title: "Jobs This Week", text: "What is happening and where.", tone: "blue" },
              { title: "Who Is Working", text: "Staffing load and assignment pressure.", tone: "green" },
              { title: "How Hard It Is", text: "Complexity and burden stacking.", tone: "red" },
              { title: "What It Triggers", text: "Prep, travel, setup, and readiness work.", tone: "purple" }
            ]
          },
          {
            type: "quote",
            label: "Clean Summary",
            text:
              "Scheduling is the system through which the company turns future booked work into coordinated weekly reality."
          }
        ]
      },
      {
        id: "weekly-shape",
        label: "Weekly Shape",
        blocks: [
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Comparative View",
                text: "Rodrigo is reading the whole week side by side, not just opening one event at a time.",
                bullets: ["Burden stacking", "Travel compression", "Hard clusters"],
                tone: "blue"
              },
              {
                title: "Dynamic Function",
                text: "The schedule has to absorb seasonal volume changes, team-size changes, and operational fluctuation cleanly.",
                bullets: ["Not static admin work", "Changes by season", "Changes by staffing"],
                tone: "orange"
              }
            ]
          },
          {
            type: "callout",
            tone: "teal",
            title: "Maturity signal",
            text:
              "The company already interprets jobs out of the raw calendar into a friendlier weekly view. That is a big maturity signal and a strong AI insertion point."
          }
        ]
      },
      {
        id: "coordination-load",
        label: "Coordination Load",
        blocks: [
          {
            type: "cards",
            columns: 3,
            items: [
              { title: "Staffing", text: "Assignments depend on event shape and weekly compression.", tone: "green" },
              { title: "Travel", text: "Physical distribution changes the burden of the week.", tone: "orange" },
              { title: "Prep", text: "Scheduled jobs trigger shopping, setup, and service preparation.", tone: "purple" }
            ]
          },
          {
            type: "table",
            columns: ["Signal", "What leadership is really reading"],
            rows: [
              ["Packed week", "Can the company absorb total weekly burden cleanly?"],
              ["Hard jobs", "Where is management attention going to spike?"],
              ["Travel spread", "Where does distance create hidden strain?"],
              ["Burden stack", "Which combinations create overload before execution starts?"]
            ]
          }
        ]
      },
      {
        id: "build-implications",
        label: "Build Implications",
        blocks: [
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "What the system should understand",
                text: "Calendar truth, interpreted operations view, staffing logic, travel pressure, burden comparison.",
                tone: "blue"
              },
              {
                title: "Why this page is the hub",
                text: "It is the cleanest place to orient people before they jump to calendar, jobs, complexity, or readability detail.",
                tone: "teal"
              }
            ]
          }
        ]
      }
    ],
    theme: theme.scheduling,
    ported: true
  },
  "auth-overview": {
    slug: "auth-overview",
    title: "Auth Overview",
    eyebrow: "Provider Surface",
    tagline: "Credentials, trust boundaries, and provider access strategy.",
    heroTitle: "Auth Overview is the front door for the whole provider cluster.",
    heroText:
      "This page should carry the practical truth about where access lives, which systems use API keys versus OAuth, and how the provider layer fits into the broader architecture.",
    heroNotes: [
      {
        label: "Current Frame",
        text: "Use this page first when the question is about credentials, ownership, or access patterns."
      },
      {
        label: "Why It Matters",
        text: "Clean auth understanding keeps the rest of the build from becoming vague or hand-wavy."
      }
    ],
    metrics: [
      { value: "2", label: "Auth Types" },
      { value: "6+", label: "Provider Surfaces" }
    ],
    shortcuts: [
      { label: "OpenRouter", slug: "openrouter" },
      { label: "OpenAI / GPT", slug: "openai-gpt" },
      { label: "Settings", slug: "settings" }
    ],
    supportTitle: "Integration Notes",
    supportText:
      "Provider pages should stay practical: where credentials live, what each provider is good for, and how they fit the stack.",
    supportLinks: [
      { label: "Tools", slug: "tools" },
      { label: "MCP Servers", slug: "mcp-servers" },
      { label: "Settings", slug: "settings" }
    ],
    tabs: [
      {
        id: "overview",
        label: "Overview",
        blocks: [
          {
            type: "paragraph",
            text:
              "The provider stack is only useful if access is legible. This page separates raw provider choice from the more practical question of what kind of credentials each integration expects and where the trust boundary actually sits."
          },
          {
            type: "summary",
            columns: 2,
            items: [
              { title: "API Key", text: "Machine-held credential for direct provider or router access.", tone: "blue" },
              { title: "OAuth", text: "User-authorized access for systems acting on behalf of a person.", tone: "green" }
            ]
          }
        ]
      },
      {
        id: "api-key",
        label: "API Key",
        blocks: [
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Best For",
                text: "Server-to-provider calls, model routers, and deterministic system integrations.",
                bullets: ["OpenRouter", "OpenAI", "Anthropic", "Gemini API"],
                tone: "blue"
              },
              {
                title: "What To Track",
                text: "Owner, rotation path, fallback, environment location, and billing surface.",
                bullets: ["Key location", "Who owns it", "How to replace it"],
                tone: "orange"
              }
            ]
          }
        ]
      },
      {
        id: "oauth",
        label: "OAuth",
        blocks: [
          {
            type: "callout",
            tone: "green",
            title: "OAuth is different",
            text:
              "OAuth is not just another secret string. It represents user-approved authority, token refresh behavior, and a much more stateful integration boundary."
          },
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Where it shows up",
                text: "Google-native flows, calendar integrations, and systems that act for a specific user.",
                tone: "green"
              },
              {
                title: "Why the build should care",
                text: "It changes token handling, session logic, and what can be automated safely.",
                tone: "teal"
              }
            ]
          }
        ]
      },
      {
        id: "comparison",
        label: "Comparison",
        blocks: [
          {
            type: "table",
            columns: ["Surface", "Primary Auth Model", "Why it exists in the stack"],
            rows: [
              ["OpenRouter", "API Key", "Model routing and provider abstraction"],
              ["OpenAI / GPT", "API Key", "Direct provider access and first-party features"],
              ["Anthropic / Claude", "API Key", "Direct model access and provider-specific behavior"],
              ["Google / Gemini", "API Key / OAuth", "API use plus Google-native ecosystem ties"],
              ["Cursor", "Mixed", "Tool-specific access and environment binding"]
            ]
          },
          {
            type: "quote",
            label: "Clean Summary",
            text:
              "Auth Overview is the practical control surface for the provider layer: where access lives, how trust works, and which credential model each integration expects."
          }
        ]
      }
    ],
    theme: theme.provider,
    ported: true
  },
  tools: {
    slug: "tools",
    title: "Tools",
    eyebrow: "Build Layer",
    tagline: "The runtime's hands: discrete capabilities the system can invoke.",
    heroTitle: "Tools are where the runtime stops talking and starts doing.",
    heroText:
      "This is the clearest place to understand the capability stack. Tools are the atomic action layer that skills bundle, plugins extend, MCP servers expose, and users ultimately feel.",
    heroNotes: [
      {
        label: "Current Frame",
        text: "This page is the core capability hub, not just another documentation page."
      },
      {
        label: "Use This For",
        text: "Understanding the tool contract, how runtime execution works, and how tools connect to the rest of the stack."
      }
    ],
    metrics: [
      { value: "Core", label: "Building Block" },
      { value: "Atomic", label: "Capability Unit" }
    ],
    shortcuts: [
      { label: "Skills", slug: "skills" },
      { label: "Plugins", slug: "plugins" },
      { label: "MCP Servers", slug: "mcp-servers" }
    ],
    supportTitle: "System Notes",
    supportText:
      "These pages are infrastructure pages, but they still need to feel connected to the business surfaces they support.",
    supportLinks: [
      { label: "Business Overview", slug: "business-overview" },
      { label: "Auth Overview", slug: "auth-overview" },
      { label: "Settings", slug: "settings" }
    ],
    tabs: [
      {
        id: "overview",
        label: "Overview",
        blocks: [
          {
            type: "paragraph",
            text:
              "A tool is a discrete function the model can call. Without tools, the agent can only think. With tools, it can act."
          },
          {
            type: "quote",
            label: "Clean Summary",
            text:
              "Tools are the fundamental unit of agent capability: named functions with descriptions, parameters, and results."
          }
        ]
      },
      {
        id: "how",
        label: "How They Work",
        blocks: [
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Model Side",
                text: "The model reads tool descriptions, decides when a tool is relevant, and constructs the structured call.",
                bullets: [
                  "Reads tool descriptions",
                  "Chooses when to call",
                  "Constructs parameters"
                ],
                tone: "green"
              },
              {
                title: "Runtime Side",
                text: "The runtime executes the actual function, handles errors, and returns the result to the model.",
                bullets: [
                  "Runs the function",
                  "Handles safety and approvals",
                  "Returns structured output"
                ],
                tone: "blue"
              }
            ]
          },
          {
            type: "callout",
            tone: "blue",
            title: "Key Insight",
            text:
              "The model never executes tools directly. It requests them. The runtime performs them. That separation is what makes approvals, sandboxing, and policy control possible."
          }
        ]
      },
      {
        id: "categories",
        label: "Categories",
        blocks: [
          {
            type: "cards",
            columns: 3,
            items: [
              { title: "File Operations", text: "Read, write, list, and search filesystem content.", tone: "green" },
              { title: "Shell / Terminal", text: "Run commands, inspect output, and manage processes.", tone: "blue" },
              { title: "Search", text: "Web, codebase, and semantic lookup surfaces.", tone: "orange" },
              { title: "Browser", text: "Fetch pages, inspect web content, and interact with interfaces.", tone: "purple" },
              { title: "Media", text: "Handle screenshots, files, and generated artifacts.", tone: "red" },
              { title: "Data / API", text: "Query external systems and move structured information.", tone: "teal" }
            ]
          }
        ]
      },
      {
        id: "scope",
        label: "Scope",
        blocks: [
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "Tools Are",
                text: "Atomic capability units executed by the runtime.",
                bullets: [
                  "Discrete actions",
                  "Named and parameterized",
                  "Safe to mediate"
                ],
                tone: "green"
              },
              {
                title: "Tools Are Not",
                text: "They are not whole workflows or scheduling systems on their own.",
                bullets: [
                  "Not multi-step skills",
                  "Not background cron",
                  "Not the whole MCP layer"
                ],
                tone: "red"
              }
            ]
          }
        ]
      }
    ],
    theme: theme.tools,
    ported: true
  },
  settings: {
    slug: "settings",
    title: "Settings",
    eyebrow: "Workbench",
    tagline: "Configure the guide, models, and ledger defaults for the new app surface.",
    heroTitle: "This page is the operating bench for the React conversion.",
    heroText:
      "Use Settings to configure OpenRouter access for the site liaison, tune the guide prompt, and set the app up to become the hosted architecture surface later.",
    heroNotes: [
      {
        label: "Current Frame",
        text: "This is the one page in the new app that is intentionally operational and not explanatory."
      },
      {
        label: "Why It Matters",
        text: "Settings keeps the app ready for hosted guide flows and future shared persistence without cluttering the business pages."
      }
    ],
    metrics: [
      { value: "BYOK", label: "OpenRouter" },
      { value: "Local", label: "Storage Mode" }
    ],
    shortcuts: [
      { label: "Auth Overview", slug: "auth-overview" },
      { label: "Business Overview", slug: "business-overview" },
      { label: "Tools", slug: "tools" }
    ],
    supportTitle: "Project Notes",
    supportText:
      "Settings should stay practical: get the liaison online, preserve local ledger data, and prepare for hosted workflows.",
    supportLinks: [
      { label: "Auth Overview", slug: "auth-overview" },
      { label: "OpenRouter", slug: "openrouter" }
    ],
    tabs: [
      {
        id: "provider",
        label: "Provider",
        blocks: [
          {
            type: "paragraph",
            text:
              "Store an OpenRouter key locally for the guide panel and choose the chat model you want the liaison to use."
          }
        ]
      },
      {
        id: "ledger",
        label: "Ledger",
        blocks: [
          {
            type: "paragraph",
            text:
              "The ledger is local-first right now. That is good for prototyping and architecture design, but we will eventually want a shared persistence layer."
          }
        ]
      }
    ],
    theme: theme.settings,
    ported: true
  },
  "architecture-ledger": {
    slug: "architecture-ledger",
    title: "Architecture Ledger",
    eyebrow: "Workbench",
    tagline: "Search notes, score what matters, and keep the build moving from one operating surface.",
    heroTitle: "This is the shared cockpit for notes, change pressure, and architecture memory.",
    heroText:
      "The ledger page turns scattered note-taking into a usable operating system. It should show what matters most, what is blocked, what is changing, and where the hidden implementation context already lives.",
    heroNotes: [
      {
        label: "Current Frame",
        text: "Use this page when you need to manage the whole architecture as a build, not just read a single document."
      },
      {
        label: "Why It Matters",
        text: "When the ledger is strong, the app becomes the source of truth for notes, change requests, artifacts, and next moves."
      }
    ],
    metrics: [
      { value: "Local", label: "Ledger Mode" },
      { value: "Live", label: "Search Surface" }
    ],
    shortcuts: [
      { label: "Settings", slug: "settings" },
      { label: "Business Overview", slug: "business-overview" },
      { label: "Auth Overview", slug: "auth-overview" }
    ],
    supportTitle: "Ledger Use",
    supportText:
      "Keep this page practical: identify priority items, surface incoming changes, and connect saved notes back to the part of the architecture they belong to.",
    supportLinks: [
      { label: "Settings", slug: "settings" },
      { label: "Tools", slug: "tools" }
    ],
    tabs: [
      {
        id: "overview",
        label: "Overview",
        blocks: [
          {
            type: "paragraph",
            text:
              "The overview should tell you whether the architecture is under control. It needs immediate visibility into total notes, critical pressure, incoming changes, and where important context is already captured."
          }
        ]
      },
      {
        id: "queue",
        label: "Change Queue",
        blocks: [
          {
            type: "paragraph",
            text:
              "This tab is for pressure management. It should help you see what is blocked, what needs review, and which items are rising to the top before they get lost."
          }
        ]
      },
      {
        id: "focus-board",
        label: "Focus Board",
        blocks: [
          {
            type: "paragraph",
            text:
              "The focus board is the executive operating layer. It should quickly show where pressure lives, which pages are carrying the most unresolved work, and what next moves are already captured in the ledger."
          }
        ]
      },
      {
        id: "artifacts",
        label: "Artifacts",
        blocks: [
          {
            type: "paragraph",
            text:
              "Imported files are part of the memory surface. This tab should make it easy to find supporting docs, text snippets, and other attachments connected to specific notes."
          }
        ]
      }
    ],
    theme: theme.settings,
    ported: true
  }
};

const placeholderConfig: Record<string, { eyebrow: string; title: string; tagline: string; hub: string; hubLabel: string }> = {
  "sales-and-leads": { eyebrow: "Executive Brief", title: "Sales & Leads", tagline: "Pipeline, qualification, tastings, and closed work.", hub: "business-overview", hubLabel: "Business Overview" },
  "lead-source-awareness": { eyebrow: "Executive Brief", title: "Lead Sources", tagline: "Source quality, visibility, and sales awareness.", hub: "business-overview", hubLabel: "Business Overview" },
  "close-crm": { eyebrow: "Executive Brief", title: "Close CRM", tagline: "Pipeline record, deal progression, and commercial truth.", hub: "business-overview", hubLabel: "Business Overview" },
  "lead-tracker-forecasting": { eyebrow: "Executive Brief", title: "Tracker & Forecast", tagline: "Lead tracking and forward demand interpretation.", hub: "business-overview", hubLabel: "Business Overview" },
  "weekly-labor": { eyebrow: "Executive Brief", title: "Weekly Labor", tagline: "Labor awareness and staffing strain across the week.", hub: "operational-scheduling", hubLabel: "Scheduling" },
  "calendar-truth": { eyebrow: "Executive Brief", title: "Calendar", tagline: "The raw time spine behind the scheduling system.", hub: "operational-scheduling", hubLabel: "Scheduling" },
  "jobs-events": { eyebrow: "Executive Brief", title: "Jobs & Events", tagline: "Operational objects with service, logistics, and burden detail.", hub: "operational-scheduling", hubLabel: "Scheduling" },
  "job-complexity": { eyebrow: "Executive Brief", title: "Job Complexity", tagline: "Burden profiles and hidden execution cost.", hub: "operational-scheduling", hubLabel: "Scheduling" },
  "visual-readability": { eyebrow: "Executive Brief", title: "Visual Readability", tagline: "Scanability, color logic, and at-a-glance weekly judgment.", hub: "operational-scheduling", hubLabel: "Scheduling" },
  "agent-runtime": { eyebrow: "Runtime Surface", title: "Agent Runtime", tagline: "The runtime core that the rest of execution hangs from.", hub: "agent-runtime", hubLabel: "Agent Runtime" },
  "sessions": { eyebrow: "Runtime Surface", title: "Sessions", tagline: "State continuity and conversation persistence.", hub: "agent-runtime", hubLabel: "Agent Runtime" },
  "subagents": { eyebrow: "Runtime Surface", title: "Subagents", tagline: "Delegated execution modes beneath runtime.", hub: "agent-runtime", hubLabel: "Agent Runtime" },
  "acp-agents": { eyebrow: "Runtime Surface", title: "ACP Agents", tagline: "Protocol-shaped agent execution modes.", hub: "agent-runtime", hubLabel: "Agent Runtime" },
  "cron": { eyebrow: "Runtime Surface", title: "Cron", tagline: "Time-triggered work beneath runtime.", hub: "agent-runtime", hubLabel: "Agent Runtime" },
  "skills": { eyebrow: "Build Layer", title: "Skills", tagline: "Reusable procedures built on top of tools.", hub: "tools", hubLabel: "Tools" },
  "plugins": { eyebrow: "Build Layer", title: "Plugins", tagline: "Runtime extensions and growth points.", hub: "tools", hubLabel: "Tools" },
  "mcp-servers": { eyebrow: "Build Layer", title: "MCP Servers", tagline: "Protocol bridge to external capability.", hub: "tools", hubLabel: "Tools" },
  "hooks": { eyebrow: "Build Layer", title: "Hooks", tagline: "Lifecycle behavior around runtime events.", hub: "tools", hubLabel: "Tools" },
  "slash-commands": { eyebrow: "Build Layer", title: "Slash Commands", tagline: "Human-facing command surfaces.", hub: "tools", hubLabel: "Tools" },
  "openrouter": { eyebrow: "Provider Surface", title: "OpenRouter", tagline: "Routing layer for model access and BYOK flows.", hub: "auth-overview", hubLabel: "Auth Overview" },
  "openai-gpt": { eyebrow: "Provider Surface", title: "OpenAI / GPT", tagline: "Provider-specific profile page for GPT.", hub: "auth-overview", hubLabel: "Auth Overview" },
  "anthropic-claude": { eyebrow: "Provider Surface", title: "Anthropic / Claude", tagline: "Provider-specific profile page for Claude.", hub: "auth-overview", hubLabel: "Auth Overview" },
  "google-gemini": { eyebrow: "Provider Surface", title: "Google / Gemini", tagline: "Provider-specific profile page for Gemini.", hub: "auth-overview", hubLabel: "Auth Overview" },
  "cursor": { eyebrow: "Provider Surface", title: "Cursor", tagline: "Provider profile for the Cursor surface.", hub: "auth-overview", hubLabel: "Auth Overview" },
  "xai-grok": { eyebrow: "Provider Surface", title: "xAI / Grok", tagline: "Provider profile for the Grok surface.", hub: "auth-overview", hubLabel: "Auth Overview" }
};

function makePlaceholderPage(slug: string): SitePage {
  const config = placeholderConfig[slug];
  return {
    slug,
    title: config.title,
    eyebrow: config.eyebrow,
    tagline: config.tagline,
    heroTitle: `${config.title} is queued for structured migration into the app shell.`,
    heroText:
      "This route exists so the Next.js app can own the full site map immediately while we keep folding the legacy static material into typed, shared components instead of duplicating markup forever.",
    heroNotes: [
      {
        label: "Migration Status",
        text: "The new shell owns routing, theme, guide, and ledger. This page content is next in the migration queue."
      },
      {
        label: "Best Next Move",
        text: `Use ${config.hubLabel} as the primary read for now, then port this page when its unique content matters enough to deserve first-class blocks.`
      }
    ],
    metrics: [
      { value: "Queued", label: "Migration State" },
      { value: "Legacy", label: "Source Format" }
    ],
    shortcuts: [
      { label: config.hubLabel, slug: config.hub },
      { label: "Settings", slug: "settings" }
    ],
    supportTitle: "Migration Notes",
    supportText:
      "This page is intentionally lightweight until we extract its legacy content into reusable blocks and shared data.",
    supportLinks: [
      { label: config.hubLabel, slug: config.hub },
      { label: "Settings", slug: "settings" }
    ],
    tabs: [
      {
        id: "migration",
        label: "Migration Status",
        blocks: [
          {
            type: "callout",
            tone: "orange",
            title: "Porting In Progress",
            text:
              "The legacy HTML version still exists in ProjectSite. This app route is here now so we can migrate page logic into components and shared data instead of keeping duplicated markup alive."
          },
          {
            type: "cards",
            columns: 2,
            items: [
              {
                title: "What already moved",
                text: "Shared shell, navigation, ledger foundation, guide panel, and the first hub pages.",
                tone: "green"
              },
              {
                title: "What comes next",
                text: "Extract this page's unique content into structured blocks and connect it cleanly to the surrounding hub.",
                tone: "blue"
              }
            ]
          }
        ]
      }
    ],
    theme:
      config.hub === "operational-scheduling"
        ? theme.scheduling
        : config.hub === "auth-overview"
          ? theme.provider
          : config.hub === "tools"
            ? theme.tools
            : theme.business,
    ported: false,
    legacyPath: `/Users/jakeaaron/.openclaw/ProjectSite/${slug}.html`
  };
}

export const allSlugs = [...new Set(
  navigation.flatMap((group) => [
    ...group.items.map((item) => item.slug),
    ...(group.supporting || []).flatMap((subgroup) => subgroup.items.map((item) => item.slug))
  ])
)];

export const sitePages: Record<string, SitePage> = allSlugs.reduce<Record<string, SitePage>>((accumulator, slug) => {
  accumulator[slug] = portedPages[slug] || makePlaceholderPage(slug);
  return accumulator;
}, {});

export function getPage(slug: string): SitePage | null {
  return sitePages[slug] || null;
}

export function getDefaultPage(): SitePage {
  return sitePages["business-overview"];
}
