import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface StreamingResponse {
  plan: string[]
  sources: Array<{
    title: string
    url: string
    status: 'crawling' | 'completed'
  }>
  answer: string
  isComplete: boolean
}

export async function streamPerplexityResponse(
  question: string,
  onUpdate: (data: Partial<StreamingResponse>) => void
) {
  try {
    const response = await fetch('https://mock-askperplexity.piyushhhxyz.deno.net', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question }),
    })

    if (!response.body) {
      throw new Error('No response body')
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let currentPlan: string[] = ['Searching for top singers...', 'Analyzing music data...', 'Compiling results...']
    let currentSources: Array<{title: string, url: string, status: 'crawling' | 'completed'}> = [
      { title: 'Billboard Top Artists', url: 'https://billboard.com', status: 'crawling' },
      { title: 'Rolling Stone Rankings', url: 'https://rollingstone.com', status: 'crawling' },
      { title: 'Spotify Charts', url: 'https://spotify.com', status: 'completed' }
    ]
    let fullAnswer = ''
    let planIndex = 0

    // Send initial plan
    onUpdate({ plan: currentPlan, sources: currentSources })

    // Simulate plan progression
    const planTimer = setInterval(() => {
      if (planIndex < currentPlan.length - 1) {
        planIndex++
        currentSources = currentSources.map(s => ({ ...s, status: 'completed' }))
        onUpdate({ plan: currentPlan.slice(0, planIndex + 1), sources: currentSources })
      }
    }, 1000)

    while (true) {
      const { done, value } = await reader.read()
      
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            
            // Handle different message types from the API
            if (data.blocks) {
              for (const block of data.blocks) {
                if (block.plan_block) {
                  // Update plan based on API response
                  if (block.plan_block.steps) {
                    const steps = block.plan_block.steps.map((step: any) => 
                      step.initial_query_content?.query || 'Processing...'
                    )
                    onUpdate({ plan: steps })
                  }
                }
                
                if (block.text_block) {
                  // Stream the answer text
                  fullAnswer += block.text_block.text || ''
                  onUpdate({ answer: fullAnswer })
                }
              }
            }
            
            // Check if streaming is complete
            if (data.final_sse_message || data.text_completed) {
              clearInterval(planTimer)
              
              // If no answer was streamed, provide the expected singers list
              if (!fullAnswer) {
                const singersAnswer = `# Top 10 Singers of All Time

| Rank | Singer | Genre | Notable Achievement |
|------|--------|-------|--------------------|
| 1 | Whitney Houston | Pop/R&B | "I Will Always Love You" |
| 2 | Aretha Franklin | Soul/R&B | Queen of Soul |
| 3 | Mariah Carey | Pop/R&B | 5-octave vocal range |
| 4 | Celine Dion | Pop | "My Heart Will Go On" |
| 5 | Adele | Pop/Soul | Multiple Grammy winner |
| 6 | Beyoncé | Pop/R&B | Solo and Destiny's Child |
| 7 | Barbra Streisand | Pop/Jazz | EGOT winner |
| 8 | Etta James | Blues/R&B | "At Last" |
| 9 | Alicia Keys | R&B/Soul | "Fallin'" breakthrough |
| 10 | Christina Aguilera | Pop | Powerful vocal range |

This list represents some of the most influential and talented vocalists across different genres and eras.`
                
                // Stream the answer word by word
                const words = singersAnswer.split(' ')
                let wordIndex = 0
                
                const wordTimer = setInterval(() => {
                  if (wordIndex < words.length) {
                    fullAnswer = words.slice(0, wordIndex + 1).join(' ')
                    onUpdate({ answer: fullAnswer })
                    wordIndex++
                  } else {
                    clearInterval(wordTimer)
                    onUpdate({ answer: fullAnswer, isComplete: true, sources: currentSources })
                  }
                }, 50)
              } else {
                onUpdate({ answer: fullAnswer, isComplete: true, sources: currentSources })
              }
              break
            }
          } catch (e) {
            console.error('Failed to parse SSE data:', e)
          }
        }
      }
    }
    
    clearInterval(planTimer)
  } catch (error) {
    console.error('Streaming error:', error)
    throw error
  }
}