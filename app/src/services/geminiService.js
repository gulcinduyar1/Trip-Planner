const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

async function callOpenRouter(prompt, maxTokens = 4000) {
  const res = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Groq hatası: ${res.status} ${err}`)
  }
  const data = await res.json()
  return data.choices[0].message.content
}

function buildPlanPrompt(criteria, userPreferences) {
  const start = new Date(criteria.startDate)
  const end = new Date(criteria.endDate)
  const nights = Math.round((end - start) / (1000 * 60 * 60 * 24))
  const days = nights + 1
  const budget = Number(criteria.budget)

  return `Sen bir uzman seyahat planlayıcısısın. Aşağıdaki kriterlere göre seyahat planı oluştur.

SEYAHAT KRİTERLERİ:
- Kalkış noktası: ${criteria.from}
- Varış noktası: ${criteria.to}
- Başlangıç tarihi: ${criteria.startDate}
- Bitiş tarihi: ${criteria.endDate}
- Gece sayısı: ${nights} gece (tam olarak ${days} günlük plan yap)
- Toplam bütçe: ${budget} TL
- Ulaşım tercihi: ${criteria.transport}
- İlgi alanları: ${criteria.interests.join(', ')}
- Seyahat tarzı: ${userPreferences?.travelStyle || 'balanced'}
- Tempo: ${userPreferences?.pace || 'moderate'}

KURALLAR:
- dailyPlans dizisinde TAM OLARAK ${days} eleman olmalı (gün 1'den ${days}'e kadar)
- Her günde en fazla 3 aktivite yaz
- budgetBreakdown.total = transportation + accommodation + food + activities toplamına EŞİT olmalı
- Tüm maliyetlerin toplamı ${budget} TL'yi AŞMAMALI
- accommodation.totalCost = pricePerNight x ${nights} olmalı

Lütfen aşağıdaki JSON formatında yanıt ver:
{
  "title": "Seyahat başlığı",
  "summary": "Kısa özet (2-3 cümle)",
  "transportation": {
    "type": "ulaşım türü",
    "details": "detaylar",
    "estimatedCost": 0,
    "duration": "süre"
  },
  "accommodation": {
    "name": "konaklama adı",
    "type": "otel/hostel/apart",
    "area": "konum",
    "pricePerNight": 0,
    "totalCost": 0
  },
  "dailyPlans": [
    {
      "day": 1,
      "date": "tarih",
      "title": "gün başlığı",
      "activities": [
        {
          "time": "09:00",
          "name": "aktivite adı",
          "description": "kısa açıklama",
          "location": "yer",
          "estimatedCost": 0,
          "category": "kültürel/doğa/gastronomi/eğlence"
        }
      ],
      "meals": [
        {
          "type": "sabah/öğle/akşam",
          "suggestion": "öneri",
          "estimatedCost": 0
        }
      ],
      "dailyBudget": 0
    }
  ],
  "budgetBreakdown": {
    "transportation": 0,
    "accommodation": 0,
    "food": 0,
    "activities": 0,
    "total": 0
  },
  "tips": ["ipucu 1", "ipucu 2", "ipucu 3"]
}`
}

function buildRevisionPrompt(currentPlan, feedback) {
  return `Mevcut seyahat planını kullanıcının geri bildirimine göre revize et.

MEVCUT PLAN ÖZETİ:
${JSON.stringify(currentPlan, null, 2)}

KULLANICI GERİ BİLDİRİMİ:
${feedback}

Aynı JSON formatını koruyarak revize edilmiş planı döndür. Sadece JSON döndür, başka metin ekleme.`
}

function extractJSON(text) {
  // markdown kod bloğu varsa içini al
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const raw = codeBlock ? codeBlock[1] : text
  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Geçersiz AI yanıtı')
  return JSON.parse(jsonMatch[0])
}

export async function generateTravelPlan(criteria, userPreferences) {
  const start = new Date(criteria.startDate)
  const end = new Date(criteria.endDate)
  const days = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1
  const maxTokens = Math.min(6000, 1500 + days * 500)
  const prompt = buildPlanPrompt(criteria, userPreferences)
  const text = await callOpenRouter(prompt, maxTokens)
  return extractJSON(text)
}

export async function reviseTravelPlan(currentPlan, feedback) {
  const prompt = buildRevisionPrompt(currentPlan, feedback)
  const text = await callOpenRouter(prompt)
  return extractJSON(text)
}
