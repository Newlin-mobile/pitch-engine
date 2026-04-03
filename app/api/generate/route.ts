import { NextRequest, NextResponse } from 'next/server'

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY

export async function POST(req: NextRequest) {
  const { companyName, websiteUrl, serviceType, description } = await req.json()

  if (!companyName || !serviceType) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const companyInfo = description
    ? `${companyName} — ${description}`
    : companyName

  const websiteInfo = websiteUrl ? ` (website: ${websiteUrl})` : ''

  const prompt = `Je bent Ronald Kuiper van Newlin, een freelance app- en webdeveloper uit Dalfsen, Overijssel. Je bent vriendelijk, direct en niet opdringerig. Je wil je dienst aanbieden: "${serviceType}".

Schrijf 4 persoonlijke, authentieke berichten in het Nederlands voor dit bedrijf:
Bedrijf: ${companyInfo}${websiteInfo}

Schrijf precies dit JSON formaat (geen uitleg, alleen JSON):
{
  "email": {
    "subject": "[onderwerpregel]",
    "body": "[e-mail body, 3-4 alinea's, professioneel maar menselijk]"
  },
  "whatsapp": "[kort WhatsApp bericht, 3-5 zinnen, informeel, persoonlijk]",
  "linkedin": "[LinkedIn DM, professioneel maar persoonlijk, 2-3 alinea's]",
  "followup": "[follow-up bericht voor 5 dagen later als er geen reactie was, vriendelijk herinneren zonder opdringerig te zijn, 3-4 zinnen]"
}

Stijl:
- Nooit generiek of corporate
- Begin met iets specifieks over het bedrijf (laat zien dat je hun website/bedrijf kent)
- Noem een concreet voordeel dat jij KAN bieden voor dit soort bedrijf
- Geen harde verkoop, wel nieuwsgierigheid wekken
- Sluit altijd af met een zachte call-to-action ("Even kennismaken?", "Mag ik een demo laten zien?")
- Afzender: Ronald Kuiper, Newlin | ronald@newlin.nl | +31 6 53 64 23 61`

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://pitch.newlin.nl',
        'X-Title': 'Newlin Pitch Engine',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-haiku-4-5',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    })

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      throw new Error('No content from API')
    }

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON found in response')

    const pitches = JSON.parse(jsonMatch[0])
    return NextResponse.json(pitches)
  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Genereren mislukt, probeer opnieuw' }, { status: 500 })
  }
}
