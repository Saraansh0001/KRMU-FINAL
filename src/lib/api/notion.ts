// Notion API Service Layer
// Fetches pages, databases, and content from Notion workspaces

const NOTION_API_BASE = "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";

interface NotionHeaders {
  [key: string]: string;
  Authorization: string;
  "Notion-Version": string;
  "Content-Type": string;
}

function getHeaders(token: string): NotionHeaders {
  return {
    Authorization: `Bearer ${token}`,
    "Notion-Version": NOTION_VERSION,
    "Content-Type": "application/json",
  };
}

// ============ Types ============

export interface NotionPage {
  id: string;
  object: "page";
  created_time: string;
  last_edited_time: string;
  url: string;
  properties: Record<string, NotionProperty>;
  parent: { type: string; database_id?: string; page_id?: string };
}

export interface NotionDatabase {
  id: string;
  object: "database";
  title: NotionRichText[];
  description: NotionRichText[];
  created_time: string;
  last_edited_time: string;
  url: string;
  properties: Record<string, { id: string; type: string; name: string }>;
}

export interface NotionRichText {
  type: string;
  text?: { content: string; link: string | null };
  plain_text: string;
  annotations?: {
    bold: boolean;
    italic: boolean;
    code: boolean;
  };
}

export interface NotionProperty {
  id: string;
  type: string;
  title?: NotionRichText[];
  rich_text?: NotionRichText[];
  select?: { name: string; color: string } | null;
  multi_select?: { name: string; color: string }[];
  date?: { start: string; end: string | null } | null;
  url?: string | null;
  number?: number | null;
  checkbox?: boolean;
  status?: { name: string; color: string } | null;
}

export interface NotionBlock {
  id: string;
  type: string;
  has_children: boolean;
  paragraph?: { rich_text: NotionRichText[] };
  heading_1?: { rich_text: NotionRichText[] };
  heading_2?: { rich_text: NotionRichText[] };
  heading_3?: { rich_text: NotionRichText[] };
  bulleted_list_item?: { rich_text: NotionRichText[] };
  numbered_list_item?: { rich_text: NotionRichText[] };
  code?: { rich_text: NotionRichText[]; language: string };
  to_do?: { rich_text: NotionRichText[]; checked: boolean };
}

export interface NotionSearchResult {
  results: (NotionPage | NotionDatabase)[];
  has_more: boolean;
  next_cursor: string | null;
}

export interface NotionSyncResult {
  pages: NotionPageData[];
  databases: NotionDatabaseData[];
  skills: ExtractedNotionSkill[];
}

export interface NotionPageData {
  id: string;
  title: string;
  url: string;
  lastEdited: string;
  content: string; // extracted plain text
  tags: string[];
}

export interface NotionDatabaseData {
  id: string;
  title: string;
  url: string;
  itemCount: number;
  properties: string[];
}

export interface ExtractedNotionSkill {
  name: string;
  domain: string;
  proficiency: number;
  confidence: number;
  source: "notion";
  mentionCount: number;
}

// ============ API Functions ============

/** Search all pages and databases the integration has access to */
export async function searchNotion(
  token: string,
  query?: string,
  startCursor?: string
): Promise<NotionSearchResult> {
  const body: Record<string, unknown> = {
    page_size: 100,
  };
  if (query) body.query = query;
  if (startCursor) body.start_cursor = startCursor;

  const res = await fetch(`${NOTION_API_BASE}/search`, {
    method: "POST",
    headers: getHeaders(token),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Notion API error: ${res.status} ${errorText}`);
  }

  return res.json();
}

/** Fetch all accessible pages (paginated) */
export async function fetchAllPages(token: string): Promise<NotionPage[]> {
  const pages: NotionPage[] = [];
  let cursor: string | null = null;

  do {
    const body: Record<string, unknown> = {
      filter: { value: "page", property: "object" },
      page_size: 100,
    };
    if (cursor) body.start_cursor = cursor;

    const res = await fetch(`${NOTION_API_BASE}/search`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(body),
    });

    if (!res.ok) break;

    const data: NotionSearchResult = await res.json();
    pages.push(...(data.results as NotionPage[]));
    cursor = data.has_more ? data.next_cursor : null;
  } while (cursor && pages.length < 500);

  return pages;
}

/** Fetch all accessible databases */
export async function fetchAllDatabases(
  token: string
): Promise<NotionDatabase[]> {
  const databases: NotionDatabase[] = [];
  let cursor: string | null = null;

  do {
    const body: Record<string, unknown> = {
      filter: { value: "database", property: "object" },
      page_size: 100,
    };
    if (cursor) body.start_cursor = cursor;

    const res = await fetch(`${NOTION_API_BASE}/search`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(body),
    });

    if (!res.ok) break;

    const data: NotionSearchResult = await res.json();
    databases.push(...(data.results as NotionDatabase[]));
    cursor = data.has_more ? data.next_cursor : null;
  } while (cursor && databases.length < 100);

  return databases;
}

/** Fetch block children (page content) */
export async function fetchPageBlocks(
  token: string,
  pageId: string
): Promise<NotionBlock[]> {
  const blocks: NotionBlock[] = [];
  let cursor: string | null = null;

  do {
    const fetchUrl: string = `${NOTION_API_BASE}/blocks/${pageId}/children?page_size=100${
      cursor ? `&start_cursor=${cursor}` : ""
    }`;
    const res = await fetch(fetchUrl, { headers: getHeaders(token) });
    if (!res.ok) break;

    const data = await res.json();
    blocks.push(...data.results);
    cursor = data.has_more ? data.next_cursor : null;
  } while (cursor && blocks.length < 500);

  return blocks;
}

// ============ Content Extraction ============

/** Extract plain text from rich text array */
function richTextToPlain(richText: NotionRichText[]): string {
  return richText.map((rt) => rt.plain_text).join("");
}

/** Extract page title from properties */
export function extractPageTitle(page: NotionPage): string {
  for (const prop of Object.values(page.properties)) {
    if (prop.type === "title" && prop.title) {
      return richTextToPlain(prop.title);
    }
  }
  return "Untitled";
}

/** Extract tags from page properties (multi_select or select) */
export function extractPageTags(page: NotionPage): string[] {
  const tags: string[] = [];
  for (const prop of Object.values(page.properties)) {
    if (prop.type === "multi_select" && prop.multi_select) {
      tags.push(...prop.multi_select.map((s) => s.name));
    }
    if (prop.type === "select" && prop.select) {
      tags.push(prop.select.name);
    }
  }
  return tags;
}

/** Extract text content from page blocks */
export function extractBlocksText(blocks: NotionBlock[]): string {
  const texts: string[] = [];

  for (const block of blocks) {
    const textContent =
      block.paragraph?.rich_text ||
      block.heading_1?.rich_text ||
      block.heading_2?.rich_text ||
      block.heading_3?.rich_text ||
      block.bulleted_list_item?.rich_text ||
      block.numbered_list_item?.rich_text ||
      block.to_do?.rich_text;

    if (textContent) {
      texts.push(richTextToPlain(textContent));
    }

    // Extract code blocks with language info
    if (block.code?.rich_text) {
      const lang = block.code.language || "unknown";
      texts.push(`[code:${lang}] ${richTextToPlain(block.code.rich_text)}`);
    }
  }

  return texts.join("\n");
}

// ============ Skill Extraction ============

/** Keywords that indicate technical skills when found in Notion content */
const NOTION_SKILL_KEYWORDS: Record<string, { name: string; domain: string }> =
  {
    // Frontend
    react: { name: "React", domain: "frontend" },
    "react.js": { name: "React", domain: "frontend" },
    "next.js": { name: "Next.js", domain: "frontend" },
    nextjs: { name: "Next.js", domain: "frontend" },
    angular: { name: "Angular", domain: "frontend" },
    "vue.js": { name: "Vue.js", domain: "frontend" },
    vuejs: { name: "Vue.js", domain: "frontend" },
    svelte: { name: "Svelte", domain: "frontend" },
    tailwind: { name: "Tailwind CSS", domain: "frontend" },
    "tailwind css": { name: "Tailwind CSS", domain: "frontend" },
    sass: { name: "SASS/SCSS", domain: "frontend" },
    scss: { name: "SASS/SCSS", domain: "frontend" },
    // Backend
    "node.js": { name: "Node.js", domain: "backend" },
    nodejs: { name: "Node.js", domain: "backend" },
    express: { name: "Express.js", domain: "backend" },
    django: { name: "Django", domain: "backend" },
    flask: { name: "Flask", domain: "backend" },
    fastapi: { name: "FastAPI", domain: "backend" },
    "spring boot": { name: "Spring Boot", domain: "backend" },
    graphql: { name: "GraphQL", domain: "backend" },
    "rest api": { name: "REST API", domain: "backend" },
    // Languages
    javascript: { name: "JavaScript", domain: "frontend" },
    typescript: { name: "TypeScript", domain: "frontend" },
    python: { name: "Python", domain: "backend" },
    java: { name: "Java", domain: "backend" },
    golang: { name: "Go", domain: "backend" },
    rust: { name: "Rust", domain: "systems" },
    "c++": { name: "C++", domain: "systems" },
    swift: { name: "Swift", domain: "mobile" },
    kotlin: { name: "Kotlin", domain: "mobile" },
    dart: { name: "Dart", domain: "mobile" },
    // Data
    "machine learning": { name: "Machine Learning", domain: "data" },
    "deep learning": { name: "Deep Learning", domain: "data" },
    tensorflow: { name: "TensorFlow", domain: "data" },
    pytorch: { name: "PyTorch", domain: "data" },
    pandas: { name: "Pandas", domain: "data" },
    numpy: { name: "NumPy", domain: "data" },
    "data science": { name: "Data Science", domain: "data" },
    // DevOps
    docker: { name: "Docker", domain: "devops" },
    kubernetes: { name: "Kubernetes", domain: "devops" },
    aws: { name: "AWS", domain: "devops" },
    "ci/cd": { name: "CI/CD", domain: "devops" },
    terraform: { name: "Terraform", domain: "devops" },
    // Database
    mongodb: { name: "MongoDB", domain: "database" },
    postgresql: { name: "PostgreSQL", domain: "database" },
    mysql: { name: "MySQL", domain: "database" },
    redis: { name: "Redis", domain: "database" },
    prisma: { name: "Prisma", domain: "database" },
    sql: { name: "SQL", domain: "database" },
    // Mobile
    "react native": { name: "React Native", domain: "mobile" },
    flutter: { name: "Flutter", domain: "mobile" },
  };

/** Extract skills from page content by keyword matching */
export function extractSkillsFromContent(
  pagesData: NotionPageData[]
): ExtractedNotionSkill[] {
  const skillCounts = new Map<
    string,
    { name: string; domain: string; count: number }
  >();

  for (const page of pagesData) {
    const fullText = `${page.title} ${page.content} ${page.tags.join(" ")}`.toLowerCase();

    for (const [keyword, skill] of Object.entries(NOTION_SKILL_KEYWORDS)) {
      // Use word boundary matching to avoid false positives
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, "gi");
      const matches = fullText.match(regex);
      if (matches && matches.length > 0) {
        const existing = skillCounts.get(skill.name);
        if (existing) {
          existing.count += matches.length;
        } else {
          skillCounts.set(skill.name, {
            name: skill.name,
            domain: skill.domain,
            count: matches.length,
          });
        }
      }
    }
  }

  // Convert to skills with scoring
  const maxCount = Math.max(
    ...Array.from(skillCounts.values()).map((s) => s.count),
    1
  );

  return Array.from(skillCounts.values())
    .map((skill) => ({
      name: skill.name,
      domain: skill.domain,
      proficiency: Math.min(
        Math.round((skill.count / maxCount) * 80) + 20,
        100
      ),
      confidence: Math.min(skill.count / 10, 0.9),
      source: "notion" as const,
      mentionCount: skill.count,
    }))
    .sort((a, b) => b.proficiency - a.proficiency);
}

// ============ Full Sync ============

/** Full Notion sync: fetch pages, content, extract skills */
export async function syncNotionData(
  token: string
): Promise<NotionSyncResult> {
  // Fetch all pages and databases in parallel
  const [pages, databases] = await Promise.all([
    fetchAllPages(token),
    fetchAllDatabases(token),
  ]);

  // Fetch content for each page (batch to avoid rate limits)
  const batchSize = 5;
  const pagesData: NotionPageData[] = [];

  for (let i = 0; i < pages.length; i += batchSize) {
    const batch = pages.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(async (page) => {
        try {
          const blocks = await fetchPageBlocks(token, page.id);
          return {
            id: page.id,
            title: extractPageTitle(page),
            url: page.url,
            lastEdited: page.last_edited_time,
            content: extractBlocksText(blocks),
            tags: extractPageTags(page),
          };
        } catch {
          return {
            id: page.id,
            title: extractPageTitle(page),
            url: page.url,
            lastEdited: page.last_edited_time,
            content: "",
            tags: extractPageTags(page),
          };
        }
      })
    );
    pagesData.push(...batchResults);
  }

  // Process databases
  const databasesData: NotionDatabaseData[] = databases.map((db) => ({
    id: db.id,
    title:
      db.title.map((t) => t.plain_text).join("") || "Untitled Database",
    url: db.url,
    itemCount: 0,
    properties: Object.keys(db.properties),
  }));

  // Extract skills from all content
  const skills = extractSkillsFromContent(pagesData);

  return { pages: pagesData, databases: databasesData, skills };
}
