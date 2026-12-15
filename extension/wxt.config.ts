import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: ({ browser }) => ({
    name: 'SIGAA Modernizado',
    description: 'Modernização visual e ferramentas de produtividade para o SIGAA (UFC) — ReSIGAA.',
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
    // Permissão de storage local e consulta somente-leitura (sem sessão) ao RU e notícias públicas UFC.
    permissions: ['storage'],
    host_permissions: ['https://ufc2012.ufc.br/*', 'https://si3.ufc.br/admin/public/*'],
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'sigaa-modernizado@local',
          // Declaração oficial do Firefox: a extensão não coleta nem transmite dados.
          data_collection_permissions: { required: ['none'] },
        },
      },
    }),
  }),
});
