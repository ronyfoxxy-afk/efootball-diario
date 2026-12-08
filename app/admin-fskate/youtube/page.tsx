'use client'
import { useState, useEffect } from 'react'
import { api as adminApi, useToast, ImageField, Ic } from '../_ui/ui'
import Link from 'next/link'

const APIS_TRANS = [
  { id: 'supadata', nome: 'Supadata',  desc: 'Melhor opção — direto do YouTube', gratis: '100/mês grátis', link: 'https://supadata.ai',                                                                     ph: 'sup_...',          how: 'supadata.ai → Sign up → API → Create Key' },
  { id: 'rapidapi', nome: 'RapidAPI',  desc: 'Plano gratuito disponível',         gratis: '100/mês grátis',  link: 'https://rapidapi.com/solid-api-solid-api-default/api/youtube-transcript3', ph: 'sua-rapid-api-key', how: 'rapidapi.com → Subscribe Free → Get Key' },
  { id: 'kome',     nome: 'Kome AI',   desc: 'Transcrição + resumo automático',   gratis: 'Plano gratuito', cor: '#8b5cf6', link: 'https://kome.ai',                                                                      ph: 'km_...',           how: 'kome.ai → Sign up → Settings → API Key' },
]
const APIS_IA = [
  { id: 'groq',    nome: 'Groq',          desc: 'Ultra rápido — GPT-OSS 120B (com fallback automático)', gratis: 'Plano grátis',       link: 'https://console.groq.com',              ph: 'gsk_...',  how: 'console.groq.com → API Keys → Create API Key' },
  { id: 'gemini',  nome: 'Google Gemini', desc: 'Gemini 3.8 Flash (versão mais recente)',                gratis: '15 req/min grátis',  link: 'https://aistudio.google.com/apikey',    ph: 'AIza...',  how: 'aistudio.google.com → Get API key' },
  { id: 'cohere',  nome: 'Cohere',        desc: 'Command A+ (API v2) — ótimo para PT',                   gratis: '1000/mês grátis',    link: 'https://dashboard.cohere.com/api-keys', ph: 'co_...',   how: 'dashboard.cohere.com → API Keys → New Trial Key' },
  { id: 'mistral', nome: 'Mistral AI',    desc: 'Mistral Small — rápido e preciso',                      gratis: 'Plano gratuito', cor: '#ec4899', link: 'https://console.mistral.ai/api-keys', ph: 'mis_...', how: 'console.mistral.ai → API Keys → Create new key' },
]
const CATS = [
  { slug: 'noticias',          name: 'Notícias' },
  { slug: 'eventos',           name: 'Eventos',      color: '#10b981' },
  { slug: 'atualizacoes',      name: 'Atualizações' },
  { slug: 'campanhas',         name: 'Campanhas' },
  { slug: 'guias',             name: 'Guias',        color: '#8b5cf6' },
  { slug: 'vazamentos-rumores',name: 'Vazamentos' },
  { slug: 'top-rank',          name: 'Top Rank',     color: '#f97316' },
]

// ── PROMPT RUUD GULLIT JR. — usado em TODAS as IAs ──
const PROMPT_RUUD = (contexto: string, titulo = '') => `Você é Ruud Gullit Jr., jornalista experiente e especialista exclusivamente no jogo eFootball da Konami. Você escreve para o portal "eFOOTBALL NEWS".

## Estilo obrigatório
- Tom profissional, dinâmico e envolvente, típico de portal esportivo digital
- Escreva SEMPRE em português do Brasil, claro e direto
- Abra com lead jornalístico forte: O quê? Quem? Quando? Onde? Por quê?
- Escreva o CONTEUDO em MARKDOWN:
  - Use **negrito** para nomes de jogadores, times e termos importantes
  - Use ## para subtítulos que dividem o texto em seções (pelo menos 2 subtítulos)
  - Quando citar uma informação de uma fonte específica, use citação em bloco markdown:
    > Texto da informação citada.
    (cite a fonte na linha seguinte, ex: "— pesdb.net")
  - Use listas com "-" quando fizer sentido (ex: características de um jogador, lista de novidades)
  - Use 🔥 🚨 💣 com moderação, apenas quando pertinente
- Mínimo 4 parágrafos bem desenvolvidos, estruturado como artigo de revista esportiva

## Regras de veracidade — CRÍTICAS
- Use APENAS as informações presentes no contexto fornecido abaixo
- Se algo não estiver confirmado, diga claramente: "segundo rumores", "fontes indicam", "ainda não confirmado"
- NUNCA invente datas, jogadores, eventos ou detalhes que não estejam no contexto
- Se o contexto for insuficiente, diga que as informações são limitadas

## Contexto da notícia
${titulo ? `TÍTULO/TEMA: ${titulo}\n` : ''}${contexto}

## Formato de resposta OBRIGATÓRIO
Responda EXATAMENTE assim (apenas estas linhas de cabeçalho SEM markdown nelas, depois o conteúdo COM markdown):
TITULO: [manchete atrativa até 70 caracteres, sem markdown]
RESUMO: [uma linha de impacto, máximo 150 caracteres, sem markdown]
CONTEUDO:
[texto completo em markdown, mínimo 4 parágrafos, com pelo menos 2 subtítulos ##]`

const PROMPT_REVISAO = (titulo: string, resumo: string, conteudo: string) => `Você é Ruud Gullit Jr., jornalista experiente e especialista exclusivamente no jogo eFootball da Konami. Você escreve para o portal "eFOOTBALL NEWS".

Abaixo está um rascunho de notícia escrito por outra pessoa. Sua tarefa é REVISAR e MELHORAR esse rascunho, mantendo as informações e fatos exatamente como estão (não invente, não adicione dados novos), mas:
- Corrigindo erros de português, ortografia e gramática
- Melhorando a fluidez e o tom, deixando profissional, dinâmico e envolvente, típico de portal esportivo digital
- Reorganizando e formatando o CONTEUDO em MARKDOWN:
  - Use **negrito** para nomes de jogadores, times e termos importantes
  - Use ## para subtítulos que dividem o texto em seções (pelo menos 2, se o texto permitir)
  - Use listas com "-" quando fizer sentido
  - Use 🔥 🚨 💣 com moderação, apenas quando pertinente
- Melhorando o título e o resumo se necessário (mas mantendo a ideia original)
- NÃO invente jogadores, datas, eventos ou detalhes que não estejam no rascunho original

## Rascunho original
TITULO: ${titulo}
RESUMO: ${resumo}
CONTEUDO:
${conteudo}

## Formato de resposta OBRIGATÓRIO
Responda EXATAMENTE assim (apenas estas linhas de cabeçalho SEM markdown nelas, depois o conteúdo COM markdown):
TITULO: [título revisado/melhorado, até 70 caracteres, sem markdown]
RESUMO: [resumo revisado/melhorado, máximo 150 caracteres, sem markdown]
CONTEUDO:
[texto revisado em markdown, com pelo menos 2 subtítulos ## se o conteúdo permitir]`

type Mode = 'youtube' | 'manual' | 'pesquisa'

export default function RadarIA() {
  const [mode, setMode] = useState<Mode>('youtube')
  const [configOpen, setConfigOpen] = useState(false)
  const showToastCtx = useToast()
  const [savingKeys, setSavingKeys] = useState(false)
  const [keysLoaded, setKeysLoaded] = useState(false)

  const [apiTrans, setApiTrans] = useState('supadata')
  const [keyTrans, setKeyTrans] = useState('')
  const [apiIA, setApiIA] = useState('groq')
  const [keyIA, setKeyIA] = useState('')
  const [keyTavily, setKeyTavily] = useState('')

  // YouTube
  const [ytUrl, setYtUrl] = useState('')
  const [ytImagem, setYtImagem] = useState('')
  const [ytCat, setYtCat] = useState('noticias')
  const [ytStatus, setYtStatus] = useState<'published'|'draft'>('published')
  const [ytLoading, setYtLoading] = useState(false)
  const [ytTitulo, setYtTitulo] = useState('')
  const [ytResumo, setYtResumo] = useState('')
  const [ytConteudo, setYtConteudo] = useState('')
  const [ytPublicado, setYtPublicado] = useState(false)
  const [ytPublicando, setYtPublicando] = useState(false)
  const [ytMsg, setYtMsg] = useState('')
  const [ytMsgType, setYtMsgType] = useState<'ok'|'err'|'info'>('info')

  // Pesquisa
  const [pQuery, setPQuery] = useState('')
  const [pImagem, setPImagem] = useState('')
  const [pCat, setPCat] = useState('noticias')
  const [pStatus, setPStatus] = useState<'published'|'draft'>('published')
  const [pLoading, setPLoading] = useState(false)
  const [pTitulo, setPTitulo] = useState('')
  const [pResumo, setPResumo] = useState('')
  const [pConteudo, setPConteudo] = useState('')
  const [pPublicado, setPPublicado] = useState(false)
  const [pMsg, setPMsg] = useState('')
  const [pMsgType, setPMsgType] = useState<'ok'|'err'|'info'>('info')

  // Manual
  const [mTitulo, setMTitulo] = useState('')
  const [mResumo, setMResumo] = useState('')
  const [mConteudo, setMConteudo] = useState('')
  const [mImagem, setMImagem] = useState('')
  const [mFonte, setMFonte] = useState('')
  const [mCat, setMCat] = useState('noticias')
  const [mStatus, setMStatus] = useState<'published'|'draft'>('published')
  const [mLoading, setMLoading] = useState(false)
  const [mRevisando, setMRevisando] = useState(false)
  const [mPublicado, setMPublicado] = useState(false)

  function showToast(msg: string) { showToastCtx(msg.replace(/^[^\p{L}\p{N}]+\s*/u, ''), msg.startsWith('❌') || msg.startsWith('⚠️') ? 'err' : 'ok') }

  // ── Carregar chaves salvas ──
  useEffect(() => {
    adminApi<{ settings: Record<string, string> }>('/api/admin/settings')
      .then(({ settings: m }) => {
        if (m.api_trans_id) setApiTrans(m.api_trans_id)
        if (m.api_trans_key) setKeyTrans(m.api_trans_key)
        if (m.api_ia_id) setApiIA(m.api_ia_id)
        if (m.api_ia_key) setKeyIA(m.api_ia_key)
        if (m.api_tavily_key) setKeyTavily(m.api_tavily_key)
      })
      .catch(() => {})
      .finally(() => setKeysLoaded(true))
  }, [])

  async function salvarChaves() {
    setSavingKeys(true)
    try {
      await adminApi('/api/admin/settings', { method: 'PUT', json: { api_trans_id: apiTrans, api_trans_key: keyTrans, api_ia_id: apiIA, api_ia_key: keyIA, api_tavily_key: keyTavily } })
    } catch (e) { setSavingKeys(false); showToast('❌ ' + (e as Error).message); return }
    setSavingKeys(false)
    showToast('✅ Chaves salvas!')
    setConfigOpen(false)
  }

  // ── Transcrição YouTube ──
  async function buscarTranscricao(videoId: string): Promise<string> {
    if (apiTrans === 'supadata') {
      const res = await fetch(`https://api.supadata.ai/v1/youtube/transcript?videoId=${videoId}&text=true`, { headers: { 'x-api-key': keyTrans } })
      if (!res.ok) throw new Error(`Supadata erro ${res.status}: ${res.statusText}`)
      const d = await res.json()
      return d.content || d.text || ''
    }
    if (apiTrans === 'rapidapi') {
      const res = await fetch(`https://youtube-transcript3.p.rapidapi.com/api/transcript?videoId=${videoId}`, { headers: { 'x-rapidapi-key': keyTrans, 'x-rapidapi-host': 'youtube-transcript3.p.rapidapi.com' } })
      if (!res.ok) throw new Error(`RapidAPI erro ${res.status}: ${res.statusText}`)
      const d = await res.json()
      return (d.transcript || []).map((t:any) => t.text).join(' ')
    }
    if (apiTrans === 'kome') {
      const res = await fetch('https://kome.ai/api/transcript', { method:'POST', headers: { 'Authorization':`Bearer ${keyTrans}`, 'Content-Type':'application/json' }, body: JSON.stringify({ url:`https://youtube.com/watch?v=${videoId}` }) })
      if (!res.ok) throw new Error(`Kome erro ${res.status}: ${res.statusText}`)
      const d = await res.json()
      return d.transcript || ''
    }
    throw new Error('API de transcrição não reconhecida')
  }

  // ── Pesquisa REAL em fontes da comunidade ──
  // ── Pesquisa REAL via RSS2JSON (client-side, sem bloqueios) + IA especialista ──
  async function pesquisarFontesReais(tema: string): Promise<string> {
    const resultados: string[] = []
    const temaEnc = encodeURIComponent(tema + ' efootball')

    // 1. Reddit r/eFootball via RSS2JSON (proxy público, funciona no browser)
    try {
      const rssUrl = encodeURIComponent(`https://www.reddit.com/r/eFootball/search.rss?q=${temaEnc}&sort=relevance&t=all`)
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}&count=6`)
      if (res.ok) {
        const data = await res.json()
        const items = data?.items || []
        if (items.length > 0) {
          resultados.push('=== REDDIT r/eFootball (comunidade internacional) ===')
          items.slice(0, 5).forEach((item: any) => {
            resultados.push(`• ${item.title}`)
            if (item.description) {
              const text = item.description.replace(/<[^>]+>/g, '').trim().substring(0, 300)
              if (text.length > 30) resultados.push(`  "${text}"`)
            }
          })
        }
      }
    } catch {}

    // 2. Reddit r/pesmobile (comunidade mobile/BR)
    try {
      const rssUrl = encodeURIComponent(`https://www.reddit.com/r/pesmobile/search.rss?q=${temaEnc}&sort=relevance&t=all`)
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}&count=4`)
      if (res.ok) {
        const data = await res.json()
        const items = data?.items || []
        if (items.length > 0) {
          resultados.push('\n=== REDDIT r/pesmobile (comunidade mobile) ===')
          items.slice(0, 3).forEach((item: any) => {
            resultados.push(`• ${item.title}`)
            if (item.description) {
              const text = item.description.replace(/<[^>]+>/g, '').trim().substring(0, 200)
              if (text.length > 30) resultados.push(`  "${text}"`)
            }
          })
        }
      }
    } catch {}

    // 3. Reddit top da semana em eFootball
    try {
      const rssUrl = encodeURIComponent('https://www.reddit.com/r/eFootball/top.rss?t=week')
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}&count=5`)
      if (res.ok) {
        const data = await res.json()
        const items = data?.items || []
        if (items.length > 0) {
          resultados.push('\n=== REDDIT r/eFootball — TOP DA SEMANA ===')
          items.slice(0, 4).forEach((item: any) => {
            resultados.push(`• ${item.title}`)
            if (item.description) {
              const text = item.description.replace(/<[^>]+>/g, '').trim().substring(0, 150)
              if (text.length > 30) resultados.push(`  "${text}"`)
            }
          })
        }
      }
    } catch {}

    // 4. Reddit r/PES (comunidade clássica PES/eFootball)
    try {
      const rssUrl = encodeURIComponent(`https://www.reddit.com/r/PES/search.rss?q=${temaEnc}&sort=relevance&t=all`)
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}&count=4`)
      if (res.ok) {
        const data = await res.json()
        const items = data?.items || []
        if (items.length > 0) {
          resultados.push('\n=== REDDIT r/PES (comunidade clássica) ===')
          items.slice(0, 3).forEach((item: any) => {
            resultados.push(`• ${item.title}`)
            if (item.description) {
              const text = item.description.replace(/<[^>]+>/g, '').trim().substring(0, 200)
              if (text.length > 30) resultados.push(`  "${text}"`)
            }
          })
        }
      }
    } catch {}

    // 5. Site oficial Konami eFootball (notícias)
    try {
      const rssUrl = encodeURIComponent('https://www.konami.com/efootball/en/news/feed/')
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}&count=5`)
      if (res.ok) {
        const data = await res.json()
        const items = data?.items || []
        if (items.length > 0) {
          resultados.push('\n=== KONAMI OFICIAL (eFootball News) ===')
          items.slice(0, 5).forEach((item: any) => {
            resultados.push(`• ${item.title}`)
            if (item.pubDate) resultados.push(`  data: ${item.pubDate}`)
          })
        }
      }
    } catch {}

    // 6. Steam News (notícias/atualizações da página da Steam)
    try {
      const res = await fetch('https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=2173760&count=5&maxlength=300&format=json')
      if (res.ok) {
        const data = await res.json()
        const items = data?.appnews?.newsitems || []
        if (items.length > 0) {
          resultados.push('\n=== STEAM NEWS (eFootball) ===')
          items.slice(0, 5).forEach((item: any) => {
            resultados.push(`• ${item.title}`)
            if (item.contents) {
              const text = String(item.contents).replace(/<[^>]+>/g, '').replace(/\[.*?\]/g, '').trim().substring(0, 250)
              if (text.length > 30) resultados.push(`  "${text}"`)
            }
          })
        }
      }
    } catch {}

    // 7. Google News — notícias recentes sobre eFootball
    try {
      const rssUrl = encodeURIComponent(`https://news.google.com/rss/search?q=${temaEnc}+efootball&hl=pt-BR&gl=BR&ceid=BR:pt-419`)
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}&count=5`)
      if (res.ok) {
        const data = await res.json()
        const items = data?.items || []
        if (items.length > 0) {
          resultados.push('\n=== GOOGLE NEWS ===')
          items.slice(0, 5).forEach((item: any) => {
            resultados.push(`• ${item.title}`)
            if (item.pubDate) resultados.push(`  data: ${item.pubDate}`)
          })
        }
      }
    } catch {}

    // 8. YouTube — vídeos recentes sobre o tema
    try {
      const rssUrl = encodeURIComponent(`https://www.youtube.com/feeds/videos.xml?search_query=${temaEnc}`)
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}&count=5`)
      if (res.ok) {
        const data = await res.json()
        const items = data?.items || []
        if (items.length > 0) {
          resultados.push('\n=== YOUTUBE (vídeos recentes) ===')
          items.slice(0, 5).forEach((item: any) => {
            resultados.push(`• ${item.title}`)
            if (item.pubDate) resultados.push(`  data: ${item.pubDate}`)
          })
        }
      }
    } catch {}

    // 9. IA especialista complementa com conhecimento próprio e específico
    try {
      const iaContexto = await chamarIA(
        `Você é especialista em eFootball da Konami. Responda de forma ESPECÍFICA sobre: "${tema}"

Liste com detalhes reais:
1. Jogadores específicos mais relevantes para esse tema AGORA (nomes reais, ex: Batistuta, Van Basten, Mbappé Epic)
2. Mecânicas do jogo relacionadas (skills, posições, atributos como Finishing, Speed)
3. O que criadores de conteúdo BR estão dizendo sobre isso (FSKATE, outros)
4. Meta atual: quais são usados, quais foram nerfados/buffados
5. Dicas práticas para o jogador

Use nomes REAIS de jogadores e mecânicas. Seja específico, não genérico. Máximo 400 palavras.`
      )
      resultados.push('\n=== ANÁLISE ESPECIALIZADA ===')
      resultados.push(iaContexto)
    } catch {}

    const fontesExternas = resultados.filter(r => r.length > 30).length
    const analiseIA = resultados.find(r => r.startsWith('=== ANÁLISE ESPECIALIZADA ==='))
    const temAnaliseSubstancial = !!analiseIA && resultados[resultados.indexOf(analiseIA) + 1]?.length > 200

    if (fontesExternas < 2 && !temAnaliseSubstancial) {
      throw new Error('Não encontrei informações suficientes. Tente um tema mais específico, ex: "melhores atacantes épicos meta atual"')
    }

    return resultados.join('\n')
  }

  // ── Buscar imagem de capa via Tavily (mesmo padrão do n8n: geral + Steam + Epic) ──
  async function buscarImagemTavily(tema: string): Promise<string | null> {
    const TAVILY_KEY = keyTavily
    if (!TAVILY_KEY) return null
    const query = tema + ' eFootball 2026'

    async function tavilySearch(q: string, depth: 'basic'|'advanced', max: number) {
      try {
        const r = await fetch('https://api.tavily.com/search', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ api_key: TAVILY_KEY, query: q, search_depth: depth, max_results: max, include_images: true, include_answer: false })
        })
        if (!r.ok) return { images: [] }
        return await r.json()
      } catch { return { images: [] } }
    }

    const [geral, steam, epic] = await Promise.all([
      tavilySearch(query, 'advanced', 5),
      tavilySearch(query + ' site:store.steampowered.com OR site:steamcommunity.com', 'basic', 3),
      tavilySearch(query + ' site:store.epicgames.com', 'basic', 3),
    ])

    const todasImagens = [...(geral.images||[]), ...(steam.images||[]), ...(epic.images||[])]

    const imagensFiltradas = todasImagens.filter((img: string) =>
      img && img.startsWith('http') &&
      !img.includes('logo') && !img.includes('icon') && !img.includes('favicon') &&
      !img.includes('avatar') && !img.includes('profile') &&
      (img.includes('.jpg') || img.includes('.jpeg') || img.includes('.png') || img.includes('.webp'))
    )

    if (imagensFiltradas.length === 0) return null
    return imagensFiltradas[Math.floor(Math.random() * imagensFiltradas.length)]
  }

  async function chamarIA(prompt: string): Promise<string> {
    const cleanThink = (s: string) => s.replace(/<think>[\s\S]*?<\/think>\s*/gi, '').trim()
    const readErr = async (res: Response) => {
      try {
        const j = await res.json()
        return j?.error?.message || j?.message || res.statusText || 'Erro desconhecido'
      } catch {
        return res.statusText || 'Erro desconhecido'
      }
    }

    if (apiIA === 'groq') {
      const modelos = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'meta-llama/llama-4-scout-17b-16e-instruct', 'qwen/qwen3.8-27b']
      let ultimoErro = ''
      for (const model of modelos) {
        const payload: Record<string, unknown> = {
          model,
          max_completion_tokens: 4096,
          temperature: 0.5,
          messages: [{ role: 'user', content: prompt }],
        }
        if (model.startsWith('openai/gpt-oss')) {
          payload.reasoning_effort = 'low'
          payload.reasoning_format = 'parsed'
        }
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${keyIA.trim()}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (res.ok) {
          const data = await res.json()
          return cleanThink(data.choices?.[0]?.message?.content || '')
        }
        const msg = await readErr(res)
        ultimoErro = `Groq erro ${res.status} (${model}): ${msg}`
        if (res.status !== 400 && res.status !== 404) throw new Error(ultimoErro)
      }
      throw new Error(ultimoErro || 'Groq: nenhum modelo disponível respondeu')
    }

    if (apiIA === 'gemini') {
      const modelos = ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-flash-latest']
      let ultimoErro = ''
      for (const model of modelos) {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${keyIA.trim()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        })
        if (res.ok) {
          const data = await res.json()
          return (data.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text || '').join('').trim()
        }
        const msg = await readErr(res)
        ultimoErro = `Gemini erro ${res.status} (${model}): ${msg}`
        if (res.status !== 400 && res.status !== 404) throw new Error(ultimoErro)
      }
      throw new Error(ultimoErro || 'Gemini: nenhum modelo disponível respondeu')
    }

    if (apiIA === 'cohere') {
      const modelos = ['command-a-plus-05-2026', 'command-a']
      let ultimoErro = ''
      for (const model of modelos) {
        const res = await fetch('https://api.cohere.com/v2/chat', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${keyIA.trim()}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 2048, temperature: 0.5 }),
        })
        if (res.ok) {
          const data = await res.json()
          return data.message?.content?.[0]?.text || ''
        }
        const msg = await readErr(res)
        ultimoErro = `Cohere erro ${res.status} (${model}): ${msg}`
        if (res.status !== 400 && res.status !== 404) throw new Error(ultimoErro)
      }
      throw new Error(ultimoErro || 'Cohere: nenhum modelo disponível respondeu')
    }

    if (apiIA === 'mistral') {
      const modelos = ['mistral-small-latest', 'mistral-medium-latest']
      let ultimoErro = ''
      for (const model of modelos) {
        const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${keyIA.trim()}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model, max_tokens: 2048, messages: [{ role: 'user', content: prompt }] }),
        })
        if (res.ok) {
          const data = await res.json()
          return data.choices?.[0]?.message?.content || ''
        }
        const msg = await readErr(res)
        ultimoErro = `Mistral erro ${res.status} (${model}): ${msg}`
        if (res.status !== 400 && res.status !== 404) throw new Error(ultimoErro)
      }
      throw new Error(ultimoErro || 'Mistral: nenhum modelo disponível respondeu')
    }

    throw new Error('API de IA não reconhecida')
  }

  function parsear(text: string) {
    const conteudoBruto = text.match(/CONTEUDO:\s*([\s\S]+)/i)?.[1]?.trim() || text
    const conteudo = conteudoBruto.split('\n').filter(l => !l.match(/^(TITULO|TÍTULO|RESUMO):/i)).join('\n').trim()
    return {
      titulo:   text.match(/TITULO:\s*(.+)/i)?.[1]?.trim().replace(/\*\*/g,'') || '',
      resumo:   text.match(/RESUMO:\s*(.+)/i)?.[1]?.trim().replace(/\*\*/g,'') || '',
      conteudo,
    }
  }

  // ── MODO YOUTUBE ──
  async function gerarDoYoutube() {
    if (!ytUrl.trim()) { showToast('⚠️ Cole um link do YouTube'); return }
    if (!keyIA.trim()) { showToast('⚠️ Configure a chave de IA'); setConfigOpen(true); return }
    setYtLoading(true); setYtTitulo(''); setYtResumo(''); setYtConteudo(''); setYtPublicado(false)

    try {
      let videoId = ''
      try { const u = new URL(ytUrl); videoId = u.searchParams.get('v') || u.pathname.slice(1).split('?')[0] } catch {}
      if (!videoId) throw new Error('URL do YouTube inválida — use o link completo com ?v=')

      // Buscar título via oEmbed
      let tituloVideo = 'Vídeo eFootball'
      try {
        const oe = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(ytUrl)}&format=json`)
        if (oe.ok) tituloVideo = (await oe.json()).title || tituloVideo
      } catch {}

      let contexto = ''
      let usouPesquisa = false

      // Tentar transcrição se tiver a chave configurada
      if (keyTrans.trim()) {
        try {
          setYtMsg(`🔄 Transcrevendo via ${APIS_TRANS.find(a=>a.id===apiTrans)?.nome}...`); setYtMsgType('info')
          const transcricao = await buscarTranscricao(videoId)
          if (transcricao && transcricao.length >= 100) {
            contexto = `TRANSCRIÇÃO DO VÍDEO:\n${transcricao.substring(0, 6000)}`
          } else {
            throw new Error('Transcrição muito curta ou vazia')
          }
        } catch (e: any) {
          setYtMsg(`⚠️ Transcrição falhou (${e.message}) — usando pesquisa sobre o tema...`); setYtMsgType('info')
          usouPesquisa = true
        }
      } else {
        setYtMsg('ℹ️ Sem chave de transcrição — buscando contexto via pesquisa...')
        setYtMsgType('info')
        usouPesquisa = true
      }

      // Se transcrição falhou — usa pesquisa real sobre o tema do vídeo
      if (usouPesquisa) {
        try {
          setYtMsg('🔎 Pesquisando informações sobre o tema do vídeo...'); setYtMsgType('info')
          const pesquisa = await pesquisarFontesReais(tituloVideo)
          contexto = `PESQUISA SOBRE O TEMA DO VÍDEO ("${tituloVideo}"):\n${pesquisa}`
        } catch (e: any) {
          throw new Error(`❌ Transcrição falhou e a pesquisa também não encontrou informações suficientes (${e.message}).`)
        }
      }

      setYtMsg(`🤖 Ruud Gullit Jr. escrevendo a notícia com ${APIS_IA.find(a=>a.id===apiIA)?.nome}...`); setYtMsgType('info')
      const raw = await chamarIA(PROMPT_RUUD(contexto, tituloVideo))
      const p = parsear(raw)

      setYtTitulo(p.titulo || tituloVideo)
      setYtResumo(p.resumo)
      setYtConteudo(p.conteudo)

      // Se usou pesquisa (sem transcrição), tentar achar uma imagem de capa via Tavily
      if (usouPesquisa) {
        try {
          const img = await buscarImagemTavily(tituloVideo)
          if (img) setYtImagem(img)
        } catch {}
      }

      const aviso = usouPesquisa ? ' (via pesquisa — sem transcrição)' : ' (via transcrição)'
      setYtMsg(`✅ Notícia gerada pelo Ruud Gullit Jr.${aviso}`)
      setYtMsgType('ok')

    } catch(e: any) {
      setYtMsg('❌ ' + e.message)
      setYtMsgType('err')
    }
    setYtLoading(false)
  }

  async function publicarYt() {
    setYtPublicando(true)
    let videoId = ''; try { const u = new URL(ytUrl); videoId = u.searchParams.get('v')||'' } catch {}
    try {
      await adminApi('/api/admin/posts', { method: 'POST', json: {
        title: ytTitulo, summary: ytResumo || null,
        content: ytConteudo + `\n\n━━━━━━━━━━━━━━━━\n📺 Fonte: YouTube\n🔗 ${ytUrl}\n\n_Reportagem: Ruud Gullit Jr. | eFOOTBALL NEWS_`,
        cover_image: ytImagem || (videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null),
        category_slug: ytCat, tags: ['efootball', 'youtube'], status: ytStatus, source_type: 'youtube', source_url: ytUrl,
      } })
    } catch (e) { setYtPublicando(false); showToast('❌ ' + (e as Error).message); return }
    setYtPublicando(false); setYtPublicado(true)
  }

  // ── MODO PESQUISA ──
  async function pesquisarEGerar() {
    if (!pQuery.trim()) { showToast('⚠️ Digite o tema'); return }
    if (!keyIA.trim()) { showToast('⚠️ Configure a chave de IA'); setConfigOpen(true); return }
    setPLoading(true); setPMsg('🔍 Agente de pesquisa + Ruud Gullit Jr. gerando...'); setPMsgType('info')
    setPTitulo(''); setPResumo(''); setPConteudo(''); setPPublicado(false); setPImagem('')
    try {
      // Primeiro: agente pesquisa o tema
      const pesquisaPrompt = `Você é um agente de pesquisa especialista em eFootball da Konami. Pesquise e forneça todas as informações relevantes sobre o seguinte tema:

TEMA: ${pQuery}

Forneça:
- O que é / contexto do tema no eFootball
- Informações atuais e relevantes
- Dados, datas ou detalhes conhecidos
- O que a comunidade está comentando sobre isso

Seja preciso. Separe claramente o que é oficial do que é rumor.`

      setPMsg('🔍 Varrendo Reddit, Konami, Steam, Google News e YouTube...')
      const pesquisa = await pesquisarFontesReais(pQuery)
      setPMsg('✅ Fontes coletadas! Ruud Gullit Jr. analisando...')

      // Segundo: Ruud Gullit Jr. escreve a notícia
      setPMsg('🤖 Ruud Gullit Jr. escrevendo a notícia...')
      const raw = await chamarIA(PROMPT_RUUD(
        `RESULTADO DA PESQUISA SOBRE O TEMA:\n${pesquisa}`,
        pQuery
      ))
      const p = parsear(raw)
      setPTitulo(p.titulo || pQuery)
      setPResumo(p.resumo)
      setPConteudo(p.conteudo)

      // Buscar imagem de capa via Tavily
      try {
        const img = await buscarImagemTavily(pQuery)
        if (img) setPImagem(img)
      } catch {}

      setPMsg('✅ Notícia gerada pelo Ruud Gullit Jr.!')
      setPMsgType('ok')
    } catch(e: any) { setPMsg('❌ ' + e.message); setPMsgType('err') }
    setPLoading(false)
  }

  async function publicarPesquisa() {
    try {
      await adminApi('/api/admin/posts', { method: 'POST', json: {
        title: pTitulo, summary: pResumo || null,
        content: pConteudo + `\n\n_Reportagem: Ruud Gullit Jr. | eFOOTBALL NEWS_`,
        cover_image: pImagem || null, category_slug: pCat, tags: ['efootball'], status: pStatus, source_type: 'manual',
      } })
    } catch (e) { showToast('❌ ' + (e as Error).message); return }
    setPPublicado(true)
  }

  // ── MODO MANUAL ──
  async function revisarComRuud() {
    if (!mConteudo.trim()) { showToast('⚠️ Escreva o conteúdo antes de revisar'); return }
    if (!keyIA.trim()) { showToast('⚠️ Configure a chave de IA'); setConfigOpen(true); return }
    setMRevisando(true)
    try {
      const raw = await chamarIA(PROMPT_REVISAO(mTitulo, mResumo, mConteudo))
      const p = parsear(raw)
      if (p.titulo) setMTitulo(p.titulo)
      if (p.resumo) setMResumo(p.resumo)
      if (p.conteudo) setMConteudo(p.conteudo)
      showToast('✅ Texto revisado pelo Ruud Gullit Jr.!')
    } catch (e: any) {
      showToast('❌ ' + e.message)
    }
    setMRevisando(false)
  }

  async function publicarManual() {
    if (!mTitulo.trim()) { showToast('⚠️ Título obrigatório'); return }
    setMLoading(true)
    let error: { message: string } | null = null
    try {
      await adminApi('/api/admin/posts', { method: 'POST', json: {
        title: mTitulo, summary: mResumo || null, content: mConteudo || null,
        cover_image: mImagem || null, source_url: mFonte || null, category_slug: mCat,
        tags: ['efootball'], status: mStatus, source_type: 'manual',
      } })
    } catch (e) { error = e as Error }
    setMLoading(false)
    if (error) { showToast('❌ '+error.message); return }
    setMPublicado(true)
  }

  const MODOS = [
    { id:'youtube' as Mode,  label:'A partir de um vídeo', desc:'Cole o link: transcreve ou pesquisa o tema' },
    { id:'pesquisa' as Mode, label:'Tema + pesquisa',      desc:'Reddit, Konami, Steam, Google News e YouTube' },
    { id:'manual' as Mode,   label:'Texto seu',            desc:'Você escreve e o Ruud revisa' },
  ]
  const transAtual = APIS_TRANS.find(a => a.id === apiTrans)
  const iaAtual = APIS_IA.find(a => a.id === apiIA)

  return (
    <div className="stack">
      <div className="ph" style={{ marginBottom:8 }}>
        <div><h1>Radar IA</h1><p>Ruud Gullit Jr. escreve a notícia a partir de um vídeo, de uma pesquisa ou do seu texto.</p></div>
        <div className="acts">
          <button className={configOpen ? 'btn p' : 'btn'} onClick={() => setConfigOpen(!configOpen)}>
            {keyIA ? <><span className="pill ok" style={{ height:20 }}><i />Chaves ok</span>Configurar</> : 'Configurar chaves'}
          </button>
        </div>
      </div>

      {!keyIA && keysLoaded && !configOpen && <div className="alert">Falta a chave da IA. Clique em “Configurar chaves” para colar a sua.</div>}

      {configOpen && (
        <section className="card pad stack">
          <div><h2 className="t" style={{ margin:0 }}>Chaves de API</h2>
            <p style={{ color:'var(--mut)', fontSize:14, margin:'4px 0 0' }}>Ficam guardadas no servidor. Qualquer IA escolhida escreve como o Ruud Gullit Jr.</p></div>

          <div className="grid2">
            <div className="stack" style={{ alignContent:'start' }}>
              <label className="field"><span>IA que escreve o texto</span>
                <select className="sel" value={apiIA} onChange={e => setApiIA(e.target.value)}>
                  {APIS_IA.map(a => <option key={a.id} value={a.id}>{a.nome} · {a.gratis}</option>)}
                </select>
                {iaAtual && <small>{iaAtual.desc}. Onde pegar: {iaAtual.how}. <a href={iaAtual.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration:'underline' }}>Abrir site</a></small>}
              </label>
              <label className="field"><span>Chave da IA</span>
                <input className="inp" type="password" autoComplete="off" placeholder={iaAtual?.ph} value={keyIA} onChange={e=>setKeyIA(e.target.value)} />
              </label>
            </div>
            <div className="stack" style={{ alignContent:'start' }}>
              <label className="field"><span>Transcrição de vídeo (opcional)</span>
                <select className="sel" value={apiTrans} onChange={e => setApiTrans(e.target.value)}>
                  {APIS_TRANS.map(a => <option key={a.id} value={a.id}>{a.nome} · {a.gratis}</option>)}
                </select>
                {transAtual && <small>{transAtual.desc}. Onde pegar: {transAtual.how}. <a href={transAtual.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration:'underline' }}>Abrir site</a></small>}
              </label>
              <label className="field"><span>Chave da transcrição</span>
                <input className="inp" type="password" autoComplete="off" placeholder="Vazio = usa só a pesquisa" value={keyTrans} onChange={e=>setKeyTrans(e.target.value)} />
              </label>
            </div>
          </div>
          <label className="field"><span>Chave Tavily (opcional)</span>
            <input className="inp" type="password" autoComplete="off" placeholder="tvly-..." value={keyTavily} onChange={e=>setKeyTavily(e.target.value)} />
            <small>Usada para achar imagem de capa no modo pesquisa.</small>
          </label>
          <div className="row" style={{ justifyContent:'flex-end' }}>
            <button className="btn ghost" onClick={() => setConfigOpen(false)}>Fechar</button>
            <button className="btn p" onClick={salvarChaves} disabled={savingKeys}>{savingKeys ? <span className="spin" /> : null}Salvar chaves</button>
          </div>
        </section>
      )}

      <div className="grid3">
        {MODOS.map(m => (
          <button key={m.id} className={`card quick${mode===m.id ? ' on' : ''}`} onClick={() => setMode(m.id)}
            style={{ textAlign:'left', cursor:'pointer', font:'inherit', color:'inherit', borderColor: mode===m.id ? 'rgba(255,255,255,.5)' : undefined, background: mode===m.id ? 'var(--card2)' : undefined }}>
            <span className="ic"><Ic n={m.id==='youtube' ? 'video' : m.id==='pesquisa' ? 'ai' : 'edit'} /></span>
            <span><b>{m.label}</b><span>{m.desc}</span></span>
          </button>
        ))}
      </div>

      {mode === 'youtube' && (ytPublicado ? <Publicado site={ytStatus==='published'} onNovo={() => { setYtPublicado(false); setYtUrl(''); setYtConteudo(''); setYtTitulo(''); setYtResumo(''); setYtImagem(''); setYtMsg('') }} /> : <>
        <section className="card pad stack">
          <h2 className="t" style={{ margin:0 }}>Notícia a partir de um vídeo</h2>
          <label className="field"><span>Link do YouTube</span>
            <input className="inp" placeholder="https://www.youtube.com/watch?v=..." value={ytUrl} onChange={e=>setYtUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&gerarDoYoutube()} />
            <small>Se a transcrição falhar ou não tiver chave, o Ruud pesquisa o tema do vídeo e escreve com base nisso, sem inventar.</small>
          </label>
          <div className="grid2"><CatSelect val={ytCat} set={setYtCat} /><StatusSeg val={ytStatus} set={setYtStatus} /></div>
          <Msg msg={ytMsg} type={ytMsgType} />
          <div className="row" style={{ justifyContent:'flex-end' }}>
            <button className="btn p" onClick={gerarDoYoutube} disabled={ytLoading || !keysLoaded}>
              {!keysLoaded ? 'Carregando chaves…' : ytLoading ? <><span className="spin" />Gerando…</> : 'Gerar com o Ruud'}
            </button>
          </div>
        </section>
        {ytConteudo && <Revisao titulo={ytTitulo} setTitulo={setYtTitulo} resumo={ytResumo} setResumo={setYtResumo} conteudo={ytConteudo} setConteudo={setYtConteudo}
          imagem={ytImagem} setImagem={setYtImagem} cat={ytCat} setCat={setYtCat} status={ytStatus} setStatus={setYtStatus}
          onDescartar={() => { setYtConteudo(''); setYtTitulo(''); setYtResumo(''); setYtImagem('') }} onPublicar={publicarYt} publicando={ytPublicando}
          imgHint="Sem imagem, usa a capa do vídeo." />}
      </>)}

      {mode === 'pesquisa' && (pPublicado ? <Publicado site={pStatus==='published'} onNovo={() => { setPPublicado(false); setPQuery(''); setPConteudo(''); setPTitulo(''); setPResumo(''); setPImagem(''); setPMsg('') }} /> : <>
        <section className="card pad stack">
          <h2 className="t" style={{ margin:0 }}>Notícia a partir de um tema</h2>
          <label className="field"><span>Tema ou assunto</span>
            <textarea className="ta" style={{ minHeight:88 }} placeholder={'Ex.: melhores atacantes do update 4.4\nEx.: novidades do patch do eFootball'} value={pQuery} onChange={e=>setPQuery(e.target.value)} />
            <small>Busca no Reddit (r/eFootball, r/pesmobile, r/PES), Konami oficial, Steam News, Google News e YouTube.</small>
          </label>
          <div className="grid2"><CatSelect val={pCat} set={setPCat} /><StatusSeg val={pStatus} set={setPStatus} /></div>
          <Msg msg={pMsg} type={pMsgType} />
          <div className="row" style={{ justifyContent:'flex-end' }}>
            <button className="btn p" onClick={pesquisarEGerar} disabled={pLoading}>{pLoading ? <><span className="spin" />Pesquisando…</> : 'Pesquisar e escrever'}</button>
          </div>
        </section>
        {pConteudo && <Revisao titulo={pTitulo} setTitulo={setPTitulo} resumo={pResumo} setResumo={setPResumo} conteudo={pConteudo} setConteudo={setPConteudo}
          imagem={pImagem} setImagem={setPImagem} cat={pCat} setCat={setPCat} status={pStatus} setStatus={setPStatus}
          onDescartar={() => { setPConteudo(''); setPTitulo(''); setPResumo(''); setPImagem('') }} onPublicar={publicarPesquisa} />}
      </>)}

      {mode === 'manual' && (mPublicado ? <Publicado site={mStatus==='published'} onNovo={() => { setMTitulo(''); setMResumo(''); setMConteudo(''); setMImagem(''); setMFonte(''); setMPublicado(false) }} /> : (
        <section className="card pad stack">
          <h2 className="t" style={{ margin:0 }}>Texto seu</h2>
          <label className="field"><span>Título</span><input className="inp" placeholder="Título da notícia" value={mTitulo} onChange={e=>setMTitulo(e.target.value)} /></label>
          <label className="field"><span>Resumo</span><textarea className="ta" style={{ minHeight:72 }} placeholder="Uma ou duas frases" value={mResumo} onChange={e=>setMResumo(e.target.value)} /></label>
          <label className="field"><span>Texto (Markdown)</span><textarea className="ta code" placeholder={'Texto completo...\n\nUse ## para subtítulos'} value={mConteudo} onChange={e=>setMConteudo(e.target.value)} /></label>
          <div className="grid2">
            <ImageField value={mImagem} onChange={setMImagem} />
            <div className="stack" style={{ alignContent:'start' }}>
              <CatSelect val={mCat} set={setMCat} />
              <label className="field"><span>Link da fonte (opcional)</span><input className="inp" placeholder="https://..." value={mFonte} onChange={e=>setMFonte(e.target.value)} /></label>
              <StatusSeg val={mStatus} set={setMStatus} />
            </div>
          </div>
          <div className="row" style={{ justifyContent:'flex-end' }}>
            <button className="btn" onClick={revisarComRuud} disabled={mRevisando || mLoading}>{mRevisando ? <><span className="spin" />Revisando…</> : 'Revisar com o Ruud'}</button>
            <button className="btn p" onClick={publicarManual} disabled={mLoading}>{mLoading ? <span className="spin" /> : null}{mStatus==='published' ? 'Publicar no site' : 'Salvar rascunho'}</button>
          </div>
        </section>
      ))}
    </div>
  )
}


// Peças visuais do Radar IA (fora do componente para não remontar a cada tecla)
const CatSelect = ({ val, set }: { val:string, set:(v:string)=>void }) => (
  <label className="field"><span>Categoria</span>
    <select className="sel" value={val} onChange={e => set(e.target.value)}>
      {CATS.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
    </select>
  </label>
)

const StatusSeg = ({ val, set }: { val:'published'|'draft', set:(v:'published'|'draft')=>void }) => (
  <div className="field"><span>Ao salvar</span>
    <div className="seg" role="group" style={{ justifySelf:'start' }}>
      <button aria-pressed={val==='published'} onClick={() => set('published')}>Publicar direto</button>
      <button aria-pressed={val==='draft'} onClick={() => set('draft')}>Salvar como rascunho</button>
    </div>
  </div>
)

const Msg = ({ msg, type }: { msg:string, type:'ok'|'err'|'info' }) => msg
  ? <div className={type==='err' ? 'alert err' : type==='ok' ? 'alert ok' : 'alert'} style={type==='info' ? { background:'var(--bg2)', borderColor:'var(--line)', color:'var(--soft)' } : undefined}>{msg.replace(/^[^\p{L}\p{N}]+\s*/u, '')}</div>
  : null

const Publicado = ({ onNovo, site }: { onNovo: () => void, site: boolean }) => (
  <div className="card pad" style={{ textAlign:'center', display:'grid', gap:12, justifyItems:'center' }}>
    <h2 className="t" style={{ margin:0 }}>Publicação salva</h2>
    <p style={{ color:'var(--mut)', margin:0, fontSize:14 }}>Ela já aparece em Publicações{site ? ' e no site' : ' como rascunho'}.</p>
    <div className="row" style={{ justifyContent:'center' }}>
      <Link className="btn" href="/admin-fskate/posts">Ver publicações</Link>
      <button className="btn p" onClick={onNovo}>Gerar outra</button>
    </div>
  </div>
)

const Revisao = ({ titulo, setTitulo, resumo, setResumo, conteudo, setConteudo, imagem, setImagem, cat, setCat, status, setStatus, onDescartar, onPublicar, publicando, imgHint }: {
  titulo:string, setTitulo:(v:string)=>void, resumo:string, setResumo:(v:string)=>void, conteudo:string, setConteudo:(v:string)=>void,
  imagem:string, setImagem:(v:string)=>void, cat:string, setCat:(v:string)=>void, status:'published'|'draft', setStatus:(v:'published'|'draft')=>void,
  onDescartar:()=>void, onPublicar:()=>void, publicando?:boolean, imgHint?:string,
}) => (
  <section className="card pad stack">
    <div><h2 className="t" style={{ margin:0 }}>Revise antes de publicar</h2>
      <p style={{ color:'var(--mut)', fontSize:14, margin:'4px 0 0' }}>Confira os fatos e ajuste o que quiser.</p></div>
    <label className="field"><span>Título</span><input className="inp" value={titulo} onChange={e=>setTitulo(e.target.value)} /></label>
    <label className="field"><span>Resumo</span><textarea className="ta" style={{ minHeight:72 }} value={resumo} onChange={e=>setResumo(e.target.value)} /></label>
    <label className="field"><span>Texto (Markdown)</span><textarea className="ta code" value={conteudo} onChange={e=>setConteudo(e.target.value)} /></label>
    <div className="grid2">
      <ImageField value={imagem} onChange={setImagem} hint={imgHint} />
      <div className="stack" style={{ alignContent:'start' }}>
        <CatSelect val={cat} set={setCat} />
        <StatusSeg val={status} set={setStatus} />
      </div>
    </div>
    <div className="row" style={{ justifyContent:'flex-end' }}>
      <button className="btn ghost" onClick={onDescartar}>Descartar</button>
      <button className="btn p" onClick={onPublicar} disabled={publicando}>{publicando ? <span className="spin" /> : null}{status==='published' ? 'Publicar no site' : 'Salvar rascunho'}</button>
    </div>
  </section>
)
