import { createHash } from 'node:crypto'

/**
 * Imagens das configurações (logo, compartilhamento, slides) ficam em base64 no
 * banco. Nas páginas elas saem como endereço, servido por
 * /api/public/config-img: o base64 no HTML ia repetido até 6 vezes por página.
 * A versão (hash) no caminho permite cache longo e muda quando a imagem muda.
 */
export const CHAVES_IMAGEM = ['logo_url', 'og_image_url', 'hero_slides'] as const
export type ChaveImagem = (typeof CHAVES_IMAGEM)[number]

export function enderecoImagem(chave: ChaveImagem, valor: string, indice = 0): string {
  if (!valor.startsWith('data:image/')) return valor
  const versao = createHash('sha256').update(valor).digest('hex').slice(0, 12)
  return `/api/public/config-img/${chave}/${indice}/${versao}`
}

/** Troca só os fundos em base64 do JSON dos slides; o resto fica igual. */
export function slidesSemBase64(json: string | null): string | null {
  if (!json?.includes('data:image/')) return json
  try {
    const slides = JSON.parse(json) as { fundoUrl?: string }[]
    return JSON.stringify(
      slides.map((s, i) => (s.fundoUrl ? { ...s, fundoUrl: enderecoImagem('hero_slides', s.fundoUrl, i) } : s)),
    )
  } catch {
    return json
  }
}

/** Valor guardado (data URL) da imagem pedida, ou null. */
export function valorDaImagem(chave: ChaveImagem, valor: string | null, indice: number): string | null {
  if (!valor || chave !== 'hero_slides') return valor
  try {
    return (JSON.parse(valor) as { fundoUrl?: string }[])[indice]?.fundoUrl ?? null
  } catch {
    return null
  }
}
