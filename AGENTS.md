# Padrões do projeto

- Use TypeScript estrito, ESM com extensões `.js` nos imports locais e npm com o lockfile versionado.
- Mantenha leitura do CSV, persistência, cálculo e HTTP em módulos de código distintos.
- Use instruções SQL parametrizadas e mantenha o SQLite em memória.
- Escreva somente testes de integração, com HTTP real e SQLite em memória. Execute `npm test` e `npm run build` antes de concluir alterações.
- Atualize o README quando mudar comandos, parâmetros ou o contrato HTTP.
