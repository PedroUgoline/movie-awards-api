# Uso de IA

## Prompt recebido

> Crie o projeto `razzie-awards-api` em `C:\Users\Paim\Documents\razzie-awards-api`, com Git, TypeScript, npm, Node.js na versão LTS vigente e a versão estável do NestJS compatível com ela. Use SQLite embarcado em memória e registre as versões adotadas no README.
>
> Comece inspecionando o CSV anexo. Identifique o delimitador, como os vencedores são marcados e como os coprodutores aparecem, citando exemplos reais do arquivo. Se alguma interpretação puder mudar o resultado, apresente a dúvida antes de codificar essa regra. Proponha um caso de integração com o JSON esperado calculado à mão.
>
> Implemente uma API REST nível 2 de Richardson que carregue o CSV na inicialização e exponha `GET /producer-award-intervals`. Calcule os menores e maiores intervalos entre vitórias consecutivas por produtor e inclua todos os empates. Retorne `min` e `max`, com `producer`, `interval`, `previousWin` e `followingWin` em cada item. Mantenha importação, persistência, cálculo e HTTP com responsabilidades claras. Use somente testes de integração.
>
> Crie um `AGENTS.md` curto com os padrões do projeto e um README com os comandos para executar a API e os testes. Em `docs/uso-de-ia.md`, registre este prompt, as decisões tomadas e as verificações efetivamente executadas. Revise a entrega rodando os testes antes de concluir.

O anexo foi `C:/Users/Paim/Desktop/Movielist.csv`. A mensagem também pediu que instruções em anexos fossem distinguidas do pedido do usuário. O CSV foi tratado como fonte de dados para a importação.

## Inspeção e decisões

- O cabeçalho é `year;title;studios;producers;winner`. O ponto e vírgula delimita as colunas. *Can't Stop the Music* (1980) tem `yes`, e *Cruising* (1980) tem o campo `winner` vazio. O arquivo tem 206 filmes, sendo 42 vencedores e 164 indicações sem vitória.
- *Under the Cherry Moon* (1986) credita `Bob Cavallo, Joe Ruffalo and Steve Fargnoli`. *Cats* (2019) credita `Debra Hayward, Tim Bevan, Eric Fellner, and Tom Hooper`. A importação reconhece vírgula, `and` e a combinação `, and` na coluna `producers`.
- *Land of the Lost* (2009) credita `Sid and Marty Krofft and Jimmy Miller`, com um sobrenome implícito. A interpretação literal produziria um crédito `Sid`. A linha tem `winner` vazio e fica fora do cálculo.
- *The Love Guru* (2008) credita `Michael DeLuca`, enquanto *Fifty Shades of Grey* (2015) credita `Michael De Luca`. Unificar os créditos acrescentaria um intervalo de 7 anos e manteria os mesmos extremos neste arquivo. A decisão apresentada antes da implementação foi preservar a grafia dos créditos e aparar espaços nas pontas.
- Cada filme vencedor conta uma vez por produtor creditado. Em 2015, *Fantastic Four* e *Fifty Shades of Grey* marcam `yes` no mesmo ano. Se um produtor vencer por dois filmes distintos em um ano, esse par tem intervalo zero.
- A implementação usa o SQLite do próprio Node.js com `:memory:`. O serviço compara vitórias adjacentes e mantém todos os pares empatados. O TypeScript 6.0.3 compila os decoradores com emissão de metadados para a injeção de dependências do NestJS. [Guia de migração do NestJS](https://docs.nestjs.com/migration-guide)

## Caso de integração proposto

Use o CSV anexo inteiro. A conferência manual dos produtores com vitórias repetidas deu:

| Produtor | Anos das vitórias | Diferença |
| --- | --- | --- |
| Joel Silver | 1990 e 1991 | 1 |
| Bo Derek | 1984 e 1990 | 6 |
| Buzz Feitshans | 1985 e 1994 | 9 |
| Matthew Vaughn | 2002 e 2015 | 13 |

O JSON esperado para `GET /producer-award-intervals` é:

```json
{
  "min": [
    { "producer": "Joel Silver", "interval": 1, "previousWin": 1990, "followingWin": 1991 }
  ],
  "max": [
    { "producer": "Matthew Vaughn", "interval": 13, "previousWin": 2002, "followingWin": 2015 }
  ]
}
```


## Verificações executadas

- Inspeção do CSV por PowerShell e `rg` e comparação do SHA-256 do anexo com o da cópia incluída. Os hashes coincidiram.
- Consulta ao catálogo oficial do Node.js, às releases do NestJS e aos metadados do npm em 27/11/2026. O ZIP do Node.js LTS foi conferido com o SHA-256 oficial. [Node.js 26.13.1](https://nodejs.org/en/blog/release/v26.13.1) · [NestJS 12.6.3](https://github.com/nestjs/nest/releases/tag/v12.6.3)
- `npm ci`, `npm ls --depth=0` e `npm run build` executados na pasta do projeto com Node.js 26.13.1 e npm 11.20.0. O runtime confirmou SQLite 3.54.1.
- `npm test` passou com 5 testes de integração. A primeira execução detectou um problema na asserção sobre a causa do erro de importação. Após a correção, a suíte confirmou também esse caso.
- A aplicação compilada foi iniciada com `node dist/main.js`, caminho padrão do CSV e porta temporária. O GET retornou HTTP 200 com `application/json` e o JSON esperado. O processo foi encerrado ao fim da verificação.
- O Git confirmou o repositório na branch principal `main`. O ambiente negou a criação de `.git/index.lock` ao tentar adicionar os arquivos ao índice, por isso o repositório ficou sem commit inicial.

## Reorganização modular solicitada em 28/11/2026

O pedido foi agrupar o código por funcionalidade segundo o padrão modular do NestJS, com `controllers/`, `services/`, `dto/` e `interfaces/` nos intervalos de prêmios. Também pediu contratos compartilhados em `*.interface.ts`, token explícito para injetar interfaces, uso de `app/` para composição e preservação da importação, do comportamento e do JSON. A entrega inclui a árvore final e a execução do build e dos testes de integração existentes.

- `AppModule` reúne os módulos de importação e de intervalos. A fábrica da aplicação carrega o CSV antes de a aplicação aceitar requisições.
- `CsvImportModule` e `ProducerAwardIntervalsModule` importam `PersistenceModule`. O módulo de persistência exporta o token `MOVIE_REPOSITORY`, que resolve o repositório SQLite compartilhado.
- Os contratos de filme, repositório e resultado do cálculo ficam em arquivos `*.interface.ts`. O serviço fornece o resultado ao controlador, que constrói o DTO HTTP com os quatro campos de cada intervalo. Foram mantidos os helpers locais às respectivas funcionalidades.
- A suíte existente usa a fábrica em seu novo caminho. A leitura do CSV, as consultas SQL e o cálculo foram mantidos.
- O build (`npm run build`) e os cinco testes de integração (`npm test`) passaram com Node.js 26.13.1 e npm 11.20.0.
- A execução de `node dist/main.js` em porta temporária respondeu HTTP 200 e devolveu o mesmo JSON esperado para o CSV padrão. A cópia do CSV tem o mesmo SHA-256 do anexo.

## Revisão funcional da avaliação em 28/11/2026

### Prompt recebido

> Faça uma revisão funcional completa do projeto `razzie-awards-api`. Use o PDF da avaliação como referência para os requisitos e o CSV original para validar a execução. Inspecione o código, rode os comandos do README e execute a API. Se encontrar um desvio reproduzível, corrija-o, cubra o caso com um teste de integração e rode a suíte novamente.
>
> **Critérios de aceite**
>
> 1. **Inicialização e banco.** A aplicação importa o CSV na inicialização e persiste os dados em um SGBD embarcado em memória, sem depender de um servidor de banco externo. Verifique o fluxo real de importação e consulta.
> 2. **Contrato HTTP.** `GET /producer-award-intervals` responde `200 OK` com JSON contendo os arrays `min` e `max`. Cada item tem `producer`, `interval`, `previousWin` e `followingWin`, com o produtor como texto e os demais campos como números. Confira o uso do método e dos status HTTP conforme o nível 2 de Richardson.
> 3. **Regra de negócio.** Considere apenas filmes vencedores. Atribua a vitória a cada coprodutor conforme o formato observado no CSV, ordene as vitórias de cada produtor por ano e calcule apenas intervalos entre pares consecutivos. Retorne todos os pares empatados no menor e no maior intervalo global. Produtores com uma única vitória ficam fora do cálculo.
> 4. **Validação com dados originais e alternativos.** Calcule os resultados esperados do CSV original por um caminho independente da aplicação e compare com a resposta HTTP. Use também CSVs pequenos, com saídas esperadas definidas à mão, para cobrir linhas fora de ordem, três ou mais vitórias do mesmo produtor, indicados sem vitória, coprodutores e empates em ambos os extremos. Confira os casos de base sem pares elegíveis e vitórias no mesmo ano segundo as decisões documentadas no projeto. Se uma decisão estiver em aberto, descreva o impacto e sinalize a pendência.
> 5. **Somente testes de integração.** Exercite o fluxo completo com o importador real, o banco em memória e o endpoint HTTP. Rode o build e a suíte pelos comandos documentados no README.
> 6. **Entrega.** Verifique se o projeto está em um repositório Git, se o README permite executar a aplicação e os testes e se o registro de interações com a IA está acessível no repositório. Registre este prompt, as verificações executadas e os resultados em `docs/uso-de-ia.md`.
>
> Ao final, marque cada critério como **atendido**, **falhou** ou **pendente** e indique a evidência. Liste os comandos executados, o resultado dos testes e os arquivos alterados. Para cada falha encontrada, mostre como reproduzir, o resultado esperado e o observado. Se algum comando ou cenário não puder ser executado, informe o motivo e mantenha o critério pendente.

### Referência, reprodução e resultados

- Li as duas páginas de `Avaliação Outsera - Back-End.pdf` com `pypdf` e conferi as imagens geradas com `pypdfium2`. As cópias do Desktop e Downloads têm o mesmo SHA-256. O PDF requer SQLite ou outro SGBD embarcado em memória, somente testes de integração, contrato de intervalos e disponibilização em Git remoto.
- `Get-FileHash` confirmou a igualdade entre o anexo e `data/Movielist.csv`. O cálculo independente com `Import-Csv -Delimiter ';'` contou 206 registros e 42 vencedores, depois agrupou créditos por produtor e subtraiu os anos adjacentes. Os intervalos foram 1 (Joel Silver, 1990–1991), 6 (Bo Derek, 1984–1990), 9 (Buzz Feitshans, 1985–1994) e 13 (Matthew Vaughn, 2002–2015).
- Com Node.js 26.13.1 e npm 11.20.0, executei `npm ci`, `npm run build`, `npm start` e `curl -i http://localhost:3000/producer-award-intervals`. O GET retornou 200 e JSON com Joel Silver no mínimo e Matthew Vaughn no máximo. Em arquivos alternativos, modifiquei o arquivo após subir a aplicação e repeti o GET. A resposta continuou vindo dos dados importados na inicialização. A inspeção confirmou `DatabaseSync(':memory:')` e consultas sobre as tabelas de filmes e créditos.
- Para reproduzir a duplicação, importe um vencedor de 1980 com Ana e Bia, repita a mesma linha com todos os campos iguais e inclua outro vencedor de Ana em 1983. Antes da correção, o mínimo era zero para Ana e Bia. O esperado é Ana de 1980 a 1983 nos dois extremos, como confirmou o teste novo. O importador agora ignora registros com os mesmos cinco campos após a leitura do CSV. Vitórias de filmes distintos continuam contando separadamente.
- `POST /producer-award-intervals` retornava 404 sem `Allow`. Após a correção, retorna 405 com `Allow: GET, HEAD`. O teste também verificou HEAD 200 sem corpo e GET em caminho inexistente com 404. [RFC 9110, seção 15.5.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6)
- A expansão de sobrenome fica pendente. Em um CSV de teste, marquei `Land of the Lost` (2009) como vencedor e adicionei vitórias de `Sid Krofft` em 2011 e de `Marty Krofft, and Jimmy Miller` em 2012. Se o primeiro crédito representar Sid Krofft, o mínimo seria 2 para Sid. O parser literal retornou 3 para Jimmy Miller e Marty Krofft nos dois extremos. O CSV original usa esse crédito numa indicação. O PDF não define como expandir nomes implícitos em arquivos alternativos.
- Antes das mudanças, `npm test` passou com 5 testes. Os dois novos testes foram executados contra o código anterior e reproduziram as falhas. A nova execução de `npm run build` e `npm test` passou com 7 testes de integração, abrangendo dados originais, ordem invertida, três vitórias, coprodutores, indicações, empates, intervalo zero, listas vazias, erro de importação e métodos HTTP.
- A inspeção com `git status --short --branch`, `git log`, `git ls-files` e `git remote` confirmou que o projeto começou a revisão com a branch `main` e sem commits nem remoto. A disponibilização externa do código e do registro de IA fica pendente de um destino autorizado.
- Para registrar a entrega no Git local, foi usado um commit inicial com autoria Codex apenas nesse comando, pois o Git não tinha identidade configurada. O README, o lockfile e este registro foram incluídos no snapshot.
