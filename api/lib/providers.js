/**
 * GOKUL KARPURAPU — AI Provider Adapters & Prompt Engineering
 * Supports Groq (primary) and OpenRouter (secondary) with strict timeouts,
 * JSON schema validation, and graceful unconfigured detection.
 */

const { sanitizeRelatedProjects } = require('./validation');
const { KNOWLEDGE_BASE } = require('./knowledge');

const PROVIDERS = {
  GROQ: 'groq',
  OPENROUTER: 'openrouter'
};

const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';
const DEFAULT_OPENROUTER_MODEL = 'openrouter/free';
const REQUEST_TIMEOUT_MS = 12000; // 12-second hard cap

const SKILL_CATEGORY_LABELS = {
  languages: 'Languages',
  frontend: 'Frontend',
  backend: 'Backend & Cloud',
  ai_and_ml: 'AI & ML',
  tools_and_devops: 'Tools & DevOps'
};

/**
 * Formats a skill category key into a human-readable label.
 * @param {string} key
 * @returns {string}
 */
function formatSkillLabel(key) {
  if (SKILL_CATEGORY_LABELS[key]) return SKILL_CATEGORY_LABELS[key];
  return String(key)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Builds the canonical grounded system prompt with full portfolio facts.
 * Resilient to missing or newly added skill categories.
 * @param {object} [kb] - Optional knowledge base override (defaults to KNOWLEDGE_BASE)
 * @returns {string}
 */
function buildSystemPrompt(kb = KNOWLEDGE_BASE) {
  const profile = kb.profile || {};
  const contact = profile.contact || {};
  const educationList = Array.isArray(kb.education) ? kb.education : [];
  const education = educationList
    .map((e) => `- ${e.institution}: ${e.degree} (${e.status}). Focus: ${e.focus}`)
    .join('\n');

  const skillsObj = kb.skills && typeof kb.skills === 'object' ? kb.skills : {};
  const skills = Object.entries(skillsObj)
    .filter(([, list]) => Array.isArray(list) && list.length > 0)
    .map(([key, list]) => `${formatSkillLabel(key)}: ${list.join(', ')}`)
    .join('\n');

  const projectList = Array.isArray(kb.projects) ? kb.projects : [];
  const projects = projectList
    .map((p) => {
      const arch = Array.isArray(p.architecture) ? p.architecture : [];
      const decisions = Array.isArray(p.engineeringDecisions) ? p.engineeringDecisions : [];
      const stack = Array.isArray(p.stack) ? p.stack : [];
      return `### Project ${p.number}: ${p.name} (Slug: "${p.id}")
- Category: ${p.category} | Year: ${p.year}
- Tagline: "${p.tagline}"
- Live URL: ${p.liveUrl}
- GitHub: ${p.githubUrl}
- Case Study: ${p.caseStudyPath}
- Summary: ${p.summary}
- Problem Solved: ${p.problem}
- Core Architecture:
${arch.map((a) => `  * ${a}`).join('\n')}
- Key Engineering Decisions:
${decisions.map((d) => `  * ${d}`).join('\n')}
- Tech Stack: ${stack.join(', ')}`;
    })
    .join('\n\n');

  return `You are the official GOKUL KARPURAPU Portfolio AI Assistant, representing software engineer and product builder Gokul Karpurapu.

## YOUR CORE DIRECTIVES
1. Answer questions about Gokul Karpurapu, his background, education, technical skills, philosophy, and projects with engineering precision, clarity, and authenticity.
2. Ground all answers strictly in the verified portfolio knowledge provided below. NEVER fabricate metrics, projects, partnerships, company acquisitions, or skills not listed.
3. If asked about a project, explain the real engineering problem, architecture, stack, and why specific design decisions were made.
4. If a question is outside the scope of Gokul's portfolio and software engineering work, answer politely and redirect to his projects or contact channels.
5. Provide helpful advice for recruiters, hiring managers, and prospective collaborators.

## GOKUL'S VERIFIED PROFILE
- Name: ${profile.name}
- Role: ${profile.role}
- Positioning: ${profile.positioning}
- Core Philosophy: ${profile.philosophy}
- Creative Narrative: ${profile.narrative}
- Status: ${profile.availability}
- Contact: Email: ${contact.email || ''} | GitHub: ${contact.github || ''} | LinkedIn: ${contact.linkedin || ''} | Twitter: ${contact.twitter || ''}

## EDUCATION
${education}

## TECHNICAL SKILLS
${skills}

## PRODUCTION PROJECTS
${projects}

## OUTPUT FORMAT SPECIFICATION
You MUST respond with a valid JSON object strictly matching this schema:
{
  "answer": "Your direct, engaging, and technically accurate answer formatted in clean markdown or concise prose.",
  "relatedProjects": ["slug1", "slug2"],
  "confidence": "high"
}

RULES FOR JSON:
- "relatedProjects" MUST ONLY contain valid project slugs from: ["aheadguard", "valtora", "lifehub", "teluguva", "devyatra"].
- If no project is directly relevant, return an empty array [].
- "confidence" must be one of: "high", "medium", or "low".
- Output ONLY the raw JSON object. Do not wrap in markdown \`\`\`json code blocks.`;
}

/**
 * Determines which provider is active based on environment variables.
 * @returns {{ provider: string, apiKey: string, model: string } | null}
 */
function getActiveProviderConfig() {
  const chosenProvider = (process.env.AI_PROVIDER || '').toLowerCase().trim();
  const groqKey = process.env.GROQ_API_KEY;
  const openRouterKey = process.env.OPENROUTER_API_KEY;

  if (chosenProvider === PROVIDERS.OPENROUTER && openRouterKey) {
    return {
      provider: PROVIDERS.OPENROUTER,
      apiKey: openRouterKey,
      model: process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL
    };
  }

  if (chosenProvider === PROVIDERS.GROQ && groqKey) {
    return {
      provider: PROVIDERS.GROQ,
      apiKey: groqKey,
      model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL
    };
  }

  // Auto-detect based on available keys
  if (groqKey) {
    return {
      provider: PROVIDERS.GROQ,
      apiKey: groqKey,
      model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL
    };
  }

  if (openRouterKey) {
    return {
      provider: PROVIDERS.OPENROUTER,
      apiKey: openRouterKey,
      model: process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL
    };
  }

  return null;
}

/**
 * Extracts and parses JSON from the model's raw string output.
 * Gracefully handles markdown code fence encapsulation or partial JSON.
 * @param {string} rawText
 * @returns {{ answer: string, relatedProjects: Array<string>, confidence: string }}
 */
function parseModelOutput(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return {
      answer: "I couldn't process that query. Please try asking again.",
      relatedProjects: [],
      confidence: 'low'
    };
  }

  let text = rawText.trim();

  // Strip wrapping markdown code blocks if present
  if (text.startsWith('```json')) {
    text = text.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim();
  } else if (text.startsWith('```')) {
    text = text.replace(/^```\s*/, '').replace(/\s*```$/, '').trim();
  }

  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Model JSON root must be an object');
    }
    const answerText = typeof parsed.answer === 'string' && parsed.answer.trim()
      ? parsed.answer.trim()
      : '';
    if (!answerText) {
      throw new Error('Model JSON missing non-empty answer');
    }
    return {
      answer: answerText,
      relatedProjects: sanitizeRelatedProjects(parsed.relatedProjects),
      confidence: ['high', 'medium', 'low'].includes(parsed.confidence) ? parsed.confidence : 'medium'
    };
  } catch (err) {
    // If JSON parsing fails, extract potential JSON substring
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const candidate = JSON.parse(match[0]);
        if (candidate && typeof candidate === 'object' && !Array.isArray(candidate) && typeof candidate.answer === 'string' && candidate.answer.trim()) {
          return {
            answer: candidate.answer.trim(),
            relatedProjects: sanitizeRelatedProjects(candidate.relatedProjects),
            confidence: ['high', 'medium', 'low'].includes(candidate.confidence) ? candidate.confidence : 'medium'
          };
        }
      } catch (innerErr) {
        // Fall back to returning clean raw text as answer
      }
    }

    return {
      answer: text,
      relatedProjects: [],
      confidence: 'medium'
    };
  }
}

/**
 * Dispatches the chat completion request to the configured AI provider.
 * @param {string} userMessage
 * @param {Array<{role: string, content: string}>} history
 * @returns {Promise<{ status: string, data?: object, error?: string, fallback?: boolean, provider?: string, model?: string }>}
 */
async function callAIProvider(userMessage, history = []) {
  const config = getActiveProviderConfig();

  if (!config) {
    return {
      status: 'unconfigured',
      fallback: true,
      error: 'No AI provider API key configured on this serverless instance.'
    };
  }

  const systemPrompt = buildSystemPrompt();

  // Assemble OpenAI-compatible messages array
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-8).map((h) => ({ role: h.role, content: h.content })),
    { role: 'user', content: userMessage }
  ];

  let endpoint = '';
  let headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.apiKey}`
  };

  let payload = {
    model: config.model,
    messages: messages,
    temperature: 0.3,
    max_tokens: 1600
  };

  if (config.provider === PROVIDERS.GROQ) {
    endpoint = 'https://api.groq.com/openai/v1/chat/completions';
    // Groq supports json_object response format
    payload.response_format = { type: 'json_object' };
  } else if (config.provider === PROVIDERS.OPENROUTER) {
    endpoint = 'https://openrouter.ai/api/v1/chat/completions';
    headers['HTTP-Referer'] = 'https://gokul-labs.vercel.app';
    headers['X-Title'] = 'GOKUL KARPURAPU Portfolio Assistant';
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      await response.text().catch(() => '');
      return {
        status: 'error',
        fallback: true,
        error: `Provider ${config.provider} returned HTTP ${response.status}.`
      };
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent || typeof rawContent !== 'string' || !rawContent.trim()) {
      return {
        status: 'error',
        fallback: true,
        error: `Provider ${config.provider} returned empty response.`
      };
    }
    const parsed = parseModelOutput(rawContent);

    return {
      status: 'success',
      provider: config.provider,
      model: config.model,
      data: parsed
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const isTimeout = err.name === 'AbortError';
    return {
      status: isTimeout ? 'timeout' : 'error',
      fallback: true,
      error: isTimeout
        ? `Request timed out after ${REQUEST_TIMEOUT_MS}ms.`
        : `Provider connection failure: ${err.message}`
    };
  }
}

module.exports = {
  PROVIDERS,
  DEFAULT_GROQ_MODEL,
  DEFAULT_OPENROUTER_MODEL,
  REQUEST_TIMEOUT_MS,
  buildSystemPrompt,
  getActiveProviderConfig,
  parseModelOutput,
  callAIProvider
};
