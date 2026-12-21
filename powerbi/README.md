# Pátio 3D no Power BI

Visual personalizado (`.pbiviz`) que desenha o pátio de contêineres dentro do relatório. O Three.js vai empacotado no arquivo: o visual não abre página externa nem envia dados para fora do Power BI. Os dados vêm do CSV do WMS, carregado pelo Power Query.

## 1. Carregar o CSV

1. No Power BI Desktop, abra **Página Inicial > Transformar dados**.
2. Escolha **Nova Fonte > Consulta Nula** e abra o **Editor Avançado**.
3. Apague o que estiver lá, cole o conteúdo de [`power-query/Patio.pq`](power-query/Patio.pq) e troque o caminho do arquivo no começo.
4. Dê à consulta o nome `Patio` e clique em **Fechar e Aplicar**.

## 2. Importar o visual

1. No Desktop, ative o modo de desenvolvedor em **Arquivo > Opções e configurações > Opções > Configurações do relatório > Desenvolver um visual**. A [documentação da Microsoft](https://learn.microsoft.com/power-bi/developer/visuals/import-visual) pede isso a cada sessão em que se importa um arquivo.
2. No painel **Visualizações**, clique em **...** e em **Importar um visual de um arquivo**.
3. Escolha o arquivo `.pbiviz` e confirme. O ícone do pátio aparece no fim da lista.

Se a opção estiver bloqueada, veja [Permissões](#permissões).

## 3. Ligar os campos

Clique no ícone, aumente o visual para ocupar a página e arraste as colunas da consulta:

| Campo do visual | Coluna | Obrigatório |
|---|---|---|
| Container | `CONTAINER` | sim |
| Pátio (ORT) | `ORT` | sim |
| Endereço (PLATZ) | `PLATZ` | sim |
| Tipo (ID_ARTIKEL) | `ID_ARTIKEL` | sim |
| Área (BEREICH) | `BEREICH` | não, mas sem ela as linhas fora de `CT` também entram |
| Transportadora | `TRANSPORTADORA` | não |
| Data de entrada | `DATA_ENTRADA_GE100` | não |
| Tara | `TARA` | não |
| Free time (dias) | `FREE_TIME` | não |
| Peso (kg) | `PESO_KG` | não |

- Segmentações e outros gráficos da página filtram o pátio.
- Clicar num box filtra os outros gráficos pelos contêineres dele.
- Em **Formatar visual > Painéis**, cada painel pode ser escondido.

## Permissões

- **Importar o arquivo:** no serviço do Power BI, o administrador controla quem pode usar visuais de arquivo ("Permitir visuais criados com o SDK do Power BI") e pode exigir só visuais certificados. Este não é certificado. A alternativa é o administrador publicar o `.pbiviz` em **Portal de administração > Visuais organizacionais**, que não depende dessas duas opções. [Documentação](https://learn.microsoft.com/fabric/admin/organizational-visuals)
- **Ver o relatório:** quem visualiza precisa de licença Pro ou PPU, a não ser que o relatório esteja numa capacidade Fabric F64 ou maior, ou Premium. [Documentação](https://learn.microsoft.com/power-bi/fundamentals/end-user-features)

## Segurança

- O visual não pede nenhum privilégio ao Power BI (`privileges` vazio) e não contém código de rede, de armazenamento nem de execução dinâmica.
- `npm run package` roda a auditoria da Microsoft (`--certification-audit`) e depois `test/check-package.mjs`, que falha se algum desses itens voltar ao pacote.
- Do Three.js entram só as peças usadas, listadas em `src/three.ts`.
- A consulta do Power Query traz apenas as linhas da área `CT` dos pátios `PT`, e o visual recebe no máximo 5.000 linhas.

## Desenvolvimento

```
npm ci            # versões travadas, sem scripts de instalação
npm test          # regras de leitura dos dados
npm run package   # gera dist/*.pbiviz e confere o conteúdo
```

Os pátios, armadores e tipos ficam em `src/config.ts`, copiados do `index.html` da versão web: uma mudança num lugar precisa ser repetida no outro. Ao gerar uma versão nova, aumente `version` em `pbiviz.json` (nos dois lugares) e mantenha o `guid`, para o Power BI atualizar o visual em vez de criar outro.

## Licenças de terceiros

O pacote inclui código de [three](https://github.com/mrdoob/three.js) 0.128.0 e de powerbi-visuals-utils-formattingmodel 6.0.4 (Microsoft), ambos sob a licença MIT.

```
The MIT License

Copyright © 2010-2021 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
