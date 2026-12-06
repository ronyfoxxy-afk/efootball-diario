'use client'
import { useState, useEffect } from 'react'
import { api as adminApi, useToast } from '../_ui/ui'

// Cores do padrão FSKATE (SITE_DESIGN.md). Vermelho só em botões e destaques.
const G = {
  bg: '#121212', surface: '#1e1e1e', surface2: '#171717',
  border: 'rgba(255,255,255,.08)', border2: 'rgba(255,255,255,.16)',
  text: '#f2f2f2', muted: '#cfcfcf', dim: '#9c9c9c',
  gold: '#d1262e', green: '#3fb37f', red: '#e5393f', blue: '#cfcfcf',
}
const DISP = "var(--font-bebas),'Bebas Neue',sans-serif"

const APIS_TRANS = [
  { id: 'supadata', nome: 'Supadata',  desc: 'Melhor opção — direto do YouTube', gratis: '100/mês grátis', cor: G.green, link: 'https://supadata.ai',                                                                     ph: 'sup_...',          how: 'supadata.ai → Sign up → API → Create Key' },
  { id: 'rapidapi', nome: 'RapidAPI',  desc: 'Plano gratuito disponível',         gratis: '100/mês grátis', cor: G.blue,  link: 'https://rapidapi.com/solid-api-solid-api-default/api/youtube-transcript3', ph: 'sua-rapid-api-key', how: 'rapidapi.com → Subscribe Free → Get Key' },
  { id: 'kome',     nome: 'Kome AI',   desc: 'Transcrição + resumo automático',   gratis: 'Plano gratuito', cor: '#8b5cf6', link: 'https://kome.ai',                                                                      ph: 'km_...',           how: 'kome.ai → Sign up → Settings → API Key' },
]
const APIS_IA = [
  { id: 'groq',    nome: 'Groq',          desc: 'Ultra rápido — llama-3.3 grátis', gratis: '14.400/dia grátis', cor: G.green,   link: 'https://console.groq.com',              ph: 'gsk_...',  how: 'console.groq.com → API Keys → Create API Key' },
  { id: 'gemini',  nome: 'Google Gemini', desc: 'Gemini Flash (versão mais recente)',     gratis: '15 req/min grátis', cor: G.blue,    link: 'https://aistudio.google.com/apikey',    ph: 'AIza...', how: 'aistudio.google.com → Get API key' },
  { id: 'cohere',  nome: 'Cohere',        desc: 'Command R — ótimo para PT',       gratis: '1000/mês grátis',   cor: G.gold,    link: 'https://dashboard.cohere.com/api-keys', ph: 'co_...',   how: 'dashboard.cohere.com → API Keys → New Trial Key' },
  { id: 'mistral', nome: 'Mistral AI',    desc: 'Mistral 7B — rápido e preciso',   gratis: 'Plano gratuito',    cor: '#ec4899', link: 'https://console.mistral.ai/api-keys',   ph: 'mis_...',  how: 'console.mistral.ai → API Keys → Create new key' },
]
const CATS = [
  { slug: 'noticias',          name: 'Notícias',     color: G.muted   },
  { slug: 'eventos',           name: 'Eventos',      color: '#10b981' },
  { slug: 'atualizacoes',      name: 'Atualizações', color: G.blue    },
  { slug: 'campanhas',         name: 'Campanhas',    color: G.gold    },
  { slug: 'guias',             name: 'Guias',        color: '#8b5cf6' },
  { slug: 'vazamentos-rumores',name: 'Vazamentos',   color: G.red     },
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

const S: any = {
  inp:    { width:'100%', background:G.surface2, border:`1px solid ${G.border2}`, borderRadius:12, padding:'11px 14px', color:G.text, fontSize:14, fontFamily:'inherit', outline:'none', boxSizing:'border-box' as const, marginBottom:10 },
  lbl:    { fontSize:13, color:G.muted, fontWeight:600, marginBottom:6, display:'block' },
  card:   { background:G.surface, border:`1px solid ${G.border}`, borderRadius:16, overflow:'hidden', marginBottom:12 },
  head:   { padding:'11px 16px', borderBottom:`1px solid ${G.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' },
  body:   { padding:'16px' },
  btnGrn: { background:G.gold, color:'#fff', border:'none', borderRadius:999, height:44, padding:'0 22px', fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:'inherit' },
  btnGld: { background:'transparent', color:G.text, border:`1px solid ${G.border2}`, borderRadius:999, height:44, padding:'0 22px', fontSize:14, fontWeight:600, cursor:'pointer', fontFamily:'inherit' },
  secTit: { fontFamily:DISP, fontSize:22, letterSpacing:'1px', color:G.text },
}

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
    if (apiIA === 'groq') {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method:'POST', headers: { 'Authorization':`Bearer ${keyIA}`, 'Content-Type':'application/json' },
        body: JSON.stringify({ model:'llama-3.3-70b-versatile', max_tokens:2000, temperature:0.5, messages:[{ role:'user', content:prompt }] })
      })
      if (!res.ok) throw new Error(`Groq erro ${res.status}: ${res.statusText}`)
      return (await res.json()).choices?.[0]?.message?.content || ''
    }
    if (apiIA === 'gemini') {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${keyIA}`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ contents:[{ parts:[{ text:prompt }] }] })
      })
      if (!res.ok) throw new Error(`Gemini erro ${res.status}: ${res.statusText}`)
      return (await res.json()).candidates?.[0]?.content?.parts?.[0]?.text || ''
    }
    if (apiIA === 'cohere') {
      const res = await fetch('https://api.cohere.com/v1/generate', {
        method:'POST', headers:{'Authorization':`Bearer ${keyIA}`,'Content-Type':'application/json'},
        body: JSON.stringify({ model:'command-r', prompt, max_tokens:2000, temperature:0.5 })
      })
      if (!res.ok) throw new Error(`Cohere erro ${res.status}: ${res.statusText}`)
      return (await res.json()).generations?.[0]?.text || ''
    }
    if (apiIA === 'mistral') {
      const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
        method:'POST', headers:{'Authorization':`Bearer ${keyIA}`,'Content-Type':'application/json'},
        body: JSON.stringify({ model:'mistral-small-latest', max_tokens:2000, messages:[{ role:'user', content:prompt }] })
      })
      if (!res.ok) throw new Error(`Mistral erro ${res.status}: ${res.statusText}`)
      return (await res.json()).choices?.[0]?.message?.content || ''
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
    setTimeout(() => { setMTitulo(''); setMResumo(''); setMConteudo(''); setMImagem(''); setMFonte(''); setMPublicado(false) }, 3000)
  }

  // ── Componente de imagem: upload + URL ──
  const ImagePicker = ({ val, set, label = 'Imagem de capa' }: { val:string, set:(v:string)=>void, label?:string }) => {
    const [tab, setTabImg] = useState<'url'|'upload'>('url')
    const [uploading, setUploading] = useState(false)

    async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
      const file = e.target.files?.[0]
      if (!file) return
      setUploading(true)
      try {
        const fd = new FormData(); fd.append('file', file)
        const d = await adminApi<{ url: string }>('/api/admin/upload', { method: 'POST', body: fd })
        set(d.url)
      } catch (e) {
        showToast('❌ ' + (e as Error).message)
      }
      setUploading(false)
    }

    return (
      <div style={{ marginBottom:12 }}>
        <label style={S.lbl}>{label}</label>
        <div style={{ display:'flex', gap:6, marginBottom:8 }}>
          {(['url','upload'] as const).map(t => (
            <button key={t} onClick={() => setTabImg(t)}
              style={{ padding:'5px 12px', borderRadius:6, border:'none', cursor:'pointer', fontFamily:'inherit', fontSize:10, fontWeight:700, letterSpacing:'0.8px', textTransform:'uppercase' as const,
                background: tab===t ? 'rgba(255,255,255,0.06)' : G.surface2,
                color: tab===t ? G.gold : G.muted,
                outline: tab===t ? `1px solid rgba(255,255,255,0.06)` : `1px solid ${G.border}` }}>
              {t === 'url' ? '🔗 Link' : '📁 Upload'}
            </button>
          ))}
          {val && <button onClick={() => set('')} style={{ padding:'5px 10px', borderRadius:6, border:'none', cursor:'pointer', background:'rgba(248,113,113,0.08)', color:G.red, fontSize:10, fontWeight:700, textTransform:'uppercase' as const }}>✕ Remover</button>}
        </div>
        {tab === 'url' ? (
          <input className="input-anim" style={S.inp} placeholder="https://..." value={val} onChange={e => set(e.target.value)} />
        ) : (
          <div style={{ border:`2px dashed ${G.border2}`, borderRadius:8, padding:'16px', textAlign:'center', cursor:'pointer', background:G.surface2, position:'relative' as const }}>
            <input type="file" accept="image/*" onChange={handleUpload}
              style={{ position:'absolute', inset:0, opacity:0, cursor:'pointer', width:'100%', height:'100%' }} />
            <div style={{ fontSize:24, marginBottom:4 }}>🖼️</div>
            <div style={{ fontSize:12, color:G.muted, fontWeight:600 }}>
              {uploading ? 'Enviando...' : 'Clique ou arraste uma imagem'}
            </div>
            <div style={{ fontSize:10, color:G.dim, marginTop:3 }}>JPG, PNG, WebP — máx 5MB</div>
          </div>
        )}
        {val && val.length > 10 && (
          <div style={{ borderRadius:8, overflow:'hidden', border:`1px solid ${G.border}`, marginTop:8 }}>
            <img src={val} alt="preview" style={{ width:'100%', height:'auto', display:'block', maxHeight:180, objectFit:'cover', background:G.surface2 }} />
          </div>
        )}
      </div>
    )
  }

  const CatBtns = ({ val, set }: { val:string, set:(v:string)=>void }) => (
    <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:12 }}>
      {CATS.map(c => (
        <button key={c.slug} onClick={() => set(c.slug)}
          style={{ padding:'5px 10px', borderRadius:6, border:'none', cursor:'pointer', fontFamily:'inherit', fontSize:10, fontWeight:700, letterSpacing:'0.8px', textTransform:'uppercase',
            background: val===c.slug ? c.color+'22' : G.surface2,
            color: val===c.slug ? c.color : G.muted,
            outline: val===c.slug ? `1px solid ${c.color}55` : `1px solid ${G.border}` }}>
          {c.name}
        </button>
      ))}
    </div>
  )

  const StatusBtns = ({ val, set }: { val:'published'|'draft', set:(v:'published'|'draft')=>void }) => (
    <div style={{ display:'flex', gap:8, marginBottom:12 }}>
      {(['published','draft'] as const).map(s => (
        <button key={s} onClick={() => set(s)}
          style={{ flex:1, padding:'10px', borderRadius:8, border:'none', cursor:'pointer', fontFamily:DISP, fontWeight:700, fontSize:12, letterSpacing:'1px', textTransform:'uppercase',
            background: val===s ? (s==='published'?G.gold:G.text) : G.surface2,
            color: val===s ? (s==='published'?'#fff':'#121212') : G.muted }}>
          {s==='published' ? '✅ Publicar' : '◻ Rascunho'}
        </button>
      ))}
    </div>
  )

  const Msg = ({ msg, type }: { msg:string, type:'ok'|'err'|'info' }) => msg ? (
    <div style={{ fontSize:12, color: type==='err'?G.red:type==='ok'?G.green:G.blue, marginBottom:10, lineHeight:1.5 }}>{msg}</div>
  ) : null

  const Spinner = () => (
    <span style={{ width:14, height:14, border:'2px solid rgba(0,0,0,.3)', borderTopColor:'rgba(0,0,0,.8)', borderRadius:'50%', display:'inline-block', animation:'spin .7s linear infinite', marginRight:8 }} />
  )

  return (
    <div style={{ color:G.text, paddingBottom:40 }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>


      <div className="ph">
        <div><h1>Radar IA</h1><p>Ruud Gullit Jr. escreve a notícia a partir de um vídeo, de uma pesquisa ou do seu texto.</p></div>
        <div className="acts">
          <button className={configOpen ? 'btn p' : 'btn'} onClick={() => setConfigOpen(!configOpen)}>Chaves de API {keyIA ? '✓' : '(configurar)'}</button>
        </div>
      </div>

      <div style={{ maxWidth:760 }}>

        {/* CONFIG */}
        {configOpen && (
          <div style={S.card}>
            <div style={S.head}>
              <span style={S.secTit}>⚙️ APIs — Chaves salvas automaticamente</span>
              <button onClick={() => setConfigOpen(false)} style={{ background:'none',border:'none',color:G.muted,cursor:'pointer',fontSize:18 }}>✕</button>
            </div>
            <div style={S.body}>
              <div style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:8, padding:'10px 12px', marginBottom:14, fontSize:12, color:G.gold }}>
                ℹ️ Todas as IAs se comportam como <strong>Ruud Gullit Jr.</strong> — o mesmo jornalista em qualquer API escolhida.
              </div>

              <label style={S.lbl}>API de Transcrição (opcional — sem ela usa pesquisa)</label>
              <div style={{ display:'flex', flexDirection:'column', gap:5, marginBottom:10 }}>
                {APIS_TRANS.map(api => (
                  <button key={api.id} onClick={() => setApiTrans(api.id)}
                    style={{ padding:'9px 12px', borderRadius:8, border:'none', cursor:'pointer', fontFamily:'inherit', textAlign:'left', background:apiTrans===api.id?api.cor+'14':G.surface2, outline:apiTrans===api.id?`1px solid ${api.cor}44`:`1px solid ${G.border}` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <span style={{ fontFamily:DISP, fontWeight:700, fontSize:13, color:apiTrans===api.id?api.cor:G.text }}>{api.nome}</span>
                      <div style={{ display:'flex', gap:6 }}>
                        <span style={{ fontSize:9, color:G.green, fontWeight:700, background:'rgba(63,179,127,0.12)', padding:'2px 7px', borderRadius:10 }}>{api.gratis}</span>
                        <a href={api.link} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{ fontSize:9, color:G.blue, fontWeight:700, background:'rgba(255,255,255,0.06)', padding:'2px 7px', borderRadius:10, textDecoration:'none' }}>Pegar key →</a>
                      </div>
                    </div>
                    <div style={{ fontSize:11, color:G.dim, marginTop:2 }}>{api.desc}</div>
                    {apiTrans===api.id && <div style={{ fontSize:10, color:G.muted, marginTop:5, padding:'4px 8px', background:'rgba(0,0,0,0.2)', borderRadius:5 }}>📋 {api.how}</div>}
                  </button>
                ))}
              </div>
              <input style={{ ...S.inp, fontFamily:'monospace' }} type="text" placeholder={APIS_TRANS.find(a=>a.id===apiTrans)?.ph+' (deixe vazio para usar só pesquisa)'} value={keyTrans} onChange={e=>setKeyTrans(e.target.value)} />

              <div style={{ height:1, background:G.border, margin:'12px 0' }} />

              <label style={S.lbl}>API de IA — Ruud Gullit Jr. vai usar esta ↓</label>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6, marginBottom:10 }}>
                {APIS_IA.map(api => (
                  <button key={api.id} onClick={() => setApiIA(api.id)}
                    style={{ padding:'9px 12px', borderRadius:8, border:'none', cursor:'pointer', fontFamily:'inherit', textAlign:'left', background:apiIA===api.id?api.cor+'14':G.surface2, outline:apiIA===api.id?`1px solid ${api.cor}44`:`1px solid ${G.border}` }}>
                    <div style={{ fontFamily:DISP, fontWeight:700, fontSize:13, color:apiIA===api.id?api.cor:G.text }}>{api.nome}</div>
                    <div style={{ fontSize:10, color:G.dim, marginTop:1 }}>{api.desc}</div>
                    <div style={{ display:'flex', justifyContent:'space-between', marginTop:5 }}>
                      <span style={{ fontSize:9, color:G.green, fontWeight:700 }}>{api.gratis}</span>
                      <a href={api.link} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{ fontSize:9, color:G.blue, fontWeight:700, textDecoration:'none' }}>key →</a>
                    </div>
                    {apiIA===api.id && <div style={{ fontSize:10, color:G.muted, marginTop:5, padding:'4px 6px', background:'rgba(0,0,0,0.2)', borderRadius:5 }}>📋 {api.how}</div>}
                  </button>
                ))}
              </div>
              <input style={{ ...S.inp, fontFamily:'monospace' }} type="text" placeholder={APIS_IA.find(a=>a.id===apiIA)?.ph} value={keyIA} onChange={e=>setKeyIA(e.target.value)} />

              <div style={{ height:1, background:G.border, margin:'12px 0' }} />
              <label style={S.lbl}>Chave Tavily (opcional, busca imagem de capa na pesquisa)</label>
              <input style={{ ...S.inp, fontFamily:'monospace' }} type="text" placeholder="tvly-..." value={keyTavily} onChange={e=>setKeyTavily(e.target.value)} />

              {keyTrans && keyIA && (
                <div style={{ background:'rgba(63,179,127,0.12)', border:'1px solid rgba(63,179,127,0.12)', borderRadius:8, padding:'8px 12px', marginBottom:10, fontSize:12, color:G.green }}>
                  ✅ Chaves carregadas, prontas para usar
                </div>
              )}
              <button onClick={salvarChaves} disabled={savingKeys} style={{ ...S.btnGrn, width:'100%', opacity:savingKeys?0.6:1 }}>
                {savingKeys ? '💾 Salvando...' : '💾 Salvar chaves (ficam gravadas)'}
              </button>
            </div>
          </div>
        )}

        {/* SELETOR DE MODO */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:'1rem' }}>
          {([
            { id:'youtube' as Mode,  icon:'▶',  label:'YouTube → Post',   desc:'Transcreve ou pesquisa + Ruud escreve' },
            { id:'pesquisa' as Mode, icon:'🔍', label:'Tema + Pesquisa',  desc:'Varre Reddit, Konami, Steam e Google News' },
            { id:'manual' as Mode,   icon:'✏️', label:'Manual',           desc:'Você escreve tudo' },
          ]).map(m => (
            <button key={m.id} onClick={() => setMode(m.id)}
              style={{ padding:'14px 10px', borderRadius:12, border:'none', cursor:'pointer', fontFamily:'inherit', textAlign:'center', background:mode===m.id?'rgba(255,255,255,0.06)':G.surface, outline:mode===m.id?`1px solid rgba(255,255,255,0.06)`:`1px solid ${G.border}` }}>
              <div style={{ fontSize:20, marginBottom:4 }}>{m.icon}</div>
              <div style={{ fontFamily:DISP, fontWeight:900, fontSize:12, color:mode===m.id?G.gold:G.text, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:2 }}>{m.label}</div>
              <div style={{ fontSize:10, color:G.dim, lineHeight:1.4 }}>{m.desc}</div>
            </button>
          ))}
        </div>

        {/* YOUTUBE */}
        {mode === 'youtube' && (
          <div style={S.card}>
            <div style={S.head}><span style={S.secTit}>▶ YouTube → Ruud Gullit Jr.</span></div>
            <div style={S.body}>
              <div style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:8, padding:'9px 12px', marginBottom:12, fontSize:12, color:G.blue, lineHeight:1.5 }}>
                Se a transcrição falhar ou não tiver chave configurada, o agente de pesquisa busca informações sobre o tema do vídeo e o Ruud escreve com base nisso — sem inventar.
              </div>
              <label style={S.lbl}>Link do YouTube</label>
              <input className="input-anim" style={S.inp} placeholder="https://www.youtube.com/watch?v=..." value={ytUrl} onChange={e=>setYtUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&gerarDoYoutube()} />
              <label style={S.lbl}>Categoria</label>
              <CatBtns val={ytCat} set={setYtCat} />
              <StatusBtns val={ytStatus} set={setYtStatus} />
              <button onClick={gerarDoYoutube} disabled={ytLoading || !keysLoaded} style={{ ...S.btnGrn, width:'100%', opacity:ytLoading?0.6:1, marginBottom:10, display:'flex', alignItems:'center', justifyContent:'center' }}>
                {!keysLoaded ? 'Carregando chaves...' : ytLoading ? <><Spinner/>Gerando...</> : '▶ Gerar com Ruud Gullit Jr.'}
              </button>
              <Msg msg={ytMsg} type={ytMsgType} />

              {ytPublicado && <div style={{ textAlign:'center', padding:'1.5rem', color:G.green, fontFamily:DISP, fontWeight:900, fontSize:20, textTransform:'uppercase' }}>🎉 Publicado!</div>}
            </div>
          </div>
        )}

        {/* YouTube — editor de resultado */}
        {mode === 'youtube' && ytConteudo && !ytPublicado && (
          <div style={{ ...S.card, border:`1px solid rgba(255,255,255,0.06)` }}>
            <div style={{ ...S.head, background:'rgba(255,255,255,0.06)' }}>
              <span style={{ ...S.secTit, color:G.gold }}>✏️ Revise antes de publicar</span>
              <span style={{ fontSize:10, color:G.dim }}>edite o que quiser</span>
            </div>
            <div style={S.body}>
              <label style={S.lbl}>Título</label>
              <input className="input-anim" style={S.inp} value={ytTitulo} onChange={e=>setYtTitulo(e.target.value)} />
              <label style={S.lbl}>Resumo</label>
              <textarea style={{ ...S.inp, minHeight:60, resize:'vertical' as const }} value={ytResumo} onChange={e=>setYtResumo(e.target.value)} />
              <label style={S.lbl}>Categoria</label>
              <CatBtns val={ytCat} set={setYtCat} />
              <label style={S.lbl}>Conteúdo</label>
              <textarea style={{ ...S.inp, minHeight:280, resize:'vertical' as const, fontFamily:'monospace', fontSize:13, lineHeight:1.7 }} value={ytConteudo} onChange={e=>setYtConteudo(e.target.value)} />
              <ImagePicker val={ytImagem} set={setYtImagem} label="Imagem de capa (padrão: thumbnail do YouTube)" />
              <StatusBtns val={ytStatus} set={setYtStatus} />
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={()=>{setYtConteudo('');setYtTitulo('');setYtResumo('');setYtImagem('')}}
                  style={{ ...S.btnOut, flex:1 }}>✕ Descartar</button>
                <button onClick={publicarYt} disabled={ytPublicando}
                  style={{ ...S.btnGrn, flex:2, opacity:ytPublicando?0.6:1 }}>
                  {ytPublicando ? 'Publicando...' : '✅ Publicar no site'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PESQUISA */}
        {mode === 'pesquisa' && (
          <div style={S.card}>
            <div style={S.head}><span style={S.secTit}>🔍 Pesquisa + Ruud Gullit Jr.</span></div>
            <div style={S.body}>
              <label style={S.lbl}>Tema / Assunto</label>
              <textarea style={{ ...S.inp, minHeight:80, resize:'vertical' }} placeholder={'Ex: melhores atacantes update 4.4\nEx: novidades patch eFootball\nEx: épicos mais usados no ranked'} value={pQuery} onChange={e=>setPQuery(e.target.value)} />
              <div style={{ background:'rgba(255,255,255,0.06)', border:`1px solid rgba(255,255,255,0.06)`, borderRadius:8, padding:'9px 12px', marginBottom:12, fontSize:12, color:G.blue, lineHeight:1.5 }}>
                🔍 Varre <strong>Reddit</strong> (r/eFootball, r/pesmobile, r/PES), <strong>Konami oficial</strong>, <strong>Steam News</strong>, <strong>Google News</strong> e <strong>YouTube</strong> — Ruud escreve baseado no que a comunidade está falando de verdade.
              </div>
              <label style={S.lbl}>Categoria</label>
              <CatBtns val={pCat} set={setPCat} />
              <StatusBtns val={pStatus} set={setPStatus} />
              <button onClick={pesquisarEGerar} disabled={pLoading} style={{ ...S.btnGrn, width:'100%', opacity:pLoading?0.6:1, marginBottom:10, display:'flex', alignItems:'center', justifyContent:'center' }}>
                {pLoading ? <><Spinner/>Pesquisando e gerando...</> : '🔍 Pesquisar + Ruud Gullit Jr. escreve'}
              </button>
              <Msg msg={pMsg} type={pMsgType} />

              {pPublicado && <div style={{ textAlign:'center', padding:'1.5rem', color:G.green, fontFamily:DISP, fontWeight:900, fontSize:20, textTransform:'uppercase' }}>🎉 Publicado!</div>}
            </div>
          </div>
        )}

        {/* Pesquisa — editor de resultado */}
        {mode === 'pesquisa' && pConteudo && !pPublicado && (
          <div style={{ ...S.card, border:`1px solid rgba(255,255,255,0.06)` }}>
            <div style={{ ...S.head, background:'rgba(255,255,255,0.06)' }}>
              <span style={{ ...S.secTit, color:G.gold }}>✏️ Revise antes de publicar</span>
              <span style={{ fontSize:10, color:G.dim }}>edite o que quiser</span>
            </div>
            <div style={S.body}>
              <label style={S.lbl}>Título</label>
              <input className="input-anim" style={S.inp} value={pTitulo} onChange={e=>setPTitulo(e.target.value)} />
              <label style={S.lbl}>Resumo</label>
              <textarea style={{ ...S.inp, minHeight:60, resize:'vertical' as const }} value={pResumo} onChange={e=>setPResumo(e.target.value)} />
              <label style={S.lbl}>Categoria</label>
              <CatBtns val={pCat} set={setPCat} />
              <label style={S.lbl}>Conteúdo</label>
              <textarea style={{ ...S.inp, minHeight:280, resize:'vertical' as const, fontFamily:'monospace', fontSize:13, lineHeight:1.7 }} value={pConteudo} onChange={e=>setPConteudo(e.target.value)} />
              <ImagePicker val={pImagem} set={setPImagem} />
              <StatusBtns val={pStatus} set={setPStatus} />
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={()=>{setPConteudo('');setPTitulo('');setPResumo('');setPImagem('')}}
                  style={{ ...S.btnOut, flex:1 }}>✕ Descartar</button>
                <button onClick={publicarPesquisa}
                  style={{ ...S.btnGrn, flex:2 }}>✅ Publicar no site</button>
              </div>
            </div>
          </div>
        )}

        {/* MANUAL */}
        {mode === 'manual' && (
          <div style={S.card}>
            <div style={S.head}><span style={S.secTit}>✏️ Post Manual</span></div>
            <div style={S.body}>
              <label style={S.lbl}>Título *</label>
              <input className="input-anim" style={S.inp} placeholder="Título da notícia..." value={mTitulo} onChange={e=>setMTitulo(e.target.value)} />
              <label style={S.lbl}>Categoria</label>
              <CatBtns val={mCat} set={setMCat} />
              <label style={S.lbl}>Resumo</label>
              <textarea style={{ ...S.inp, minHeight:60, resize:'vertical' }} placeholder="Resumo curto..." value={mResumo} onChange={e=>setMResumo(e.target.value)} />
              <label style={S.lbl}>Conteúdo</label>
              <textarea style={{ ...S.inp, minHeight:200, resize:'vertical', fontFamily:'monospace', fontSize:13, lineHeight:1.6 }} placeholder={'Texto completo...\n\nUse ## para título de seção'} value={mConteudo} onChange={e=>setMConteudo(e.target.value)} />
              <ImagePicker val={mImagem} set={setMImagem} />
              <div><label style={S.lbl}>Fonte / Link original</label><input className="input-anim" style={S.inp} placeholder="https://..." value={mFonte} onChange={e=>setMFonte(e.target.value)} /></div>
              <StatusBtns val={mStatus} set={setMStatus} />
              <button onClick={revisarComRuud} disabled={mRevisando || mLoading} style={{ ...S.btnGrn, width:'100%', marginBottom:10, opacity:(mRevisando||mLoading)?0.6:1 }}>
                {mRevisando ? '🤖 Revisando...' : '🤖 Corrigir e melhorar com Ruud Gullit Jr.'}
              </button>
              {mPublicado
                ? <div style={{ textAlign:'center', padding:'1rem', color:G.green, fontFamily:DISP, fontWeight:900, fontSize:16, textTransform:'uppercase' }}>🎉 Publicado!</div>
                : <button onClick={publicarManual} disabled={mLoading} style={{ ...S.btnGld, width:'100%', opacity:mLoading?0.6:1 }}>
                    {mLoading ? 'Publicando...' : '✅ Publicar no site'}
                  </button>
              }
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
