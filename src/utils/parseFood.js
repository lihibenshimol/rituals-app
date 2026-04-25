// Direct REST calls — no SDK, no compatibility issues.

// ── Tag colour palette ───────────────────────────────────────────────────────
export const MARKER_STYLES = {
  'Clean':          { bg: '#EDF2EC', text: '#4D7C60' },
  'High Histamine': { bg: '#FEF3C7', text: '#92400E' },
  'High Estrogen':  { bg: '#EDE9FE', text: '#6D28D9' },
  'Inflammatory':   { bg: '#FEE2E2', text: '#B91C1C' },
  'High FODMAP':    { bg: '#DBEAFE', text: '#1D4ED8' },
}

const VALID_TAGS = Object.keys(MARKER_STYLES)
const FALLBACK   = { calories: 400, protein: 25, carbs: 40, markers: [], explanation: '' }

const _apiKey = import.meta.env.VITE_GEMINI_API_KEY ?? ''
const BASE    = 'https://generativelanguage.googleapis.com/v1beta/models'

// Tried in order — first model with available quota wins.
// Each has its own independent free-tier quota bucket.
const MODEL_CHAIN = [
  'gemini-2.0-flash-lite',  // lightest, highest free RPM
  'gemini-2.5-flash-lite',  // fallback
  'gemini-2.5-flash',       // final fallback
]

// ── Prompt ───────────────────────────────────────────────────────────────────
function buildPrompt(text) {
  return `You are a precision nutrition analyst for a women's hormonal-health app.
Analyze the food log entry below and return a structured JSON assessment.

"Clean" means: whole, minimally processed, naturally high-protein, free of refined sugars and industrial seed oils.

Tag definitions — use ONLY these exact strings:
• "Clean"          — whole food, minimal processing, no refined sugar, no industrial oils
• "High Histamine" — histamine-rich or histamine-releasing foods (aged cheese, fermented foods, wine, beer, smoked/cured meats, vinegar, tomatoes, spinach, avocado, canned fish)
• "High Estrogen"  — significant phytoestrogens (soy milk, tofu, tempeh, edamame, flaxseed, chickpeas, sesame/tahini)
• "Inflammatory"   — refined sugars, industrial seed oils (canola, sunflower, soybean), ultra-processed food, alcohol, fast food
• "High FODMAP"    — gut-fermentation triggers (garlic, onion, leek, wheat/gluten, most legumes, apple, mango, pear, mushrooms, cashews, pistachios)

Rules:
1. Apply 0–3 tags maximum; only tag what is clearly present.
2. "Clean" is mutually exclusive with "Inflammatory".
3. Calories, protein, and carbs must be realistic integers for the serving described.
4. "explanation" must be 1–2 plain sentences in plain English, written directly to the user.

Food logged: "${text}"

Return ONLY a valid JSON object. No markdown, no code fences, no preamble.
{
  "calories": <integer>,
  "protein": <integer>,
  "carbs": <integer grams of total carbohydrates>,
  "tags": [<0–3 strings from the allowed tag list>],
  "explanation": "<1-2 sentences>"
}`
}

function stripFences(raw) {
  return raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
}

/** Single model attempt — returns parsed result or throws. */
async function tryModel(model, prompt) {
  const res = await fetch(`${BASE}/${model}:generateContent?key=${_apiKey}`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  })

  if (res.status === 429) {
    const body = await res.json().catch(() => ({}))
    const retryAfter = body?.error?.details?.find(d => d.retryDelay)?.retryDelay ?? '?'
    throw Object.assign(new Error(`429 quota exhausted (retry after ${retryAfter})`), { is429: true })
  }

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`HTTP ${res.status} — ${errText}`)
  }

  const data    = await res.json()
  const raw     = stripFences(data.candidates[0].content.parts[0].text)
  const parsed  = JSON.parse(raw)

  const calories    = Math.max(50, Math.round(Number(parsed.calories)))  || FALLBACK.calories
  const protein     = Math.max(0,  Math.round(Number(parsed.protein)))   || FALLBACK.protein
  const carbs       = Math.max(0,  Math.round(Number(parsed.carbs)))     || FALLBACK.carbs
  const markers     = Array.isArray(parsed.tags)
    ? parsed.tags.filter(t => VALID_TAGS.includes(t))
    : []
  const explanation = typeof parsed.explanation === 'string'
    ? parsed.explanation.trim()
    : ''

  return { calories, protein, carbs, markers, explanation }
}

// ── Main export ──────────────────────────────────────────────────────────────
export async function parseFoodWithAI(text) {
  console.log('API Key Status:', !!_apiKey)

  if (!_apiKey) {
    console.warn('[Rituals] VITE_GEMINI_API_KEY not set in .env.local — using fallback.')
    return FALLBACK
  }

  const prompt = buildPrompt(text)

  for (const model of MODEL_CHAIN) {
    try {
      console.log(`[Rituals] Trying model: ${model}`)
      const result = await tryModel(model, prompt)
      console.log(`[Rituals] Success with: ${model}`)
      return result
    } catch (err) {
      if (err.is429) {
        // Quota exhausted on this model — move immediately to next in chain.
        console.warn(`[Rituals] ${model} quota exhausted → trying next model.`, err.message)
        continue
      }
      // Any other error (network, parse, etc.) — log and fall through to FALLBACK.
      console.group('[Rituals] parseFoodWithAI failed')
      console.error('Model :', model)
      console.error('Error :', err.message)
      console.groupEnd()
      return FALLBACK
    }
  }

  // All models in chain returned 429.
  console.error(
    '[Rituals] All models quota-exhausted. This Google Cloud project has free-tier limit = 0.\n' +
    'Fix: create a fresh API key at https://aistudio.google.com/apikey (AI Studio keys have proper free quotas).'
  )
  return FALLBACK
}
