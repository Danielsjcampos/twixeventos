import React from 'react';
import { unstable_cache } from 'next/cache';
import { getAllConfigs } from '@/lib/db/queries/configuracoes';
import { enderecoImagem } from '@/lib/imagem-config';
import { HeaderClient } from './HeaderClient';

// Cache server-side das configs (roda em toda página) — revalida a cada 5 min.
const getConfigsCache = unstable_cache(
  async () => {
    const { logo_url = '', banner_ativo, banner_texto } = await getAllConfigs();
    return { logo_url: enderecoImagem('logo_url', logo_url), banner_ativo, banner_texto };
  },
  ['public-header-configs'],
  { revalidate: 300 },
);

export async function Header() {
  let configs: { logo_url?: string; banner_ativo?: string; banner_texto?: string } = {};

  try {
    configs = await getConfigsCache();
  } catch (error) {
    console.error('Error fetching configs for header:', error);
  }

  return (
    <HeaderClient 
      logoUrl={configs['logo_url']} 
      bannerAtivo={configs['banner_ativo']} 
      bannerTexto={configs['banner_texto']} 
    />
  );
}
