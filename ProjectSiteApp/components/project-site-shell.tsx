"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Anchor,
  Bot,
  BookOpen,
  Building2,
  CalendarCheck2,
  CalendarRange,
  ChartLine,
  Clock,
  Code,
  Cpu,
  Database,
  Eye,
  Gauge,
  HardHat,
  MessageCircle,
  MessageSquare,
  MousePointer,
  NotebookPen,
  PanelRightOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Radar,
  Search,
  Server,
  Settings2,
  Shield,
  Shuffle,
  Sparkles,
  Target,
  Terminal,
  Users,
  Wrench,
  Zap,
  X
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Block, NavGroup, SitePage, SiteTab, Tone } from "@/lib/site-data";

type LedgerFields = {
  whatItIs: string;
  whyItMatters: string;
  troubleshooting: string;
  keysAndAccess: string;
  automationIdeas: string;
  nextMoves: string;
};

type LedgerMeta = {
  tags: string[];
  backlinks: string[];
  importance: number;
  changeStatus: string;
};

type LedgerArtifact = {
  id: string;
  name: string;
  type: string;
  size: number;
  ext: string;
  createdAt: string;
  excerpt: string;
  searchText: string;
  pageCount?: number;
  storage: string;
};

type LedgerActivity = {
  id: string;
  type: string;
  label: string;
  key: string;
  href: string;
  detail: string;
  at: string;
  sourcePage: string;
};

type LedgerSnapshot = {
  id: string;
  at: string;
  summary: string;
  fields: LedgerFields;
  meta: LedgerMeta;
  artifactCount: number;
};

type LedgerRecord = {
  key: string;
  kind: string;
  scope: string;
  label: string;
  href: string;
  sourcePage: string;
  createdAt: string;
  updatedAt: string;
  fields: LedgerFields;
  meta: LedgerMeta;
  artifacts: LedgerArtifact[];
  activity: LedgerActivity[];
  history: LedgerSnapshot[];
};

type LedgerStore = {
  version: number;
  items: Record<string, LedgerRecord>;
  activity: LedgerActivity[];
};

type NoteTarget = {
  kind: string;
  scope: string;
  label: string;
  href: string;
  key: string;
  sourcePage: string;
};

type AssistantSettings = {
  apiKey: string;
  chatModel: string;
  embeddingModel: string;
  customInstruction: string;
};

type GuideMessage = {
  role: "assistant" | "user";
  content: string;
  route?: string;
  tab?: string;
  noteTarget?: NoteTarget;
};

type PendingGuideAction = {
  route?: string;
  tab?: string;
  noteTarget?: NoteTarget;
};

type ContextMenuState = {
  x: number;
  y: number;
  target: NoteTarget;
};

const iconMap = {
  "building-2": Building2,
  target: Target,
  radar: Radar,
  database: Database,
  "chart-line": ChartLine,
  "hard-hat": HardHat,
  "calendar-range": CalendarRange,
  "calendar-check-2": CalendarCheck2,
  briefcase: Building2,
  eye: Eye,
  gauge: Gauge,
  cpu: Cpu,
  "message-square": MessageSquare,
  users: Users,
  code: Code,
  clock: Clock,
  wrench: Wrench,
  "book-open": BookOpen,
  plug: Plug,
  server: Server,
  anchor: Anchor,
  terminal: Terminal,
  shield: Shield,
  shuffle: Shuffle,
  bot: Bot,
  "message-circle": MessageCircle,
  sparkles: Sparkles,
  "mouse-pointer": MousePointer,
  zap: Zap,
  "settings-2": Settings2
} as const;

const toneClass: Record<Tone, string> = {
  blue: "tone-blue",
  green: "tone-green",
  orange: "tone-orange",
  red: "tone-red",
  purple: "tone-purple",
  teal: "tone-teal",
  gold: "tone-gold",
  slate: "tone-slate"
};

const notesStorageKey = "project-site-architecture-notes-v1";
const assistantSettingsKey = "project-site-assistant-settings-v1";
const pendingOpenNoteKey = "project-site-pending-open-note-v1";
const pendingGuideActionKey = "project-site-pending-guide-action-v1";
const artifactDbName = "project-site-ledger-v1";
const artifactStoreName = "artifacts";
const changeStatusOptions = [
  ["stable", "Stable"],
  ["incoming-change", "Incoming Change"],
  ["in-progress", "In Progress"],
  ["blocked", "Blocked"],
  ["ready-review", "Ready Review"],
  ["done", "Done"]
];

const defaultFields = (): LedgerFields => ({
  whatItIs: "",
  whyItMatters: "",
  troubleshooting: "",
  keysAndAccess: "",
  automationIdeas: "",
  nextMoves: ""
});

const defaultMeta = (): LedgerMeta => ({
  tags: [],
  backlinks: [],
  importance: 3,
  changeStatus: "stable"
});

const defaultStore = (): LedgerStore => ({
  version: 3,
  items: {},
  activity: []
});

const defaultSettings: AssistantSettings = {
  apiKey: "",
  chatModel: "nvidia/nemotron-3-super-120b-a12b:free",
  embeddingModel: "nvidia/llama-nemotron-embed-vl-1b-v2:free",
  customInstruction:
    "Act like a practical site liaison. Help us understand this architecture, find the right page, and translate the build into next actions."
};

function normalizeText(value: string | null | undefined) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function parseDelimitedList(value: string) {
  return [...new Set(value.split(/[\n,]+/).map((entry) => normalizeText(entry).replace(/^#/, "")).filter(Boolean))];
}

function humanFileSize(size: number) {
  if (!size) return "0 B";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTimestamp(value: string) {
  if (!value) return "Unsaved";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function statusLabel(status: string) {
  return changeStatusOptions.find(([value]) => value === status)?.[1] || "Stable";
}

function statusWeight(status: string) {
  return {
    "incoming-change": 5,
    "in-progress": 4,
    blocked: 5,
    "ready-review": 3,
    stable: 1,
    done: 0
  }[status] ?? 1;
}

function recordPriorityScore(record: LedgerRecord) {
  return (record.meta?.importance || 3) + statusWeight(record.meta?.changeStatus || "stable") + Math.min(2, record.artifacts.length);
}

function searchableRecordText(record: LedgerRecord) {
  return normalizeText(
    [
      record.label,
      record.kind,
      record.scope,
      record.sourcePage,
      record.meta.tags.join(" "),
      record.meta.backlinks.join(" "),
      statusLabel(record.meta.changeStatus),
      ...Object.values(record.fields),
      ...record.artifacts.map((artifact) => `${artifact.name} ${artifact.excerpt} ${artifact.searchText || ""}`)
    ].join(" ")
  ).toLowerCase();
}

function hasSavedContent(record?: LedgerRecord | null) {
  if (!record) return false;
  const fieldHasText = Object.values(record.fields).some((value) => normalizeText(value));
  return (
    fieldHasText ||
    record.meta.tags.length > 0 ||
    record.meta.backlinks.length > 0 ||
    record.meta.importance !== 3 ||
    record.meta.changeStatus !== "stable" ||
    record.artifacts.length > 0
  );
}

function makeTarget(kind: string, scope: string, label: string, href: string, sourcePage: string): NoteTarget {
  return {
    kind,
    scope,
    label,
    href,
    key: `${kind}:${scope}`,
    sourcePage
  };
}

function createRecord(target: NoteTarget): LedgerRecord {
  return {
    key: target.key,
    kind: target.kind,
    scope: target.scope,
    label: target.label,
    href: target.href,
    sourcePage: target.sourcePage,
    createdAt: new Date().toISOString(),
    updatedAt: "",
    fields: defaultFields(),
    meta: defaultMeta(),
    artifacts: [],
    activity: [],
    history: []
  };
}

function cloneRecord(record: LedgerRecord): LedgerRecord {
  return {
    ...record,
    fields: { ...record.fields },
    meta: { ...record.meta },
    artifacts: [...record.artifacts],
    activity: [...record.activity],
    history: record.history.map((snapshot) => ({
      ...snapshot,
      fields: { ...snapshot.fields },
      meta: {
        ...snapshot.meta,
        tags: [...snapshot.meta.tags],
        backlinks: [...snapshot.meta.backlinks]
      }
    }))
  };
}

function sanitizeRecord(record: Partial<LedgerRecord>): LedgerRecord {
  return {
    key: record.key || "",
    kind: record.kind || "page",
    scope: record.scope || "",
    label: record.label || "Untitled",
    href: record.href || "",
    sourcePage: record.sourcePage || "",
    createdAt: record.createdAt || new Date().toISOString(),
    updatedAt: record.updatedAt || "",
    fields: { ...defaultFields(), ...(record.fields || {}) },
    meta: {
      ...defaultMeta(),
      ...(record.meta || {}),
      tags: Array.isArray(record.meta?.tags) ? record.meta.tags : [],
      backlinks: Array.isArray(record.meta?.backlinks) ? record.meta.backlinks : []
    },
    artifacts: Array.isArray(record.artifacts)
      ? record.artifacts.map((artifact) => ({
          ...artifact,
          excerpt: artifact.excerpt || "",
          searchText: artifact.searchText || artifact.excerpt || ""
        }))
      : [],
    activity: Array.isArray(record.activity) ? record.activity : [],
    history: Array.isArray(record.history)
      ? record.history.map((snapshot) => ({
          id: snapshot.id || `snapshot-${Math.random().toString(36).slice(2, 8)}`,
          at: snapshot.at || new Date().toISOString(),
          summary: snapshot.summary || "Updated note",
          fields: { ...defaultFields(), ...(snapshot.fields || {}) },
          meta: {
            ...defaultMeta(),
            ...(snapshot.meta || {}),
            tags: Array.isArray(snapshot.meta?.tags) ? snapshot.meta.tags : [],
            backlinks: Array.isArray(snapshot.meta?.backlinks) ? snapshot.meta.backlinks : []
          },
          artifactCount: snapshot.artifactCount || 0
        }))
      : []
  };
}

function sanitizeStore(store: Partial<LedgerStore>): LedgerStore {
  const items = Object.fromEntries(
    Object.entries(store.items || {}).map(([key, value]) => [key, sanitizeRecord(value)])
  );
  return {
    version: 3,
    items,
    activity: Array.isArray(store.activity) ? store.activity : []
  };
}

function differenceList(previous: string[], next: string[]) {
  const previousSet = new Set(previous);
  const nextSet = new Set(next);
  return {
    added: next.filter((entry) => !previousSet.has(entry)),
    removed: previous.filter((entry) => !nextSet.has(entry))
  };
}

function summarizeRecordChange(previous: LedgerRecord, next: LedgerRecord) {
  const changes: string[] = [];
  const fieldLabels: Record<keyof LedgerFields, string> = {
    whatItIs: "What This Is",
    whyItMatters: "What It Means For Us",
    troubleshooting: "Troubleshooting",
    keysAndAccess: "Keys & Access",
    automationIdeas: "Automation Ideas",
    nextMoves: "Next Moves"
  };

  (Object.keys(fieldLabels) as Array<keyof LedgerFields>).forEach((key) => {
    if (normalizeText(previous.fields[key]) !== normalizeText(next.fields[key])) {
      changes.push(fieldLabels[key]);
    }
  });

  if (previous.meta.changeStatus !== next.meta.changeStatus) {
    changes.push(`Status -> ${statusLabel(next.meta.changeStatus)}`);
  }

  if (previous.meta.importance !== next.meta.importance) {
    changes.push(`Priority -> P${next.meta.importance}`);
  }

  const tagDelta = differenceList(previous.meta.tags, next.meta.tags);
  if (tagDelta.added.length || tagDelta.removed.length) {
    changes.push(`Tags ${tagDelta.added.length ? `+${tagDelta.added.join(", ")}` : ""}${tagDelta.added.length && tagDelta.removed.length ? " " : ""}${tagDelta.removed.length ? `-${tagDelta.removed.join(", ")}` : ""}`.trim());
  }

  const backlinkDelta = differenceList(previous.meta.backlinks, next.meta.backlinks);
  if (backlinkDelta.added.length || backlinkDelta.removed.length) {
    changes.push("Backlinks changed");
  }

  if (previous.artifacts.length !== next.artifacts.length) {
    changes.push(`Artifacts ${next.artifacts.length > previous.artifacts.length ? "added" : "removed"}`);
  }

  return changes.length ? `Updated ${changes.slice(0, 3).join(" • ")}` : "Updated note";
}

function makeSnapshot(record: LedgerRecord, summary: string): LedgerSnapshot {
  return {
    id: `snapshot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: record.updatedAt || new Date().toISOString(),
    summary,
    fields: { ...record.fields },
    meta: {
      ...record.meta,
      tags: [...record.meta.tags],
      backlinks: [...record.meta.backlinks]
    },
    artifactCount: record.artifacts.length
  };
}

function shouldCaptureRevision(record: LedgerRecord, summary: string) {
  const latest = record.history[0];
  if (!latest) return true;
  if (latest.summary !== summary) return true;
  const latestAt = new Date(latest.at).getTime();
  const currentAt = new Date(record.updatedAt || Date.now()).getTime();
  return currentAt - latestAt > 1000 * 60 * 3;
}

async function openLedgerDb() {
  return await new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open(artifactDbName, 1);
    request.onerror = () => reject(request.error || new Error("Failed to open artifact database."));
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(artifactStoreName)) {
        db.createObjectStore(artifactStoreName, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
  });
}

async function saveArtifactBlob(id: string, name: string, type: string, blob: File) {
  const db = await openLedgerDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(artifactStoreName, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to save artifact."));
    tx.objectStore(artifactStoreName).put({ id, name, type, blob });
  });
  db.close();
}

async function loadArtifactBlob(id: string) {
  const db = await openLedgerDb();
  const result = await new Promise<{ id: string; name: string; type: string; blob: Blob } | null>((resolve, reject) => {
    const tx = db.transaction(artifactStoreName, "readonly");
    const request = tx.objectStore(artifactStoreName).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error("Failed to load artifact."));
  });
  db.close();
  return result;
}

async function deleteArtifactBlob(id: string) {
  const db = await openLedgerDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(artifactStoreName, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error("Failed to delete artifact."));
    tx.objectStore(artifactStoreName).delete(id);
  });
  db.close();
}

async function extractPdfSearchText(file: File) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";

  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({
    data,
    useWorkerFetch: false,
    isEvalSupported: false
  });
  const pdf = await loadingTask.promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    const normalized = normalizeText(pageText);
    if (normalized) {
      pages.push(normalized);
    }
  }

  return {
    text: normalizeText(pages.join(" ")).slice(0, 16000),
    pageCount: pdf.numPages
  };
}

function describeTarget(kind: string) {
  return {
    page: "Page Note",
    tab: "Tab Note",
    section: "Section Note",
    link: "Linked Note"
  }[kind] || "Architecture Note";
}

function noteFields(record: LedgerRecord) {
  return [
    ["What This Is", record.fields.whatItIs],
    ["What It Means For Us", record.fields.whyItMatters],
    ["Troubleshooting & History", record.fields.troubleshooting],
    ["API Keys & Access", record.fields.keysAndAccess],
    ["Automation Ideas", record.fields.automationIdeas],
    ["Next Moves", record.fields.nextMoves]
  ]
    .filter(([, value]) => normalizeText(value))
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

function blockTargetLabel(tabLabel: string, block: Block, index: number) {
  if (block.type === "callout") return block.title;
  if (block.type === "quote") return block.label;
  if (block.type === "paragraph") return `${tabLabel} Insight ${index + 1}`;
  if (block.type === "cards") return `${tabLabel} Cards ${index + 1}`;
  if (block.type === "summary") return `${tabLabel} Summary ${index + 1}`;
  return `${tabLabel} Table ${index + 1}`;
}

function domIdForTarget(key: string) {
  return `note-target-${key.replace(/[^a-z0-9-]+/gi, "-").toLowerCase()}`;
}

function tabIdFromTarget(target: NoteTarget, pageSlug: string) {
  if (!target.scope.startsWith(`${pageSlug}:`)) return undefined;
  const [, tabId] = target.scope.split(":");
  return tabId || undefined;
}

function hashForTarget(target: NoteTarget) {
  return `#${domIdForTarget(target.key)}`;
}

function buildGuideDomContext(page: SitePage, activeTabId: string) {
  const lines = [
    `PAGE: ${page.title} -> /${page.slug}`,
    `ACTIVE TAB: ${activeTabId}`
  ];

  page.tabs.forEach((tab) => {
    lines.push(`TAB: ${tab.id} | ${tab.label}`);
    tab.blocks.forEach((block, index) => {
      lines.push(`SECTION: ${tab.id} | ${blockTargetLabel(tab.label, block, index)}`);
    });
  });

  return lines.join("\n");
}

function IconFor({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name as keyof typeof iconMap] || Sparkles;
  return <Icon className={className} strokeWidth={1.8} />;
}

function BlockRenderer({
  page,
  tab,
  blocks,
  handleNoteContext,
  highlightedTargetKey,
  recordForKey
}: {
  page: SitePage;
  tab: SiteTab;
  blocks: Block[];
  handleNoteContext: (event: React.MouseEvent<HTMLElement>, target: NoteTarget) => void;
  highlightedTargetKey: string | null;
  recordForKey: (key: string) => LedgerRecord | undefined;
}) {
  return (
    <>
      {blocks.map((block, index) => {
        const sectionTarget = makeTarget(
          "section",
          `${page.slug}:${tab.id}:${index}`,
          blockTargetLabel(tab.label, block, index),
          `/${page.slug}`,
          page.slug
        );
        const sectionRecord = recordForKey(sectionTarget.key);
        const sectionClassName = `noteable-surface ${hasSavedContent(sectionRecord) ? "has-note" : ""} ${highlightedTargetKey === sectionTarget.key ? "targeted" : ""}`;
        const sectionDomId = domIdForTarget(sectionTarget.key);

        if (block.type === "paragraph") {
          return (
            <section
              key={`${tab.id}-${index}`}
              className={`section-block ${sectionClassName}`}
              id={sectionDomId}
              data-note-key={sectionTarget.key}
              onContextMenu={(event) => handleNoteContext(event, sectionTarget)}
              title="Right-click to open notes"
            >
              <div className="section-head">
                <div className="section-kicker">{tab.label}</div>
              </div>
              <p className="section-text">{block.text}</p>
            </section>
          );
        }

        if (block.type === "quote") {
          return (
            <section
              key={`${tab.id}-${index}`}
              className={`quote-block ${sectionClassName}`}
              id={sectionDomId}
              data-note-key={sectionTarget.key}
              onContextMenu={(event) => handleNoteContext(event, sectionTarget)}
              title="Right-click to open notes"
            >
              <div className="quote-label">{block.label}</div>
              <div className="quote-text">{block.text}</div>
            </section>
          );
        }

        if (block.type === "callout") {
          return (
            <section
              key={`${tab.id}-${index}`}
              className={`callout-block ${toneClass[block.tone]} ${sectionClassName}`}
              id={sectionDomId}
              data-note-key={sectionTarget.key}
              onContextMenu={(event) => handleNoteContext(event, sectionTarget)}
              title="Right-click to open notes"
            >
              <div className="section-head">
                <div className="callout-title">{block.title}</div>
              </div>
              <p className="callout-text">{block.text}</p>
            </section>
          );
        }

        if (block.type === "cards") {
          return (
            <section
              key={`${tab.id}-${index}`}
              className={`cards-grid columns-${block.columns} ${sectionClassName}`}
              id={sectionDomId}
              data-note-key={sectionTarget.key}
              onContextMenu={(event) => handleNoteContext(event, sectionTarget)}
              title="Right-click to open notes"
            >
              {block.items.map((item, cardIndex) => (
                <article key={`${tab.id}-${index}-${cardIndex}`} className={`info-card ${toneClass[item.tone || "slate"]}`}>
                  <div className="info-card-title">{item.title}</div>
                  <p className="info-card-text">{item.text}</p>
                  {item.bullets ? (
                    <ul className="info-card-list">
                      {item.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </section>
          );
        }

        if (block.type === "summary") {
          return (
            <section
              key={`${tab.id}-${index}`}
              className={`summary-grid columns-${block.columns} ${sectionClassName}`}
              id={sectionDomId}
              data-note-key={sectionTarget.key}
              onContextMenu={(event) => handleNoteContext(event, sectionTarget)}
              title="Right-click to open notes"
            >
              {block.items.map((item) => (
                <article key={item.title} className={`summary-card ${toneClass[item.tone || "slate"]}`}>
                  <div className="summary-title">{item.title}</div>
                  <div className="summary-text">{item.text}</div>
                </article>
              ))}
            </section>
          );
        }

        return (
          <div
            key={`${tab.id}-${index}`}
            className={`table-shell ${sectionClassName}`}
            id={sectionDomId}
            data-note-key={sectionTarget.key}
            onContextMenu={(event) => handleNoteContext(event, sectionTarget)}
            title="Right-click to open notes"
          >
            <table className="data-table">
              <thead>
                <tr>
                  {block.columns.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={`${tab.id}-${index}-${rowIndex}`}>
                    {row.map((value, cellIndex) => (
                      <td key={`${tab.id}-${index}-${rowIndex}-${cellIndex}`}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </>
  );
}

function SettingsWorkbench({
  settings,
  onChange
}: {
  settings: AssistantSettings;
  onChange: (next: AssistantSettings) => void;
}) {
  return (
    <section className="settings-card">
      <div className="settings-card-title">Guide Settings</div>
      <div className="settings-grid">
        <label className="settings-field settings-field-wide">
          <span>OpenRouter API Key</span>
          <input
            type="password"
            value={settings.apiKey}
            onChange={(event) => onChange({ ...settings, apiKey: event.target.value.trim() })}
            placeholder="sk-or-v1-..."
          />
        </label>
        <label className="settings-field">
          <span>Chat Model</span>
          <select
            value={settings.chatModel}
            onChange={(event) => onChange({ ...settings, chatModel: event.target.value })}
          >
            <option value="nvidia/nemotron-3-super-120b-a12b:free">nvidia/nemotron-3-super-120b-a12b:free</option>
            <option value="google/gemini-2.0-flash-exp:free">google/gemini-2.0-flash-exp:free</option>
            <option value="meta-llama/llama-3.3-70b-instruct:free">meta-llama/llama-3.3-70b-instruct:free</option>
          </select>
        </label>
        <label className="settings-field">
          <span>Embedding Model</span>
          <input
            value={settings.embeddingModel}
            onChange={(event) => onChange({ ...settings, embeddingModel: event.target.value })}
          />
        </label>
        <label className="settings-field settings-field-wide">
          <span>Guide Instruction</span>
          <textarea
            value={settings.customInstruction}
            onChange={(event) => onChange({ ...settings, customInstruction: event.target.value })}
            rows={5}
          />
        </label>
      </div>
    </section>
  );
}

export function ProjectSiteShell({
  page,
  navigation
}: {
  page: SitePage;
  navigation: NavGroup[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(page.tabs[0]?.id || "overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Ready");
  const [ledgerStore, setLedgerStore] = useState<LedgerStore>(defaultStore());
  const [currentTarget, setCurrentTarget] = useState<NoteTarget | null>(null);
  const [assistantSettings, setAssistantSettings] = useState<AssistantSettings>(defaultSettings);
  const [guideMessages, setGuideMessages] = useState<GuideMessage[]>([
    {
      role: "assistant",
      content:
        "I can help you navigate this architecture, summarize the page you are on, and open page, tab, or note targets with the actions I return."
    }
  ]);
  const [guideDraft, setGuideDraft] = useState("");
  const [guidePending, setGuidePending] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [ledgerQuery, setLedgerQuery] = useState("");
  const [ledgerStatusFilter, setLedgerStatusFilter] = useState("all");
  const [ledgerImportanceFilter, setLedgerImportanceFilter] = useState("1");
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [highlightedTargetKey, setHighlightedTargetKey] = useState<string | null>(null);
  const artifactInputRef = useRef<HTMLInputElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveTab(page.tabs[0]?.id || "overview");
    setSupportOpen(false);
    setContextMenu(null);
  }, [page.slug, page.tabs]);

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      const isJumpShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isJumpShortcut) {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setGuideOpen(false);
        setContextMenu(null);
      }
    }

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, []);

  useEffect(() => {
    function dismissContextMenu() {
      setContextMenu(null);
    }

    window.addEventListener("click", dismissContextMenu);
    window.addEventListener("scroll", dismissContextMenu, true);
    window.addEventListener("resize", dismissContextMenu);
    return () => {
      window.removeEventListener("click", dismissContextMenu);
      window.removeEventListener("scroll", dismissContextMenu, true);
      window.removeEventListener("resize", dismissContextMenu);
    };
  }, []);

  useEffect(() => {
    if (!highlightedTargetKey) return;
    const timeoutId = window.setTimeout(() => setHighlightedTargetKey(null), 2200);
    return () => window.clearTimeout(timeoutId);
  }, [highlightedTargetKey]);

  useEffect(() => {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(notesStorageKey) || "{}");
      setLedgerStore(sanitizeStore(parsed));
    } catch (_error) {
      setLedgerStore(defaultStore());
    }

    try {
      const parsed = JSON.parse(window.localStorage.getItem(assistantSettingsKey) || "{}");
      setAssistantSettings({ ...defaultSettings, ...parsed });
    } catch (_error) {
      setAssistantSettings(defaultSettings);
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--page-glow-a", page.theme.glowA);
    document.documentElement.style.setProperty("--page-glow-b", page.theme.glowB);
    document.documentElement.style.setProperty("--page-hero-glow-a", page.theme.heroGlowA);
    document.documentElement.style.setProperty("--page-hero-glow-b", page.theme.heroGlowB);
    document.documentElement.style.setProperty("--page-hero-start", page.theme.heroStart);
    document.documentElement.style.setProperty("--page-hero-mid", page.theme.heroMid);
    document.documentElement.style.setProperty("--page-hero-end", page.theme.heroEnd);
    document.documentElement.style.setProperty("--page-accent-wash", page.theme.accentWash);
    document.documentElement.style.setProperty("--page-accent-text", page.theme.accentText);
  }, [page.theme]);

  useEffect(() => {
    window.localStorage.setItem(assistantSettingsKey, JSON.stringify(assistantSettings));
  }, [assistantSettings]);

  useEffect(() => {
    try {
      const pending = window.sessionStorage.getItem(pendingOpenNoteKey);
      if (!pending) return;
      const parsed = JSON.parse(pending) as NoteTarget;
      if (parsed.sourcePage !== page.slug) return;
      setCurrentTarget(parsed);
      setLedgerOpen(true);
      window.sessionStorage.removeItem(pendingOpenNoteKey);
    } catch (_error) {
      window.sessionStorage.removeItem(pendingOpenNoteKey);
    }
  }, [page.slug]);

  useEffect(() => {
    try {
      const pending = window.sessionStorage.getItem(pendingGuideActionKey);
      if (!pending) return;
      const parsed = JSON.parse(pending) as PendingGuideAction;
      if (parsed.route && parsed.route !== `/${page.slug}`) return;
      const resolvedTab = parsed.tab || (parsed.noteTarget ? tabIdFromTarget(parsed.noteTarget, page.slug) : undefined);
      if (resolvedTab) {
        const tabExists = page.tabs.some((tab) => tab.id === resolvedTab);
        if (tabExists) {
          setActiveTab(resolvedTab);
        }
      }
      if (parsed.noteTarget && parsed.noteTarget.sourcePage === page.slug) {
        setCurrentTarget(parsed.noteTarget);
        setLedgerOpen(true);
        window.setTimeout(() => {
          const element = document.getElementById(domIdForTarget(parsed.noteTarget!.key));
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
            setHighlightedTargetKey(parsed.noteTarget!.key);
          }
        }, resolvedTab ? 180 : 60);
      }
      window.sessionStorage.removeItem(pendingGuideActionKey);
    } catch (_error) {
      window.sessionStorage.removeItem(pendingGuideActionKey);
    }
  }, [page.slug, page.tabs]);

  function persistStore(next: LedgerStore) {
    const sanitized = sanitizeStore(next);
    setLedgerStore(sanitized);
    window.localStorage.setItem(notesStorageKey, JSON.stringify(sanitized));
  }

  function recordForKey(key: string) {
    return ledgerStore.items[key];
  }

  function ensureRecord(target: NoteTarget) {
    return ledgerStore.items[target.key] || createRecord(target);
  }

  function appendActivity(target: NoteTarget, type: string, detail: string, nextStore?: LedgerStore) {
    const store = nextStore || ledgerStore;
    const entry: LedgerActivity = {
      id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      label: target.label,
      key: target.key,
      href: target.href,
      detail,
      at: new Date().toISOString(),
      sourcePage: target.sourcePage
    };
    store.activity = [entry, ...store.activity].slice(0, 240);
    if (store.items[target.key]) {
      store.items[target.key].activity = [entry, ...store.items[target.key].activity].slice(0, 40);
    }
  }

  function updateRecord(mutator: (record: LedgerRecord) => void, status = "Saved locally") {
    if (!currentTarget) return;
    const existing = ensureRecord(currentTarget);
    const nextStore: LedgerStore = {
      version: ledgerStore.version,
      items: { ...ledgerStore.items },
      activity: [...ledgerStore.activity]
    };
    const record: LedgerRecord = {
      ...existing,
      fields: { ...existing.fields },
      meta: { ...existing.meta },
      artifacts: [...existing.artifacts],
      activity: [...existing.activity]
    };
    nextStore.items[currentTarget.key] = record;
    mutator(record);
    record.updatedAt = new Date().toISOString();
    const summary = summarizeRecordChange(existing, record);
    if (shouldCaptureRevision(record, summary)) {
      record.history = [makeSnapshot(record, summary), ...record.history].slice(0, 20);
      appendActivity(currentTarget, "note-updated", `${summary} on ${currentTarget.label}.`, nextStore);
    }
    persistStore(nextStore);
    setSaveStatus(`${status} • ${formatTimestamp(record.updatedAt)}`);
  }

  function removeCurrentRecord() {
    if (!currentTarget) return;
    const existing = ledgerStore.items[currentTarget.key];
    if (!existing) return;
    const nextStore: LedgerStore = {
      version: ledgerStore.version,
      items: { ...ledgerStore.items },
      activity: [...ledgerStore.activity]
    };
    delete nextStore.items[currentTarget.key];
    appendActivity(currentTarget, "note-cleared", `Cleared note for ${currentTarget.label}.`, nextStore);
    persistStore(nextStore);
    setCurrentTarget(currentTarget);
    setSaveStatus("Note cleared");
  }

  async function importArtifacts(files: FileList | null) {
    if (!files || !currentTarget) return;
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";
      if (!["txt", "md", "py", "pdf"].includes(ext)) continue;
      const artifactId = `artifact-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      let excerpt = "";
      let searchText = "";
      let pageCount: number | undefined;
      if (["txt", "md", "py"].includes(ext)) {
        searchText = normalizeText(await file.text()).slice(0, 16000);
        excerpt = searchText.slice(0, 280);
      }
      if (ext === "pdf") {
        try {
          const extracted = await extractPdfSearchText(file);
          searchText = extracted.text;
          excerpt = extracted.text.slice(0, 280);
          pageCount = extracted.pageCount;
        } catch (_error) {
          excerpt = "PDF imported, but text extraction did not complete in this browser.";
        }
      }
      try {
        await saveArtifactBlob(artifactId, file.name, file.type, file);
      } catch (_error) {
        // Metadata still saves even if blob storage fails.
      }
      const nextStore: LedgerStore = {
        version: ledgerStore.version,
        items: { ...ledgerStore.items },
        activity: [...ledgerStore.activity]
      };
      const record = cloneRecord(ensureRecord(currentTarget));
      const createdAt = new Date().toISOString();
      record.artifacts.unshift({
        id: artifactId,
        name: file.name,
        type: file.type,
        size: file.size,
        ext,
        createdAt,
        excerpt,
        searchText,
        pageCount,
        storage: "indexeddb"
      });
      record.updatedAt = createdAt;
      nextStore.items[currentTarget.key] = record;
      appendActivity(currentTarget, "artifact-imported", `Imported ${file.name} into ${currentTarget.label}.`, nextStore);
      persistStore(nextStore);
      setSaveStatus(`Imported ${file.name} • ${formatTimestamp(createdAt)}`);
    }
  }

  async function openArtifact(artifactId: string) {
    try {
      const stored = await loadArtifactBlob(artifactId);
      if (!stored?.blob) {
        setSaveStatus("Artifact blob is unavailable in this browser.");
        return;
      }
      const url = URL.createObjectURL(stored.blob);
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (error) {
      setSaveStatus(`Could not open artifact: ${(error as Error).message}`);
    }
  }

  async function removeArtifact(artifactId: string) {
    if (!currentTarget) return;
    const artifact = currentRecord?.artifacts.find((entry) => entry.id === artifactId);
    const nextStore: LedgerStore = {
      version: ledgerStore.version,
      items: { ...ledgerStore.items },
      activity: [...ledgerStore.activity]
    };
    const record = cloneRecord(ensureRecord(currentTarget));
    record.artifacts = record.artifacts.filter((entry) => entry.id !== artifactId);
    record.updatedAt = new Date().toISOString();
    nextStore.items[currentTarget.key] = record;
    if (artifact) {
      appendActivity(
        currentTarget,
        "artifact-removed",
        `Removed ${artifact.name} from ${currentTarget.label}.`,
        nextStore
      );
    }
    persistStore(nextStore);
    setSaveStatus(`Artifact removed • ${formatTimestamp(record.updatedAt)}`);
    try {
      await deleteArtifactBlob(artifactId);
    } catch (_error) {
      // Ignore metadata-only cleanup failures.
    }
  }

  const currentRecord = currentTarget ? ensureRecord(currentTarget) : null;
  const pageTarget = useMemo(
    () => makeTarget("page", page.slug, page.title, `/${page.slug}`, page.slug),
    [page.slug, page.title]
  );
  const currentTab = page.tabs.find((tab) => tab.id === activeTab) || page.tabs[0];
  const tabTargets = page.tabs.map((tab) =>
    makeTarget("tab", `${page.slug}:${tab.id}`, tab.label, `/${page.slug}`, page.slug)
  );
  const sectionTargets = page.tabs.flatMap((tab) =>
    tab.blocks.map((block, index) =>
      makeTarget(
        "section",
        `${page.slug}:${tab.id}:${index}`,
        blockTargetLabel(tab.label, block, index),
        `/${page.slug}`,
        page.slug
      )
    )
  );
  const availableGuideTargets = [pageTarget, ...tabTargets, ...sectionTargets];
  const guideTargetLookup = Object.fromEntries(
    availableGuideTargets.map((target) => [target.key, target])
  ) as Record<string, NoteTarget>;
  const availableGuideTargetKeys = availableGuideTargets.map((target) => target.key).join("|");

  useEffect(() => {
    function focusFromHash() {
      const rawHash = window.location.hash.replace(/^#/, "");
      if (!rawHash) return;
      const decodedHash = decodeURIComponent(rawHash);
      const target = availableGuideTargets.find((entry) => domIdForTarget(entry.key) === decodedHash);
      if (!target) return;
      const resolvedTab = tabIdFromTarget(target, page.slug);
      if (resolvedTab && resolvedTab !== activeTab) {
        setActiveTab(resolvedTab);
        return;
      }
      focusTarget(target, resolvedTab, false);
    }

    focusFromHash();
    window.addEventListener("hashchange", focusFromHash);
    return () => window.removeEventListener("hashchange", focusFromHash);
  }, [activeTab, availableGuideTargetKeys, page.slug]);

  const savedRecords = useMemo(
    () =>
      Object.values(ledgerStore.items)
        .filter(hasSavedContent)
        .sort((left, right) => (right.updatedAt || right.createdAt).localeCompare(left.updatedAt || left.createdAt)),
    [ledgerStore.items]
  );
  const pageNotes = savedRecords.filter((record) => record.sourcePage === page.slug);
  const priorityQueue = [...savedRecords]
    .sort((left, right) => recordPriorityScore(right) - recordPriorityScore(left))
    .slice(0, 8);
  const incomingChangeCount = savedRecords.filter((record) =>
    ["incoming-change", "in-progress", "blocked", "ready-review"].includes(record.meta.changeStatus)
  ).length;
  const criticalCount = savedRecords.filter(
    (record) => record.meta.importance >= 4 || ["blocked", "incoming-change"].includes(record.meta.changeStatus)
  ).length;
  const artifactCount = savedRecords.reduce((total, record) => total + record.artifacts.length, 0);
  const tagCounts = savedRecords.reduce<Record<string, number>>((accumulator, record) => {
    record.meta.tags.forEach((tag) => {
      accumulator[tag] = (accumulator[tag] || 0) + 1;
    });
    return accumulator;
  }, {});
  const topTags = Object.entries(tagCounts)
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .slice(0, 8);
  const normalizedLedgerQuery = normalizeText(ledgerQuery).toLowerCase();
  const filteredLedgerRecords = savedRecords.filter((record) => {
    const queryMatch = !normalizedLedgerQuery || searchableRecordText(record).includes(normalizedLedgerQuery);
    const statusMatch = ledgerStatusFilter === "all" || record.meta.changeStatus === ledgerStatusFilter;
    const importanceMatch = record.meta.importance >= Number(ledgerImportanceFilter);
    return queryMatch && statusMatch && importanceMatch;
  });
  const changeQueue = [...savedRecords]
    .filter((record) => record.meta.changeStatus !== "stable" && record.meta.changeStatus !== "done")
    .sort((left, right) => recordPriorityScore(right) - recordPriorityScore(left))
    .slice(0, 12);
  const recentArtifacts = savedRecords
    .flatMap((record) =>
      record.artifacts.map((artifact) => ({
        artifact,
        record
      }))
    )
    .sort((left, right) => right.artifact.createdAt.localeCompare(left.artifact.createdAt))
    .slice(0, 12);
  const pagePressure = Object.values(
    savedRecords.reduce<
      Record<
        string,
        {
          slug: string;
          noteCount: number;
          pressure: number;
          activeChanges: number;
          critical: number;
        }
      >
    >((accumulator, record) => {
      const slug = record.sourcePage || "unknown";
      if (!accumulator[slug]) {
        accumulator[slug] = {
          slug,
          noteCount: 0,
          pressure: 0,
          activeChanges: 0,
          critical: 0
        };
      }
      accumulator[slug].noteCount += 1;
      accumulator[slug].pressure += recordPriorityScore(record);
      if (record.meta.changeStatus !== "stable" && record.meta.changeStatus !== "done") {
        accumulator[slug].activeChanges += 1;
      }
      if (record.meta.importance >= 4 || record.meta.changeStatus === "blocked") {
        accumulator[slug].critical += 1;
      }
      return accumulator;
    }, {})
  )
    .sort((left, right) => right.pressure - left.pressure)
    .slice(0, 10);
  const nextMovesQueue = savedRecords
    .filter((record) => normalizeText(record.fields.nextMoves))
    .map((record) => ({
      record,
      nextMove: normalizeText(record.fields.nextMoves)
    }))
    .sort((left, right) => recordPriorityScore(right.record) - recordPriorityScore(left.record))
    .slice(0, 12);
  const statusBoard = [
    { key: "blocked", label: "Blocked", items: savedRecords.filter((record) => record.meta.changeStatus === "blocked") },
    {
      key: "in-progress",
      label: "In Progress",
      items: savedRecords.filter((record) => record.meta.changeStatus === "in-progress")
    },
    {
      key: "ready-review",
      label: "Ready Review",
      items: savedRecords.filter((record) => record.meta.changeStatus === "ready-review")
    },
    {
      key: "incoming-change",
      label: "Incoming Change",
      items: savedRecords.filter((record) => record.meta.changeStatus === "incoming-change")
    }
  ];
  const executiveBrief = [
    criticalCount ? `${criticalCount} critical items are carrying the most pressure right now.` : "No critical items are currently flagged.",
    pagePressure[0] ? `${pagePressure[0].slug} is the hottest page with ${pagePressure[0].noteCount} saved notes and pressure score ${pagePressure[0].pressure}.` : "No page pressure has been recorded yet.",
    nextMovesQueue[0] ? `Top next move: ${nextMovesQueue[0].record.label} -> ${nextMovesQueue[0].nextMove}` : "No explicit next moves have been written into the ledger yet."
  ];
  const sidebarNavigation = navigation.filter((group) => group.title === "Business");
  const pageIsOnRail = sidebarNavigation.some((group) =>
    group.items.some((item) => item.slug === page.slug) ||
    (group.supporting || []).some((subgroup) => subgroup.items.some((item) => item.slug === page.slug))
  );
  const navEntries = navigation.flatMap((group) => [
    ...group.items.map((item) => ({ ...item, bucket: group.title })),
    ...(group.supporting || []).flatMap((subgroup) =>
      subgroup.items.map((item) => ({ ...item, bucket: `${group.title} / ${subgroup.title}` }))
    )
  ]);
  const normalizedCommandQuery = normalizeText(commandQuery).toLowerCase();
  const jumpPageResults = navEntries
    .filter((item) =>
      !normalizedCommandQuery ||
      normalizeText(`${item.label} ${item.slug} ${item.bucket}`).toLowerCase().includes(normalizedCommandQuery)
    )
    .slice(0, normalizedCommandQuery ? 10 : 8);
  const jumpStructureResults = availableGuideTargets
    .filter((target) => target.kind !== "page")
    .filter((target) => {
      if (!normalizedCommandQuery) return true;
      return normalizeText(`${target.label} ${target.kind} ${target.scope}`)
        .toLowerCase()
        .includes(normalizedCommandQuery);
    })
    .slice(0, normalizedCommandQuery ? 14 : 8);
  const jumpNoteResults = savedRecords
    .filter((record) => !normalizedCommandQuery || searchableRecordText(record).includes(normalizedCommandQuery))
    .sort((left, right) => recordPriorityScore(right) - recordPriorityScore(left))
    .slice(0, normalizedCommandQuery ? 10 : 6);

  const reverseLinks = currentRecord
    ? Object.values(ledgerStore.items).filter(
        (record) =>
          record.key !== currentRecord.key &&
          record.meta.backlinks.some((link) => {
            const cleaned = normalizeText(link).toLowerCase();
            return (
              cleaned === currentRecord.label.toLowerCase() ||
              cleaned === currentRecord.href.toLowerCase() ||
              cleaned === currentRecord.scope.toLowerCase()
            );
          })
      )
    : [];

  function recordRoute(record: LedgerRecord) {
    if (record.kind === "page" && record.href.startsWith("/")) return record.href;
    return `/${record.sourcePage}`;
  }

  function openLedgerRecord(record: LedgerRecord) {
    const target = makeTarget(record.kind, record.scope, record.label, record.href, record.sourcePage);
    if (record.sourcePage === page.slug) {
      const resolvedTab = tabIdFromTarget(target, page.slug);
      if (resolvedTab && resolvedTab !== activeTab) {
        setActiveTab(resolvedTab);
      }
      openLedgerTarget(target);
      focusTarget(target, resolvedTab);
      return;
    }
    window.sessionStorage.setItem(pendingOpenNoteKey, JSON.stringify(target));
    router.push(recordRoute(record));
  }

  function openLedgerTarget(target: NoteTarget) {
    setCurrentTarget(target);
    setLedgerOpen(true);
    setSaveStatus(`Opened note for ${target.label}`);
  }

  function focusTarget(target: NoteTarget, nextTab?: string, updateHash = true) {
    if (updateHash) {
      window.history.replaceState(null, "", hashForTarget(target));
    }
    window.setTimeout(() => {
      const element = document.getElementById(domIdForTarget(target.key));
      if (!element) return;
      element.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      setHighlightedTargetKey(target.key);
    }, nextTab ? 180 : 60);
  }

  function handleNoteContext(event: React.MouseEvent<HTMLElement>, target: NoteTarget) {
    event.preventDefault();
    const menuWidth = 248;
    const menuHeight = 188;
    const x = Math.max(16, Math.min(event.clientX, window.innerWidth - menuWidth - 16));
    const y = Math.max(16, Math.min(event.clientY, window.innerHeight - menuHeight - 16));
    setContextMenu({ x, y, target });
  }

  async function copyTargetLink(target: NoteTarget) {
    try {
      const url = new URL(target.href, window.location.origin);
      url.hash = hashForTarget(target).replace(/^#/, "");
      await navigator.clipboard.writeText(url.toString());
      setSaveStatus(`Copied link for ${target.label}`);
    } catch (_error) {
      setSaveStatus(`Could not copy a link for ${target.label}`);
    }
  }

  async function askGuideAboutTarget(target: NoteTarget) {
    const prompt = `Help me with "${target.label}" on the ${page.title} page. Explain what it is, why it matters for this build, and navigate me if a different tab or page is the better operating surface.`;
    setContextMenu(null);
    setGuideOpen(true);
    focusTarget(target);
    if (!assistantSettings.apiKey) {
      setGuideDraft(prompt);
      setSaveStatus(`Prepared a guide prompt for ${target.label}`);
      return;
    }
    await sendGuideMessage(prompt);
  }

  function applyGuideAction(action: PendingGuideAction) {
    const route = action.route || `/${page.slug}`;
    const isSameRoute = route === `/${page.slug}`;
    const resolvedTab = action.tab || (action.noteTarget ? tabIdFromTarget(action.noteTarget, page.slug) : undefined);

    if (!isSameRoute) {
      window.sessionStorage.setItem(
        pendingGuideActionKey,
        JSON.stringify({ ...action, tab: resolvedTab })
      );
      router.push(route);
      return;
    }

    if (resolvedTab && page.tabs.some((tab) => tab.id === resolvedTab)) {
      setActiveTab(resolvedTab);
    }

    if (action.noteTarget) {
      openLedgerTarget(action.noteTarget);
      focusTarget(action.noteTarget, resolvedTab);
      return;
    }

    if (resolvedTab) {
      const target = tabTargets.find((entry) => entry.scope === `${page.slug}:${resolvedTab}`);
      if (target) {
        focusTarget(target, resolvedTab);
      }
      return;
    }

    focusTarget(pageTarget);
  }

  function jumpToTarget(target: NoteTarget) {
    setCommandOpen(false);
    setCommandQuery("");
    const resolvedTab = tabIdFromTarget(target, page.slug);
    if (resolvedTab && resolvedTab !== activeTab) {
      setActiveTab(resolvedTab);
    }
    focusTarget(target, resolvedTab);
  }

  function exportLedger() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            version: ledgerStore.version,
            exportedAt: new Date().toISOString(),
            activity: ledgerStore.activity,
            notes: ledgerStore.items
          },
          null,
          2
        )
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `project-site-ledger-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    const nextStore: LedgerStore = {
      version: ledgerStore.version,
      items: { ...ledgerStore.items },
      activity: [...ledgerStore.activity]
    };
    appendActivity(currentTarget || pageTarget, "ledger-exported", "Exported the architecture ledger.", nextStore);
    persistStore(nextStore);
    setSaveStatus("Ledger exported");
  }

  async function importLedgerBackup(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = sanitizeStore({
        version: parsed.version,
        items: parsed.notes || parsed.items || {},
        activity: parsed.activity || []
      });
      const mergedItems: Record<string, LedgerRecord> = { ...ledgerStore.items };

      Object.values(incoming.items).forEach((incomingRecord) => {
        const existing = mergedItems[incomingRecord.key];
        const incomingStamp = incomingRecord.updatedAt || incomingRecord.createdAt;
        const existingStamp = existing ? existing.updatedAt || existing.createdAt : "";
        if (!existing || incomingStamp >= existingStamp) {
          mergedItems[incomingRecord.key] = sanitizeRecord(incomingRecord);
        }
      });

      const nextStore = sanitizeStore({
        version: 3,
        items: mergedItems,
        activity: [
          {
            id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            type: "ledger-imported",
            label: "Architecture Ledger",
            key: pageTarget.key,
            href: pageTarget.href,
            detail: `Imported ledger backup from ${file.name}.`,
            at: new Date().toISOString(),
            sourcePage: "architecture-ledger"
          },
          ...incoming.activity,
          ...ledgerStore.activity
        ].slice(0, 240)
      });

      persistStore(nextStore);
      setSaveStatus(`Imported backup • ${file.name}`);
    } catch (error) {
      setSaveStatus(`Backup import failed: ${(error as Error).message}`);
    }
  }

  function collectNotesContext() {
    const records = Object.values(ledgerStore.items).filter(hasSavedContent).slice(0, 12);
    if (!records.length) return "No saved ledger notes yet.";
    return records
      .map((record) => {
        const meta = [
          record.meta.tags.length ? `Tags: ${record.meta.tags.join(", ")}` : "",
          `Priority: ${record.meta.importance}`,
          `Status: ${statusLabel(record.meta.changeStatus)}`,
          record.meta.backlinks.length ? `Backlinks: ${record.meta.backlinks.join(", ")}` : "",
          record.artifacts.length ? `Artifacts: ${record.artifacts.map((artifact) => artifact.name).join(", ")}` : ""
        ]
          .filter(Boolean)
          .join("\n");
        return `${record.label}\n${meta}\n${noteFields(record)}`;
      })
      .join("\n\n")
      .slice(0, 7000);
  }

  async function sendGuideMessage(inputOverride?: string) {
    const text = normalizeText(inputOverride ?? guideDraft);
    if (!text || guidePending) return;

    if (!assistantSettings.apiKey) {
      setGuideMessages((previous) => [
        ...previous,
        { role: "user", content: text },
        {
          role: "assistant",
          content: "Add your OpenRouter key in Settings first, then I can act as a live site liaison.",
          route: "/settings"
        }
      ]);
      setGuideDraft("");
      return;
    }

    setGuidePending(true);
    if (!inputOverride) {
      setGuideDraft("");
    }
    setGuideMessages((previous) => [...previous, { role: "user", content: text }]);

    const promptContext = `SITE MAP
${navigation
  .map((group) => {
    const primary = group.items.map((item) => `${item.label} -> /${item.slug}`).join(", ");
    const support = (group.supporting || [])
      .flatMap((subgroup) => subgroup.items.map((item) => `${item.label} -> /${item.slug}`))
      .join(", ");
    return `${group.title}: ${[primary, support].filter(Boolean).join(", ")}`;
  })
  .join("\n")}

CURRENT PAGE
${page.title}
${page.tagline}
Active tab: ${currentTab?.label || "None"}

DOM MAP
${buildGuideDomContext(page, currentTab?.id || activeTab)}

NOTE TARGETS
${availableGuideTargets.map((target) => `${target.key} | ${target.label}`).join("\n")}

LEDGER
${collectNotesContext()}`;

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${assistantSettings.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.href,
          "X-Title": "ProjectSite App"
        },
        body: JSON.stringify({
          model: assistantSettings.chatModel,
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content: `You are the ProjectSite liaison assistant.
Help the user navigate this architecture app, explain page meaning, and use saved ledger notes as context.
Be concise and practical.
Only suggest routes that exist in the site map.
When navigation is appropriate, you may end with one or more final lines formatted exactly like:
ROUTE: /slug
TAB: tab-id
NOTE: target-key
Custom instruction:
${assistantSettings.customInstruction}`
            },
            {
              role: "user",
              content: `${text}

Use this live site context:
${promptContext}`
            }
          ]
        })
      });

      const payload = await response.json();
      const rawContent =
        payload?.choices?.[0]?.message?.content ||
        "I did not get a usable response back from the model.";
      const route = rawContent.match(/(?:^|\n)ROUTE:\s*(\/[a-z0-9-]+)/i)?.[1];
      const tab = rawContent.match(/(?:^|\n)TAB:\s*([a-z0-9-]+)/i)?.[1];
      const noteKey = rawContent.match(/(?:^|\n)NOTE:\s*([^\n]+)/i)?.[1]?.trim();
      const noteTarget = noteKey ? guideTargetLookup[noteKey] : undefined;
      const content = rawContent
        .replace(/(?:^|\n)ROUTE:\s*\/[a-z0-9-]+/gi, "")
        .replace(/(?:^|\n)TAB:\s*[a-z0-9-]+/gi, "")
        .replace(/(?:^|\n)NOTE:\s*[^\n]+/gi, "")
        .trim();
      const nextMessage: GuideMessage = { role: "assistant", content, route, tab, noteTarget };
      setGuideMessages((previous) => [...previous, nextMessage]);
      if (route || tab || noteTarget) {
        applyGuideAction({ route, tab, noteTarget });
      }
    } catch (error) {
      setGuideMessages((previous) => [
        ...previous,
        { role: "assistant", content: `Guide request failed: ${(error as Error).message}` }
      ]);
    } finally {
      setGuidePending(false);
    }
  }

  return (
    <div className="site-shell">
      <aside className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <div className="eyebrow">
            <Sparkles />
            <span>{page.eyebrow}</span>
          </div>
          <div className="sidebar-title">{page.title}</div>
          <div className="sidebar-tagline">{page.tagline}</div>
          {!pageIsOnRail ? (
            <div className="sidebar-meta-note">This surface lives off-rail and stays reachable through links, notes, and Jump.</div>
          ) : null}
          <button
            type="button"
            className="rail-button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            aria-label={sidebarCollapsed ? "Expand rail" : "Collapse rail"}
            title={sidebarCollapsed ? "Expand rail" : "Collapse rail"}
          >
            {sidebarCollapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            <span className="rail-button-label">{sidebarCollapsed ? "Expand Rail" : "Collapse Rail"}</span>
          </button>
          <button
            type="button"
            className="support-button"
            onClick={() => setSupportOpen((value) => !value)}
            aria-expanded={supportOpen}
          >
            <PanelRightOpen />
            <span>{supportOpen ? "Hide System Notes" : "Show System Notes"}</span>
          </button>
          {page.supportText && supportOpen ? (
            <div className="support-panel">
              <div className="support-panel-title">{page.supportTitle}</div>
              <div className="support-panel-text">{page.supportText}</div>
              <div className="support-links">
                {(page.supportLinks || []).map((link) => {
                  const target = makeTarget("link", `support:${link.slug}`, link.label, `/${link.slug}`, page.slug);
                  return (
                    <Link
                      key={link.slug}
                      href={`/${link.slug}`}
                      id={domIdForTarget(target.key)}
                      data-note-key={target.key}
                      className={`support-chip noteable-surface ${hasSavedContent(recordForKey(target.key)) ? "has-note" : ""} ${highlightedTargetKey === target.key ? "targeted" : ""}`}
                      onContextMenu={(event) => handleNoteContext(event, target)}
                      title="Right-click to open notes"
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
        <nav className="sidebar-nav">
          {sidebarNavigation.map((group) => (
            <div key={group.title} className="nav-group">
              <div className="nav-group-title">{group.title}</div>
              <div className="nav-links">
                {group.items.map((item) => {
                  const target = makeTarget("link", `nav:${item.slug}`, item.label, `/${item.slug}`, page.slug);
                  const record = recordForKey(target.key);
                  return (
                    <div
                      key={item.slug}
                      id={domIdForTarget(target.key)}
                      data-note-key={target.key}
                      className={`nav-link-row noteable-surface ${page.slug === item.slug ? "current" : ""} ${hasSavedContent(record) ? "has-note" : ""} ${highlightedTargetKey === target.key ? "targeted" : ""}`}
                      onContextMenu={(event) => handleNoteContext(event, target)}
                      title="Right-click to open notes"
                    >
                      <Link href={`/${item.slug}`} className="nav-link">
                        <IconFor name={item.icon} className="nav-icon" />
                        <span>{item.label}</span>
                      </Link>
                    </div>
                  );
                })}
              </div>
              {(group.supporting || []).map((subgroup) => (
                <div key={subgroup.title} className="nav-subgroup">
                  <div className="nav-subgroup-title">{subgroup.title}</div>
                  <div className="nav-links">
                    {subgroup.items.map((item) => {
                      const target = makeTarget("link", `nav:${item.slug}`, item.label, `/${item.slug}`, page.slug);
                      const record = recordForKey(target.key);
                      return (
                        <div
                          key={item.slug}
                          id={domIdForTarget(target.key)}
                          data-note-key={target.key}
                          className={`nav-link-row secondary noteable-surface ${page.slug === item.slug ? "current" : ""} ${hasSavedContent(record) ? "has-note" : ""} ${highlightedTargetKey === target.key ? "targeted" : ""}`}
                          onContextMenu={(event) => handleNoteContext(event, target)}
                          title="Right-click to open notes"
                        >
                          <Link href={`/${item.slug}`} className="nav-link">
                            <IconFor name={item.icon} className="nav-icon" />
                            <span>{item.label}</span>
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="main-shell">
        <header className="top-bar">
          <div>
            <div
              id={domIdForTarget(pageTarget.key)}
              data-note-key={pageTarget.key}
              className={`page-title-row noteable-surface ${hasSavedContent(recordForKey(pageTarget.key)) ? "has-note" : ""} ${highlightedTargetKey === pageTarget.key ? "targeted" : ""}`}
              onContextMenu={(event) => handleNoteContext(event, pageTarget)}
              title="Right-click to open notes"
            >
              <h1 className="page-title">{page.title}</h1>
            </div>
            <p className="page-subtitle">{page.tagline}</p>
          </div>
          <div className="top-actions">
            <div className="context-hint">Right-click anything important for notes, guide help, or deep links</div>
            <button type="button" className="action-button jump-button" onClick={() => setCommandOpen(true)}>
              <Search />
              <span>Jump</span>
              <small>Cmd/Ctrl+K</small>
            </button>
            <div className="metrics-row">
              {page.metrics.map((metric) => (
                <div key={metric.label} className="metric-card">
                  <div className="metric-value">{metric.value}</div>
                  <div className="metric-label">{metric.label}</div>
                </div>
              ))}
            </div>
          </div>
        </header>

        <div className="tabs-row">
          {page.tabs.map((tab) => {
            const target = makeTarget("tab", `${page.slug}:${tab.id}`, tab.label, `/${page.slug}`, page.slug);
            const record = recordForKey(target.key);
            return (
              <div
                key={tab.id}
                id={domIdForTarget(target.key)}
                data-note-key={target.key}
                className={`tab-chip noteable-surface ${activeTab === tab.id ? "active" : ""} ${hasSavedContent(record) ? "has-note" : ""} ${highlightedTargetKey === target.key ? "targeted" : ""}`}
                onContextMenu={(event) => handleNoteContext(event, target)}
                title="Right-click to open notes"
              >
                <button type="button" className="tab-button" onClick={() => setActiveTab(tab.id)}>
                  {tab.label}
                </button>
              </div>
            );
          })}
        </div>

        <section className="content-shell">
          <section
            id={`${domIdForTarget(pageTarget.key)}-hero`}
            data-note-key={pageTarget.key}
            className={`hero-panel noteable-surface ${hasSavedContent(recordForKey(pageTarget.key)) ? "has-note" : ""} ${highlightedTargetKey === pageTarget.key ? "targeted" : ""}`}
            onContextMenu={(event) => handleNoteContext(event, pageTarget)}
            title="Right-click to open page notes"
          >
            <div className="hero-grid">
              <div>
                <div className="hero-kicker">
                  <Sparkles />
                  <span>{page.eyebrow}</span>
                </div>
                <h2 className="hero-title">{page.heroTitle}</h2>
                <p className="hero-text">{page.heroText}</p>
              </div>
              <div className="hero-notes">
                {page.heroNotes.map((note) => (
                  <div key={note.label} className="hero-note">
                    <div className="hero-note-label">{note.label}</div>
                    <div className="hero-note-text">{note.text}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="shortcut-strip">
            <div className="shortcut-label">Related</div>
            <div className="shortcut-links">
              {page.shortcuts.map((shortcut) => {
                const target = makeTarget("link", `shortcut:${shortcut.slug}`, shortcut.label, `/${shortcut.slug}`, page.slug);
                return (
                  <div
                    key={shortcut.slug}
                    id={domIdForTarget(target.key)}
                    data-note-key={target.key}
                    className={`shortcut-link-row noteable-surface ${hasSavedContent(recordForKey(target.key)) ? "has-note" : ""} ${highlightedTargetKey === target.key ? "targeted" : ""}`}
                    onContextMenu={(event) => handleNoteContext(event, target)}
                    title="Right-click to open notes"
                  >
                    <Link href={`/${shortcut.slug}`} className="shortcut-chip">
                      {shortcut.label}
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>

          {!page.ported && page.legacyPath ? (
            <section className="migration-banner">
              <div className="migration-title">Legacy source still exists</div>
              <div className="migration-text">{page.legacyPath}</div>
            </section>
          ) : null}

          <section className="tab-panel">
            {currentTab ? (
              <BlockRenderer
                page={page}
                tab={currentTab}
                blocks={currentTab.blocks}
                handleNoteContext={handleNoteContext}
                highlightedTargetKey={highlightedTargetKey}
                recordForKey={recordForKey}
              />
            ) : null}
            {page.slug === "architecture-ledger" ? (
              <section className="ledger-dashboard">
                <div className="stats-grid">
                  <article className="stat-card">
                    <div className="stat-value">{savedRecords.length}</div>
                    <div className="stat-label">Saved Notes</div>
                    <p>Pages, tabs, sections, and linked notes with actual captured architecture context.</p>
                  </article>
                  <article className="stat-card">
                    <div className="stat-value">{incomingChangeCount}</div>
                    <div className="stat-label">Live Change Pressure</div>
                    <p>Items marked incoming, in progress, blocked, or ready for review.</p>
                  </article>
                  <article className="stat-card">
                    <div className="stat-value">{criticalCount}</div>
                    <div className="stat-label">Critical Focus</div>
                    <p>High-importance or blocked items that deserve immediate attention.</p>
                  </article>
                  <article className="stat-card">
                    <div className="stat-value">{artifactCount}</div>
                    <div className="stat-label">Imported Artifacts</div>
                    <p>Supporting files already tied back to notes in the ledger.</p>
                  </article>
                </div>

                <section className="panel-card">
                  <div className="panel-title-row">
                    <div>
                      <div className="panel-title">Ledger Search</div>
                      <div className="panel-subtitle">Search notes, tags, text snippets, and imported file excerpts</div>
                    </div>
                    <div className="ledger-toolbar">
                      <button
                        type="button"
                        className="action-button"
                        onClick={() => backupInputRef.current?.click()}
                      >
                        Restore Backup
                      </button>
                      <button type="button" className="action-button" onClick={exportLedger}>
                        Export Backup
                      </button>
                      <div className="score-pill">{filteredLedgerRecords.length} matches</div>
                    </div>
                  </div>
                  <div className="filter-grid">
                    <label className="field field-wide">
                      <span>Search Query</span>
                      <input
                        value={ledgerQuery}
                        onChange={(event) => setLedgerQuery(event.target.value)}
                        placeholder="Search notes, tags, fields, file names, or source pages..."
                      />
                    </label>
                    <label className="field">
                      <span>Status</span>
                      <select value={ledgerStatusFilter} onChange={(event) => setLedgerStatusFilter(event.target.value)}>
                        <option value="all">All statuses</option>
                        {changeStatusOptions.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Minimum Importance</span>
                      <select
                        value={ledgerImportanceFilter}
                        onChange={(event) => setLedgerImportanceFilter(event.target.value)}
                      >
                        <option value="1">1 and up</option>
                        <option value="2">2 and up</option>
                        <option value="3">3 and up</option>
                        <option value="4">4 and up</option>
                        <option value="5">5 only</option>
                      </select>
                    </label>
                  </div>
                </section>

                {activeTab === "overview" ? (
                  <div className="workbench-grid columns-2">
                    <section className="panel-card">
                      <div className="panel-title-row">
                        <div className="panel-title">Best Matches</div>
                        <div className="panel-subtitle">Search results</div>
                      </div>
                      <div className="stack-list">
                        {filteredLedgerRecords.slice(0, 10).map((record) => (
                          <button key={record.key} type="button" className="stack-item" onClick={() => openLedgerRecord(record)}>
                            <span>
                              <strong>{record.label}</strong>
                              <small>
                                {statusLabel(record.meta.changeStatus)} • P{record.meta.importance} • {record.sourcePage}
                              </small>
                            </span>
                            <span>Score {recordPriorityScore(record)}</span>
                          </button>
                        ))}
                        {filteredLedgerRecords.length === 0 ? (
                          <div className="empty-state">No notes match the current filters yet.</div>
                        ) : null}
                      </div>
                    </section>

                    <section className="panel-card">
                      <div className="panel-title-row">
                        <div className="panel-title">Top Tags</div>
                        <div className="panel-subtitle">Repeated language</div>
                      </div>
                      <div className="chip-list">
                        {topTags.map(([tag, count]) => (
                          <button
                            key={tag}
                            type="button"
                            className="chip interactive"
                            onClick={() => {
                              setLedgerQuery(tag);
                              setLedgerStatusFilter("all");
                              setLedgerImportanceFilter("1");
                            }}
                          >
                            #{tag} ({count})
                          </button>
                        ))}
                        {topTags.length === 0 ? <div className="empty-state">No tags have been saved yet.</div> : null}
                      </div>
                    </section>

                    <section className="panel-card">
                      <div className="panel-title-row">
                        <div className="panel-title">Priority Queue</div>
                        <div className="panel-subtitle">Ranked by importance and pressure</div>
                      </div>
                      <div className="stack-list">
                        {priorityQueue.map((record) => (
                          <button key={record.key} type="button" className="stack-item" onClick={() => openLedgerRecord(record)}>
                            <span>
                              <strong>{record.label}</strong>
                              <small>
                                {statusLabel(record.meta.changeStatus)} • {record.meta.tags.slice(0, 2).join(", ") || "No tags"}
                              </small>
                            </span>
                            <span>Score {recordPriorityScore(record)}</span>
                          </button>
                        ))}
                      </div>
                    </section>

                    <section className="panel-card">
                      <div className="panel-title-row">
                        <div className="panel-title">Recent Activity</div>
                        <div className="panel-subtitle">Whole site</div>
                      </div>
                      <div className="stack-list">
                        {ledgerStore.activity.slice(0, 10).map((entry) => (
                          <div key={entry.id} className="activity-item">
                            <div>
                              <strong>{entry.label}</strong>
                              <p>{entry.detail}</p>
                            </div>
                            <small>{formatTimestamp(entry.at)}</small>
                          </div>
                        ))}
                        {ledgerStore.activity.length === 0 ? <div className="empty-state">No ledger activity yet.</div> : null}
                      </div>
                    </section>
                  </div>
                ) : null}

                {activeTab === "queue" ? (
                  <div className="workbench-grid columns-2">
                    <section className="panel-card">
                      <div className="panel-title-row">
                        <div className="panel-title">Change Queue</div>
                        <div className="score-pill">{changeQueue.length} active items</div>
                      </div>
                      <div className="stack-list">
                        {changeQueue.map((record) => (
                          <button key={record.key} type="button" className="stack-item" onClick={() => openLedgerRecord(record)}>
                            <span>
                              <strong>{record.label}</strong>
                              <small>
                                {statusLabel(record.meta.changeStatus)} • P{record.meta.importance}
                              </small>
                            </span>
                            <span>{record.sourcePage}</span>
                          </button>
                        ))}
                        {changeQueue.length === 0 ? <div className="empty-state">No active change pressure is logged yet.</div> : null}
                      </div>
                    </section>

                    <section className="panel-card">
                      <div className="panel-title-row">
                        <div className="panel-title">Filtered Focus</div>
                        <div className="panel-subtitle">Current search + filters</div>
                      </div>
                      <div className="stack-list">
                        {filteredLedgerRecords.slice(0, 12).map((record) => (
                          <button key={record.key} type="button" className="stack-item" onClick={() => openLedgerRecord(record)}>
                            <span>
                              <strong>{record.label}</strong>
                              <small>{record.meta.tags.join(", ") || "No tags"}</small>
                            </span>
                            <span>{statusLabel(record.meta.changeStatus)}</span>
                          </button>
                        ))}
                        {filteredLedgerRecords.length === 0 ? (
                          <div className="empty-state">Nothing in the queue matches the current filters.</div>
                        ) : null}
                      </div>
                    </section>
                  </div>
                ) : null}

                {activeTab === "focus-board" ? (
                  <div className="focus-board">
                    <section className="panel-card executive-brief">
                      <div className="panel-title-row">
                        <div className="panel-title">Executive Brief</div>
                        <div className="score-pill">Live read</div>
                      </div>
                      <div className="brief-list">
                        {executiveBrief.map((item) => (
                          <div key={item} className="brief-item">
                            {item}
                          </div>
                        ))}
                      </div>
                    </section>

                    <div className="status-board">
                      {statusBoard.map((lane) => (
                        <section key={lane.key} className="panel-card status-lane">
                          <div className="panel-title-row">
                            <div className="panel-title">{lane.label}</div>
                            <div className="panel-subtitle">{lane.items.length} items</div>
                          </div>
                          <div className="stack-list">
                            {lane.items.slice(0, 6).map((record) => (
                              <button key={record.key} type="button" className="stack-item" onClick={() => openLedgerRecord(record)}>
                                <span>
                                  <strong>{record.label}</strong>
                                  <small>{record.sourcePage}</small>
                                </span>
                                <span>P{record.meta.importance}</span>
                              </button>
                            ))}
                            {lane.items.length === 0 ? <div className="empty-state">Nothing here right now.</div> : null}
                          </div>
                        </section>
                      ))}
                    </div>

                    <div className="workbench-grid columns-2">
                      <section className="panel-card">
                        <div className="panel-title-row">
                          <div className="panel-title">Page Pressure</div>
                          <div className="panel-subtitle">Where the architecture is hottest</div>
                        </div>
                        <div className="stack-list">
                          {pagePressure.map((pageSummary) => (
                            <button
                              key={pageSummary.slug}
                              type="button"
                              className="stack-item"
                              onClick={() => router.push(`/${pageSummary.slug}`)}
                            >
                              <span>
                                <strong>{pageSummary.slug}</strong>
                                <small>
                                  {pageSummary.noteCount} notes • {pageSummary.activeChanges} active changes • {pageSummary.critical} critical
                                </small>
                              </span>
                              <span>Score {pageSummary.pressure}</span>
                            </button>
                          ))}
                          {pagePressure.length === 0 ? <div className="empty-state">No page pressure yet.</div> : null}
                        </div>
                      </section>

                      <section className="panel-card">
                        <div className="panel-title-row">
                          <div className="panel-title">Next Moves Queue</div>
                          <div className="panel-subtitle">Pulled from note fields</div>
                        </div>
                        <div className="stack-list">
                          {nextMovesQueue.map(({ record, nextMove }) => (
                            <button key={record.key} type="button" className="stack-item" onClick={() => openLedgerRecord(record)}>
                              <span>
                                <strong>{record.label}</strong>
                                <small>{nextMove}</small>
                              </span>
                              <span>{statusLabel(record.meta.changeStatus)}</span>
                            </button>
                          ))}
                          {nextMovesQueue.length === 0 ? (
                            <div className="empty-state">No explicit next moves have been captured yet.</div>
                          ) : null}
                        </div>
                      </section>
                    </div>
                  </div>
                ) : null}

                {activeTab === "artifacts" ? (
                  <div className="workbench-grid columns-2">
                    <section className="panel-card">
                      <div className="panel-title-row">
                        <div className="panel-title">Recent Artifacts</div>
                        <div className="panel-subtitle">Attached files across the site</div>
                      </div>
                      <div className="stack-list">
                        {recentArtifacts.map(({ artifact, record }) => (
                          <div key={artifact.id} className="artifact-item">
                            <div>
                              <strong>{artifact.name}</strong>
                              <small>
                                {record.label} • {humanFileSize(artifact.size)}
                                {artifact.pageCount ? ` • ${artifact.pageCount} pages` : ""}
                              </small>
                              {artifact.excerpt ? <p>{artifact.excerpt}</p> : null}
                              {artifact.searchText ? <small className="artifact-hint">Searchable text captured</small> : null}
                            </div>
                            <div className="artifact-actions">
                              <button type="button" className="action-button" onClick={() => openArtifact(artifact.id)}>
                                Open
                              </button>
                              <button type="button" className="action-button ghost" onClick={() => openLedgerRecord(record)}>
                                Note
                              </button>
                            </div>
                          </div>
                        ))}
                        {recentArtifacts.length === 0 ? <div className="empty-state">No imported artifacts yet.</div> : null}
                      </div>
                    </section>

                    <section className="panel-card">
                      <div className="panel-title-row">
                        <div className="panel-title">Notes With Artifacts</div>
                        <div className="panel-subtitle">Where supporting docs already exist</div>
                      </div>
                      <div className="stack-list">
                        {savedRecords
                          .filter((record) => record.artifacts.length > 0)
                          .slice(0, 12)
                          .map((record) => (
                            <button key={record.key} type="button" className="stack-item" onClick={() => openLedgerRecord(record)}>
                              <span>
                                <strong>{record.label}</strong>
                                <small>{record.artifacts.map((artifact) => artifact.name).join(", ")}</small>
                              </span>
                              <span>{record.artifacts.length} files</span>
                            </button>
                          ))}
                        {savedRecords.every((record) => record.artifacts.length === 0) ? (
                          <div className="empty-state">No notes have imported files yet.</div>
                        ) : null}
                      </div>
                    </section>
                  </div>
                ) : null}
              </section>
            ) : null}
            {page.slug === "settings" ? (
              <SettingsWorkbench settings={assistantSettings} onChange={setAssistantSettings} />
            ) : null}
          </section>
        </section>
      </main>

      <input
        ref={backupInputRef}
        type="file"
        hidden
        accept="application/json,.json"
        onChange={(event) => {
          void importLedgerBackup(event.target.files);
          event.target.value = "";
        }}
      />

      <button type="button" className="fab fab-ledger" onClick={() => openLedgerTarget(pageTarget)}>
        <NotebookPen />
        <span>Ledger</span>
      </button>

      <button type="button" className="fab fab-guide" onClick={() => setGuideOpen(true)}>
        <Bot />
        <span>Guide</span>
      </button>

      {ledgerOpen ? (
        <div className="drawer-scrim" onClick={() => setLedgerOpen(false)}>
          <aside className="drawer-panel" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <div className="drawer-kicker">Architecture Ledger</div>
                <div className="drawer-title">{currentTarget?.label || page.title}</div>
                <div className="drawer-meta">
                  {currentTarget ? describeTarget(currentTarget.kind) : "Page Note"}
                  {currentRecord ? ` • ${statusLabel(currentRecord.meta.changeStatus)} • P${currentRecord.meta.importance}` : ""}
                </div>
              </div>
              <div className="drawer-actions">
                <button type="button" className="action-button" onClick={exportLedger}>
                  Export
                </button>
                <button type="button" className="action-button ghost" onClick={() => setLedgerOpen(false)}>
                  <X />
                </button>
              </div>
            </div>

            <div className="drawer-body">
              <section className="panel-card">
                <div className="panel-title-row">
                  <div className="panel-title">Priority Queue</div>
                  <div className="score-pill">Top items</div>
                </div>
                <div className="stack-list">
                  {priorityQueue.map((record) => (
                    <button
                      key={record.key}
                      type="button"
                      className="stack-item"
                      onClick={() =>
                        openLedgerTarget(makeTarget(record.kind, record.scope, record.label, record.href, record.sourcePage))
                      }
                    >
                      <span>
                        <strong>{record.label}</strong>
                        <small>
                          {statusLabel(record.meta.changeStatus)} • P{record.meta.importance}
                        </small>
                      </span>
                      <span>Score {recordPriorityScore(record)}</span>
                    </button>
                  ))}
                  {priorityQueue.length === 0 ? <div className="empty-state">No saved notes are ranked yet.</div> : null}
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-title-row">
                  <div className="panel-title">Ledger Metadata</div>
                  <div className="score-pill">Score {currentRecord ? recordPriorityScore(currentRecord) : 0}</div>
                </div>
                <div className="form-grid">
                  <label className="field">
                    <span>Tags</span>
                    <input
                      value={currentRecord?.meta.tags.join(", ") || ""}
                      onChange={(event) =>
                        updateRecord((record) => {
                          record.meta.tags = parseDelimitedList(event.target.value);
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Importance</span>
                    <select
                      value={String(currentRecord?.meta.importance || 3)}
                      onChange={(event) =>
                        updateRecord((record) => {
                          record.meta.importance = Number(event.target.value);
                        })
                      }
                    >
                      <option value="1">1 • Low</option>
                      <option value="2">2 • Light</option>
                      <option value="3">3 • Standard</option>
                      <option value="4">4 • High</option>
                      <option value="5">5 • Critical</option>
                    </select>
                  </label>
                  <label className="field field-wide">
                    <span>Incoming Change Status</span>
                    <select
                      value={currentRecord?.meta.changeStatus || "stable"}
                      onChange={(event) =>
                        updateRecord((record) => {
                          record.meta.changeStatus = event.target.value;
                        })
                      }
                    >
                      {changeStatusOptions.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field field-wide">
                    <span>Backlinks</span>
                    <textarea
                      rows={4}
                      value={currentRecord?.meta.backlinks.join("\n") || ""}
                      onChange={(event) =>
                        updateRecord((record) => {
                          record.meta.backlinks = parseDelimitedList(event.target.value);
                        })
                      }
                    />
                  </label>
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-title-row">
                  <div className="panel-title">Current Note</div>
                  <div className="panel-subtitle">{saveStatus}</div>
                </div>
                <div className="form-stack">
                  {[
                    ["What This Is", "whatItIs"],
                    ["What It Means For Us", "whyItMatters"],
                    ["Troubleshooting & History", "troubleshooting"],
                    ["API Keys & Access", "keysAndAccess"],
                    ["Automation Ideas", "automationIdeas"],
                    ["Next Moves", "nextMoves"]
                  ].map(([label, key]) => (
                    <label key={key} className="field field-wide">
                      <span>{label}</span>
                      <textarea
                        rows={4}
                        value={currentRecord?.fields[key as keyof LedgerFields] || ""}
                        onChange={(event) =>
                          updateRecord((record) => {
                            record.fields[key as keyof LedgerFields] = event.target.value;
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-title-row">
                  <div className="panel-title">Ledger Files</div>
                  <button type="button" className="action-button" onClick={() => artifactInputRef.current?.click()}>
                    Import Files
                  </button>
                </div>
                <input
                  ref={artifactInputRef}
                  type="file"
                  hidden
                  accept=".txt,.md,.py,.pdf,application/pdf,text/plain,text/markdown,text/x-python"
                  multiple
                  onChange={(event) => {
                    importArtifacts(event.target.files);
                    event.target.value = "";
                  }}
                />
                <div className="stack-list">
                  {(currentRecord?.artifacts || []).map((artifact) => (
                    <div key={artifact.id} className="artifact-item">
                      <div>
                        <strong>{artifact.name}</strong>
                        <small>
                          {(artifact.ext || artifact.type || "file").toUpperCase()} • {humanFileSize(artifact.size)}
                          {artifact.pageCount ? ` • ${artifact.pageCount} pages` : ""}
                        </small>
                        {artifact.excerpt ? <p>{artifact.excerpt}</p> : null}
                        {artifact.searchText ? <small className="artifact-hint">Searchable text captured</small> : null}
                      </div>
                      <div className="artifact-actions">
                        <button type="button" className="action-button" onClick={() => openArtifact(artifact.id)}>
                          Open
                        </button>
                        <button type="button" className="action-button ghost" onClick={() => removeArtifact(artifact.id)}>
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                  {currentRecord && currentRecord.artifacts.length === 0 ? (
                    <div className="empty-state">No imported files on this note yet.</div>
                  ) : null}
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-title-row">
                  <div className="panel-title">Note History</div>
                  <div className="panel-subtitle">{currentRecord?.history.length || 0} snapshots</div>
                </div>
                <div className="stack-list">
                  {(currentRecord?.history || []).slice(0, 8).map((snapshot) => (
                    <div key={snapshot.id} className="activity-item">
                      <div>
                        <strong>{snapshot.summary}</strong>
                        <p>
                          {statusLabel(snapshot.meta.changeStatus)} • P{snapshot.meta.importance} • {snapshot.artifactCount} artifacts
                        </p>
                      </div>
                      <small>{formatTimestamp(snapshot.at)}</small>
                    </div>
                  ))}
                  {currentRecord && currentRecord.history.length === 0 ? (
                    <div className="empty-state">No note history yet. Edits will start building a trail here.</div>
                  ) : null}
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-title-row">
                  <div className="panel-title">Linked Context</div>
                  <div className="panel-subtitle">Explicit and reverse links</div>
                </div>
                <div className="links-grid">
                  <div>
                    <div className="link-column-title">Backlinks</div>
                    <div className="chip-list">
                      {(currentRecord?.meta.backlinks || []).map((link) => (
                        <span key={link} className="chip">
                          {link}
                        </span>
                      ))}
                      {currentRecord && currentRecord.meta.backlinks.length === 0 ? (
                        <div className="empty-state">No explicit backlinks yet.</div>
                      ) : null}
                    </div>
                  </div>
                  <div>
                    <div className="link-column-title">Links Back Here</div>
                    <div className="chip-list">
                      {reverseLinks.map((record) => (
                        <button
                          key={record.key}
                          type="button"
                          className="chip interactive"
                          onClick={() =>
                            openLedgerTarget(makeTarget(record.kind, record.scope, record.label, record.href, record.sourcePage))
                          }
                        >
                          {record.label}
                        </button>
                      ))}
                      {currentRecord && reverseLinks.length === 0 ? (
                        <div className="empty-state">Nothing links back here yet.</div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-title-row">
                  <div className="panel-title">Saved On This Page</div>
                  <div className="panel-subtitle">{pageNotes.length} notes</div>
                </div>
                <div className="stack-list">
                  {pageNotes.map((record) => (
                    <button
                      key={record.key}
                      type="button"
                      className="stack-item"
                      onClick={() =>
                        openLedgerTarget(makeTarget(record.kind, record.scope, record.label, record.href, record.sourcePage))
                      }
                    >
                      <span>
                        <strong>{record.label}</strong>
                        <small>{describeTarget(record.kind)}</small>
                      </span>
                      <span>{formatTimestamp(record.updatedAt || record.createdAt)}</span>
                    </button>
                  ))}
                  {pageNotes.length === 0 ? <div className="empty-state">No saved notes on this page yet.</div> : null}
                </div>
              </section>

              <section className="panel-card">
                <div className="panel-title-row">
                  <div className="panel-title">Recent Ledger Activity</div>
                  <div className="panel-subtitle">Whole site</div>
                </div>
                <div className="stack-list">
                  {ledgerStore.activity.slice(0, 10).map((entry) => (
                    <div key={entry.id} className="activity-item">
                      <div>
                        <strong>{entry.label}</strong>
                        <p>{entry.detail}</p>
                      </div>
                      <small>{formatTimestamp(entry.at)}</small>
                    </div>
                  ))}
                  {ledgerStore.activity.length === 0 ? <div className="empty-state">No ledger activity yet.</div> : null}
                </div>
              </section>
            </div>

            <div className="drawer-footer">
              <div className="panel-subtitle">{saveStatus}</div>
              <div className="drawer-footer-actions">
                <button type="button" className="action-button" onClick={() => backupInputRef.current?.click()}>
                  Restore Backup
                </button>
                <button type="button" className="action-button ghost" onClick={removeCurrentRecord}>
                  Clear This Note
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      {guideOpen ? (
        <div className="drawer-scrim" onClick={() => setGuideOpen(false)}>
          <aside className="guide-panel" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <div className="drawer-kicker">Site Liaison</div>
                <div className="drawer-title">ProjectSite Guide</div>
                <div className="drawer-meta">Model: {assistantSettings.chatModel}</div>
              </div>
              <div className="drawer-actions">
                <button type="button" className="action-button" onClick={() => router.push("/settings")}>
                  Settings
                </button>
                <button type="button" className="action-button ghost" onClick={() => setGuideOpen(false)}>
                  <X />
                </button>
              </div>
            </div>
            <div className="guide-context-strip">
              Current page, active tab, and saved ledger notes are injected into every request.
            </div>
            <div className="guide-messages">
              {guideMessages.map((message, index) => (
                <article key={`${message.role}-${index}`} className={`guide-message ${message.role}`}>
                  <div className="guide-message-label">{message.role === "assistant" ? "Liaison" : "You"}</div>
                  <div className="guide-message-body">
                    {message.role === "assistant" ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          a: ({ href, children }) => (
                            <a href={href} target="_blank" rel="noreferrer" className="guide-link">
                              {children}
                            </a>
                          )
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    ) : (
                      <p>{message.content}</p>
                    )}
                    {message.route ? (
                      <button type="button" className="action-button" onClick={() => applyGuideAction({ route: message.route, tab: message.tab, noteTarget: message.noteTarget })}>
                        Open {message.route}
                      </button>
                    ) : null}
                    {message.tab ? (
                      <button type="button" className="action-button" onClick={() => applyGuideAction({ route: message.route, tab: message.tab, noteTarget: message.noteTarget })}>
                        Open Tab {message.tab}
                      </button>
                    ) : null}
                    {message.noteTarget ? (
                      <button type="button" className="action-button" onClick={() => applyGuideAction({ route: message.route, tab: message.tab, noteTarget: message.noteTarget })}>
                        Open Note {message.noteTarget.label}
                      </button>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
            <div className="guide-footer">
              <textarea
                value={guideDraft}
                onChange={(event) => setGuideDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendGuideMessage();
                  }
                }}
                placeholder="Ask where something lives, what a page means, or what the ledger says..."
              />
              <button type="button" className="guide-send" disabled={guidePending} onClick={() => void sendGuideMessage()}>
                {guidePending ? "Thinking..." : "Send"}
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {contextMenu ? (
        <div className="context-menu-layer">
          <div
            className="context-menu"
            style={{ left: contextMenu.x, top: contextMenu.y }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="context-menu-kicker">{describeTarget(contextMenu.target.kind)}</div>
            <div className="context-menu-title">{contextMenu.target.label}</div>
            <button
              type="button"
              className="context-menu-action"
              onClick={() => {
                setContextMenu(null);
                openLedgerTarget(contextMenu.target);
                focusTarget(contextMenu.target);
              }}
            >
              Open Note
            </button>
            <button
              type="button"
              className="context-menu-action"
              onClick={() => void askGuideAboutTarget(contextMenu.target)}
            >
              Ask Guide About This
            </button>
            <button
              type="button"
              className="context-menu-action"
              onClick={() => {
                setContextMenu(null);
                void copyTargetLink(contextMenu.target);
              }}
            >
              Copy Deep Link
            </button>
          </div>
        </div>
      ) : null}

      {commandOpen ? (
        <div className="drawer-scrim jump-scrim" onClick={() => setCommandOpen(false)}>
          <aside className="jump-panel" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <div className="drawer-kicker">Global Jump</div>
                <div className="drawer-title">Pages, notes, and architecture context</div>
                <div className="drawer-meta">Use Cmd/Ctrl+K anywhere in the app.</div>
              </div>
              <div className="drawer-actions">
                <button type="button" className="action-button ghost" onClick={() => setCommandOpen(false)}>
                  <X />
                </button>
              </div>
            </div>
            <div className="drawer-body">
              <label className="field field-wide">
                <span>Search</span>
                <input
                  autoFocus
                  value={commandQuery}
                  onChange={(event) => setCommandQuery(event.target.value)}
                  placeholder="Jump to pages, notes, tags, files, or source pages..."
                />
              </label>
              <div className="jump-layout">
                <section className="panel-card jump-section">
                  <div className="panel-title-row">
                    <div className="panel-title">Pages</div>
                    <div className="panel-subtitle">{jumpPageResults.length} matches</div>
                  </div>
                  <div className="stack-list">
                    {jumpPageResults.map((item) => (
                      <button
                        key={item.slug}
                        type="button"
                        className="stack-item"
                        onClick={() => {
                          setCommandOpen(false);
                          setCommandQuery("");
                          router.push(`/${item.slug}`);
                        }}
                      >
                        <span>
                          <strong>{item.label}</strong>
                          <small>{item.bucket}</small>
                        </span>
                        <span>/{item.slug}</span>
                      </button>
                    ))}
                    {jumpPageResults.length === 0 ? <div className="empty-state">No pages match that query.</div> : null}
                  </div>
                </section>

                <section className="panel-card jump-section">
                  <div className="panel-title-row">
                    <div className="panel-title">This Page</div>
                    <div className="panel-subtitle">{jumpStructureResults.length} targets</div>
                  </div>
                  <div className="stack-list">
                    {jumpStructureResults.map((target) => (
                      <button
                        key={target.key}
                        type="button"
                        className="stack-item"
                        onClick={() => jumpToTarget(target)}
                      >
                        <span>
                          <strong>{target.label}</strong>
                          <small>{describeTarget(target.kind)}</small>
                        </span>
                        <span>{tabIdFromTarget(target, page.slug) || page.slug}</span>
                      </button>
                    ))}
                    {jumpStructureResults.length === 0 ? (
                      <div className="empty-state">No tabs or sections on this page match that query.</div>
                    ) : null}
                  </div>
                </section>

                <section className="panel-card jump-section">
                  <div className="panel-title-row">
                    <div className="panel-title">Notes</div>
                    <div className="panel-subtitle">{jumpNoteResults.length} matches</div>
                  </div>
                  <div className="stack-list">
                    {jumpNoteResults.map((record) => (
                      <button
                        key={record.key}
                        type="button"
                        className="stack-item"
                        onClick={() => {
                          setCommandOpen(false);
                          setCommandQuery("");
                          openLedgerRecord(record);
                        }}
                      >
                        <span>
                          <strong>{record.label}</strong>
                          <small>
                            {record.sourcePage} • {statusLabel(record.meta.changeStatus)}
                          </small>
                        </span>
                        <span>P{record.meta.importance}</span>
                      </button>
                    ))}
                    {jumpNoteResults.length === 0 ? <div className="empty-state">No saved notes match that query.</div> : null}
                  </div>
                </section>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
