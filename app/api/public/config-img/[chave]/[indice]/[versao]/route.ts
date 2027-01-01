import { getConfig } from '@/lib/db/queries/configuracoes'
import { CHAVES_IMAGEM, valorDaImagem, type ChaveImagem } from '@/lib/imagem-config'

export const runtime = 'nodejs'

// Só as chaves de imagem: a tabela de configurações também guarda credenciais.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ chave: string; indice: string; versao: string }> },
) {
  const { chave, indice } = await params
  if (!CHAVES_IMAGEM.includes(chave as ChaveImagem)) return new Response('Not found', { status: 404 })

  const valor = valorDaImagem(chave as ChaveImagem, await getConfig(chave), Number(indice) || 0)
  const m = valor?.match(/^data:(image\/(?:webp|png|jpeg|gif|avif));base64,(.+)$/)
  if (!m) return new Response('Not found', { status: 404 })

  return new Response(Buffer.from(m[2], 'base64'), {
    headers: {
      'Content-Type': m[1],
      // O caminho leva o hash da imagem: trocou a imagem, trocou o endereço.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
