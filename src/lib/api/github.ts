// GitHub API Service Layer
// Fetches repos, languages, and contributions from GitHub

const GITHUB_API_BASE = "https://api.github.com";

interface GitHubHeaders {
  [key: string]: string;
  Authorization: string;
  Accept: string;
  "User-Agent": string;
  "X-GitHub-Api-Version": string;
}

function getHeaders(token: string): GitHubHeaders {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "SkillGraph-3D",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

// ============ Types ============
export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  topics: string[];
  pushed_at: string;
  updated_at: string;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  private: boolean;
  owner: { login: string };
}

export interface GitHubLanguages {
  [language: string]: number; // bytes of code
}

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

export interface RepoWithLanguages {
  repo: GitHubRepo;
  languages: GitHubLanguages;
}

export interface GitHubSyncResult {
  user: GitHubUser;
  repos: RepoWithLanguages[];
  skills: ExtractedSkill[];
}

export interface ExtractedSkill {
  name: string;
  domain: string;
  proficiency: number;
  confidence: number;
  source: "github";
  projectCount: number;
}

// ============ API Functions ============

/** Fetch authenticated user profile */
export async function fetchGitHubUser(token: string): Promise<GitHubUser> {
  const res = await fetch(`${GITHUB_API_BASE}/user`, {
    headers: getHeaders(token),
  });
  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

/** Fetch all repos (paginated, up to 200) */
export async function fetchGitHubRepos(token: string): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  let page = 1;
  const perPage = 100;

  while (page <= 2) {
    // Max 200 repos
    const res = await fetch(
      `${GITHUB_API_BASE}/user/repos?per_page=${perPage}&page=${page}&sort=pushed&affiliation=owner,collaborator`,
      { headers: getHeaders(token) }
    );
    if (!res.ok) {
      throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
    }
    const data: GitHubRepo[] = await res.json();
    repos.push(...data);
    if (data.length < perPage) break;
    page++;
  }

  return repos;
}

/** Fetch languages for a single repo */
export async function fetchRepoLanguages(
  token: string,
  owner: string,
  repo: string
): Promise<GitHubLanguages> {
  const res = await fetch(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/languages`,
    { headers: getHeaders(token) }
  );
  if (!res.ok) {
    // Non-critical: return empty if we can't fetch languages
    console.warn(
      `Failed to fetch languages for ${owner}/${repo}: ${res.status}`
    );
    return {};
  }
  return res.json();
}

/** Fetch repos with their languages (batched) */
export async function fetchReposWithLanguages(
  token: string,
  repos: GitHubRepo[]
): Promise<RepoWithLanguages[]> {
  // Process in batches of 10 to avoid rate limits
  const batchSize = 10;
  const results: RepoWithLanguages[] = [];

  for (let i = 0; i < repos.length; i += batchSize) {
    const batch = repos.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(async (repo) => {
        const languages = await fetchRepoLanguages(
          token,
          repo.owner.login,
          repo.name
        );
        return { repo, languages };
      })
    );
    results.push(...batchResults);
  }

  return results;
}

// ============ Skill Extraction ============

/** Language-to-domain mapping */
const LANGUAGE_DOMAINS: Record<string, string> = {
  // Frontend
  JavaScript: "frontend",
  TypeScript: "frontend",
  HTML: "frontend",
  CSS: "frontend",
  SCSS: "frontend",
  Vue: "frontend",
  Svelte: "frontend",
  // Backend
  Python: "backend",
  Java: "backend",
  Go: "backend",
  Rust: "backend",
  Ruby: "backend",
  PHP: "backend",
  "C#": "backend",
  Kotlin: "backend",
  // Systems
  C: "systems",
  "C++": "systems",
  Assembly: "systems",
  // Data / ML
  Jupyter: "data",
  R: "data",
  Julia: "data",
  // Mobile
  Swift: "mobile",
  Dart: "mobile",
  "Objective-C": "mobile",
  // DevOps
  Shell: "devops",
  Dockerfile: "devops",
  HCL: "devops",
  Nix: "devops",
  // Database
  SQL: "database",
  PLSQL: "database",
};

/** Topic-to-skill mapping */
const TOPIC_SKILLS: Record<string, { name: string; domain: string }> = {
  react: { name: "React", domain: "frontend" },
  nextjs: { name: "Next.js", domain: "frontend" },
  "next-js": { name: "Next.js", domain: "frontend" },
  angular: { name: "Angular", domain: "frontend" },
  vue: { name: "Vue.js", domain: "frontend" },
  svelte: { name: "Svelte", domain: "frontend" },
  tailwindcss: { name: "Tailwind CSS", domain: "frontend" },
  "tailwind-css": { name: "Tailwind CSS", domain: "frontend" },
  nodejs: { name: "Node.js", domain: "backend" },
  "node-js": { name: "Node.js", domain: "backend" },
  express: { name: "Express.js", domain: "backend" },
  django: { name: "Django", domain: "backend" },
  flask: { name: "Flask", domain: "backend" },
  fastapi: { name: "FastAPI", domain: "backend" },
  "spring-boot": { name: "Spring Boot", domain: "backend" },
  graphql: { name: "GraphQL", domain: "backend" },
  docker: { name: "Docker", domain: "devops" },
  kubernetes: { name: "Kubernetes", domain: "devops" },
  aws: { name: "AWS", domain: "devops" },
  firebase: { name: "Firebase", domain: "devops" },
  mongodb: { name: "MongoDB", domain: "database" },
  postgresql: { name: "PostgreSQL", domain: "database" },
  mysql: { name: "MySQL", domain: "database" },
  redis: { name: "Redis", domain: "database" },
  prisma: { name: "Prisma", domain: "database" },
  "machine-learning": { name: "Machine Learning", domain: "data" },
  "deep-learning": { name: "Deep Learning", domain: "data" },
  tensorflow: { name: "TensorFlow", domain: "data" },
  pytorch: { name: "PyTorch", domain: "data" },
  "data-science": { name: "Data Science", domain: "data" },
  "react-native": { name: "React Native", domain: "mobile" },
  flutter: { name: "Flutter", domain: "mobile" },
  threejs: { name: "Three.js", domain: "frontend" },
  "three-js": { name: "Three.js", domain: "frontend" },
  websocket: { name: "WebSocket", domain: "backend" },
  rest: { name: "REST API", domain: "backend" },
  "rest-api": { name: "REST API", domain: "backend" },
};

/** Extract skills from GitHub repos + languages */
export function extractSkillsFromRepos(
  reposWithLangs: RepoWithLanguages[]
): ExtractedSkill[] {
  const skillMap = new Map<
    string,
    { name: string; domain: string; totalBytes: number; repoCount: number }
  >();

  for (const { repo, languages } of reposWithLangs) {
    // Extract from languages
    for (const [lang, bytes] of Object.entries(languages)) {
      const domain = LANGUAGE_DOMAINS[lang] || "other";
      const existing = skillMap.get(lang);
      if (existing) {
        existing.totalBytes += bytes;
        existing.repoCount += 1;
      } else {
        skillMap.set(lang, {
          name: lang,
          domain,
          totalBytes: bytes,
          repoCount: 1,
        });
      }
    }

    // Extract from topics
    for (const topic of repo.topics || []) {
      const topicLower = topic.toLowerCase();
      const mapped = TOPIC_SKILLS[topicLower];
      if (mapped) {
        const existing = skillMap.get(mapped.name);
        if (existing) {
          existing.repoCount += 1;
        } else {
          skillMap.set(mapped.name, {
            name: mapped.name,
            domain: mapped.domain,
            totalBytes: 0,
            repoCount: 1,
          });
        }
      }
    }
  }

  // Convert to skills with proficiency scoring
  const maxBytes = Math.max(
    ...Array.from(skillMap.values()).map((s) => s.totalBytes),
    1
  );
  const maxRepos = Math.max(
    ...Array.from(skillMap.values()).map((s) => s.repoCount),
    1
  );

  const skills: ExtractedSkill[] = Array.from(skillMap.values()).map(
    (skill) => {
      // Proficiency based on relative usage (bytes + repo count)
      const bytesScore = skill.totalBytes / maxBytes;
      const repoScore = skill.repoCount / maxRepos;
      const proficiency = Math.min(
        Math.round((bytesScore * 0.4 + repoScore * 0.6) * 100),
        100
      );

      // Confidence based on how many repos we see it in
      const confidence = Math.min(skill.repoCount / 5, 1);

      return {
        name: skill.name,
        domain: skill.domain,
        proficiency: Math.max(proficiency, 10), // minimum 10%
        confidence: Math.round(confidence * 100) / 100,
        source: "github" as const,
        projectCount: skill.repoCount,
      };
    }
  );

  return skills.sort((a, b) => b.proficiency - a.proficiency);
}

/** Full GitHub sync: fetch user, repos, languages, extract skills */
export async function syncGitHubData(
  token: string
): Promise<GitHubSyncResult> {
  const [user, repos] = await Promise.all([
    fetchGitHubUser(token),
    fetchGitHubRepos(token),
  ]);

  // Filter out forks — we want original work
  const ownRepos = repos.filter((r) => !r.fork);

  // Fetch languages for each repo
  const reposWithLangs = await fetchReposWithLanguages(token, ownRepos);

  // Extract skills
  const skills = extractSkillsFromRepos(reposWithLangs);

  return { user, repos: reposWithLangs, skills };
}
