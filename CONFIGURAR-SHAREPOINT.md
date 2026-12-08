# Configurar o pátio 3D para ler o CSV do SharePoint

A página continua pública (GitHub Pages), mas **os dados não**: o CSV fica numa
pasta do SharePoint e cada pessoa entra com a conta Microsoft da empresa. Quem não
tiver acesso ao arquivo no SharePoint vê o pátio vazio. Não é preciso licença Power BI.

Enquanto `config.js` estiver vazio, a página funciona como antes (só "Importar CSV").

## 1. Colocar o CSV no SharePoint

1. Suba a exportação do WMS para uma biblioteca do SharePoint (ou OneDrive), por
   exemplo `Documentos/Patio/patio.csv`. Mantenha sempre o **mesmo nome de arquivo**
   ao atualizar (substituir), assim o link não muda.
2. Dê acesso de leitura às pessoas que vão ver o pátio (pelas permissões do site ou da pasta).
3. No arquivo, clique em **Copiar link**, escolha "Pessoas em sua organização" (ou
   "Pessoas com acesso existente") e guarde o link.

## 2. Registrar o aplicativo no Microsoft Entra (uma vez, ~5 min)

Normalmente quem faz é o TI (precisa de permissão para registrar aplicativos).

1. Acesse <https://entra.microsoft.com> → **Aplicativos** → **Registros de aplicativo** → **Novo registro**.
2. Nome: `Pátio 3D`. Tipos de conta: **somente este diretório organizacional**.
3. URI de redirecionamento: plataforma **Aplicativo de página única (SPA)**, endereço:
   `https://lennonvasconcelos.github.io/container3d/redirect.html`
4. Depois de criar, anote o **ID do aplicativo (cliente)** e o **ID do diretório (locatário)**.
5. Em **Permissões de API** → Adicionar → Microsoft Graph → **Permissões delegadas** →
   `Files.Read.All`. Se a empresa bloqueia o consentimento do usuário, um administrador
   clica em **Conceder consentimento do administrador**.

> A permissão é delegada: a página só consegue ler o que a própria pessoa logada já
> pode abrir no SharePoint.

## 3. Preencher `config.js`

```js
window.PATIO_CONFIG = {
  tenantId: "ID do diretório (locatário)",
  clientId: "ID do aplicativo (cliente)",
  csvUrl:   "link copiado no passo 1",
  autoRefreshMinutes: 10
};
```

Esses valores não são segredos (identificam o app, não dão acesso a nada sozinhos).

## 4. Publicar no GitHub Pages

No repositório: **Settings → Pages → Build and deployment → Deploy from a branch →
`main` / `(root)`**. O endereço fica `https://lennonvasconcelos.github.io/container3d/`.

## Como funciona para quem abre

- Ao abrir, a página tenta entrar sozinha com a sessão Microsoft que já existe no navegador.
- Se não der, aparece o botão **Entrar** (abre uma janela de login; libere pop-ups se pedir).
- Depois o CSV é lido do SharePoint e recarregado a cada `autoRefreshMinutes` minutos.
  O botão vira **Atualizar** para recarregar na hora.
- "Importar CSV" manual continua funcionando.

## Arquivos

- `config.js`: as três configurações acima.
- `sharepoint.js`: login (MSAL) e leitura do arquivo via Microsoft Graph.
- `redirect.html`: página de retorno do login (precisa ser exatamente a URI registrada).
- `vendor/`: biblioteca oficial da Microsoft `@azure/msal-browser` 5.31.1 (licença MIT em `vendor/MSAL-LICENSE`).
