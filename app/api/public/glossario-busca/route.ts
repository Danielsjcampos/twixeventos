import { buscarNoConteudoDosTermos } from '@/lib/db/queries/glossario'

export const runtime = 'nodejs'

/** Ids dos verbetes cujo texto contém a busca (o texto completo não vai mais na página). */
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get('q') ?? '').slice(0, 100)
  if (q.trim().length === 0) return Response.json([])
  return Response.json(await buscarNoConteudoDosTermos(q), {
    headers: { 'Cache-Control': 'public, max-age=600' },
  })
}
