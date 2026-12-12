import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: ({ browser }) => ({
    name: 'SIGAA Modernizado',
    description: 'Modernização progressiva do SIGAA (Fase 0: modo Recon).',
    // Permissão de storage local e consulta somente-leitura ao cardápio público do RU UFC.
    permissions: ['storage'],
    host_permissions: ['https://ufc2012.ufc.br/*'],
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
