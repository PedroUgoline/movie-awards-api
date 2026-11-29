# Razzie Awards API

API REST que lê o catálogo de filmes na inicialização e retorna os menores e maiores intervalos, em anos, entre vitórias consecutivas de cada produtor.

## Versões

| Tecnologia | Versão adotada |
| --- | --- |
| Node.js LTS (Lithium) | 26.13.1 |
| npm | 11.20.0 |
| NestJS | 12.6.3 |
| TypeScript | 6.0.3 |
| SQLite embarcado (`node:sqlite`) | 3.54.1 no Node.js adotado |

Use a versão de Node.js indicada no `.nvmrc`. O npm 11.20.0 vem com o Node.js 26.13.1.

## Executar a API

Execute os comandos a seguir na raiz do projeto.

```sh
npm ci
npm run build
npm start
```

A API usa a porta `3000` por padrão. `PORT` permite definir outra porta e `MOVIE_CSV_PATH` permite selecionar outro CSV com o mesmo formato. Um caminho relativo é resolvido a partir do diretório de trabalho. Por padrão, a aplicação abre `data/Movielist.csv` deste projeto.

```sh
curl -i http://localhost:3000/producer-award-intervals
```

No PowerShell, use `npm.cmd` e `curl.exe` caso a política de execução ou os aliases interfiram.

## Contrato HTTP

`GET /producer-award-intervals` retorna `200 OK` e `application/json`. A URI identifica o recurso, e o método HTTP faz uma leitura segura e idempotente, conforme o nível 2 do modelo de Richardson. `HEAD` retorna 200 sem corpo. Os demais métodos na mesma URI retornam 405 com `Allow: GET, HEAD`.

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

A API compara vitórias marcadas com `yes` e atribui cada vitória a todos os produtores creditados no filme. Preserva a grafia dos créditos, remove créditos repetidos no mesmo filme e ignora registros com os mesmos cinco campos do CSV. Dois filmes vencedores no mesmo ano podem gerar intervalo zero. Cada lista inclui todos os empates no extremo correspondente, em ordem determinística de produtor e ano. Se nenhum produtor tiver duas vitórias, ambas as listas ficam vazias.

## Testes

```sh
npm ci
npm test
```

A suíte usa HTTP real e SQLite em memória. Inclui o CSV original, dados controlados para empates e um caso de erro de inicialização.

O módulo `app` compõe a aplicação e inicia a importação. O módulo `csv-import` interpreta e valida o CSV. O módulo `persistence` grava filmes e créditos em uma transação SQLite e fornece as vitórias em ordem por produtor e ano. O módulo `producer-award-intervals` calcula os extremos e expõe o resultado pelo controlador HTTP. As decisões sobre os dados e as verificações estão em [Uso de IA](docs/uso-de-ia.md).
