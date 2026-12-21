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

## Desenvolvimento

```
npm install
npm test          # regras de leitura dos dados
npm run package   # gera dist/*.pbiviz
```

Os pátios, armadores e tipos ficam em `src/config.ts`, copiados do `index.html` da versão web: uma mudança num lugar precisa ser repetida no outro. Ao gerar uma versão nova, aumente `version` em `pbiviz.json` (nos dois lugares) e mantenha o `guid`, para o Power BI atualizar o visual em vez de criar outro.
