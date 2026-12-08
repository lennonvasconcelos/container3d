/* =========================================================
   LEITURA DO CSV DIRETO DO SHAREPOINT (login Microsoft)
   Usa MSAL + Microsoft Graph. O CSV nunca fica público: só
   quem tem acesso ao arquivo no SharePoint consegue carregá-lo.
   ========================================================= */
(function () {
  "use strict";

  const cfg = window.PATIO_CONFIG || {};
  const btn = document.getElementById("sp-btn");
  const statusEl = document.getElementById("import-status");
  const SCOPES = ["Files.Read.All"];

  // keepImport = true mantém, abaixo, o resumo da importação do CSV.
  function setStatus(html, color, keepImport) {
    const line = '<div style="color:' + (color || "var(--text-muted)") + ';">' + html + "</div>";
    statusEl.innerHTML = keepImport ? line + statusEl.innerHTML : line;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  if (!cfg.clientId || !cfg.tenantId || !cfg.csvUrl) {
    // Sem configuração: mantém só a importação manual.
    return;
  }
  if (!window.msal) {
    setStatus("Biblioteca de login não carregou.", "var(--alert)");
    return;
  }
  btn.style.display = "";
  // Com SharePoint configurado, o modelo de CSV deixa de ser necessário na barra.
  const tpl = document.getElementById("template-btn");
  if (tpl) tpl.style.display = "none";

  const app = new msal.PublicClientApplication({
    auth: {
      clientId: cfg.clientId,
      authority: "https://login.microsoftonline.com/" + cfg.tenantId,
      redirectUri: new URL("redirect.html", window.location.href).href
    },
    cache: { cacheLocation: "localStorage" }
  });

  let signedIn = false;
  let busy = false;

  // Link de compartilhamento -> id aceito pelo endpoint /shares do Graph
  function shareIdFromUrl(url) {
    const b64 = btoa(unescape(encodeURIComponent(url)))
      .replace(/=+$/, "").replace(/\//g, "_").replace(/\+/g, "-");
    return "u!" + b64;
  }

  // CSV do WMS pode vir em UTF-8 ou em Windows-1252 (Excel)
  function decodeCsv(buffer) {
    const utf8 = new TextDecoder("utf-8").decode(buffer);
    if (!utf8.includes("�")) return utf8;
    try { return new TextDecoder("windows-1252").decode(buffer); } catch (e) { return utf8; }
  }

  async function getToken(interactive) {
    const account = app.getActiveAccount() || app.getAllAccounts()[0];
    if (account) {
      app.setActiveAccount(account);
      try {
        return (await app.acquireTokenSilent({ scopes: SCOPES, account })).accessToken;
      } catch (e) {
        if (!interactive) throw e;
      }
    } else if (!interactive) {
      // Tenta aproveitar a sessão Microsoft já aberta no navegador.
      const r = await app.ssoSilent({ scopes: SCOPES });
      app.setActiveAccount(r.account);
      return r.accessToken;
    }
    const r = await app.loginPopup({ scopes: SCOPES });
    app.setActiveAccount(r.account);
    return r.accessToken;
  }

  async function loadFromSharePoint(interactive) {
    if (busy) return;
    busy = true;
    btn.disabled = true;
    try {
      setStatus("Carregando CSV do SharePoint…");
      let token;
      try {
        token = await getToken(interactive);
      } catch (authErr) {
        if (!interactive) {
          // Sem sessão aproveitável: pede o login com um clique.
          console.info("Login silencioso indisponível:", authErr);
          setStatus("Clique em <b>Entrar</b> (login Microsoft da empresa) para carregar o pátio do SharePoint.");
          btn.textContent = "Entrar";
          return;
        }
        throw authErr;
      }
      signedIn = true;
      const metaResp = await fetch(
        "https://graph.microsoft.com/v1.0/shares/" + shareIdFromUrl(cfg.csvUrl) + "/driveItem",
        { headers: { Authorization: "Bearer " + token } }
      );
      if (metaResp.status === 403 || metaResp.status === 404) {
        throw new Error("Você não tem acesso ao arquivo no SharePoint, ou o link em config.js está errado.");
      }
      if (!metaResp.ok) throw new Error("Graph respondeu " + metaResp.status + ".");
      const item = await metaResp.json();
      const dl = item["@microsoft.graph.downloadUrl"];
      if (!dl) throw new Error("O link não aponta para um arquivo.");
      const fileResp = await fetch(dl);
      if (!fileResp.ok) throw new Error("Download respondeu " + fileResp.status + ".");
      const text = decodeCsv(await fileResp.arrayBuffer());
      window.patioImportCSV(text);
      const mod = item.lastModifiedDateTime ? new Date(item.lastModifiedDateTime).toLocaleString("pt-BR") : "—";
      setStatus(
        "SharePoint: " + esc(item.name || "CSV") + " · alterado em " + esc(mod) +
        " · lido às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        "var(--text-primary)", true
      );
      btn.textContent = "Atualizar";
    } catch (err) {
      console.error("SharePoint:", err);
      if (/popup_window_error|empty_window_error/i.test(String(err && err.errorCode))) {
        setStatus("O navegador bloqueou a janela de login. Libere pop-ups para este site e tente de novo.", "var(--alert)");
      } else if (/user_cancelled/i.test(String(err && err.errorCode))) {
        setStatus("Login cancelado.");
      } else {
        setStatus("Erro ao carregar do SharePoint: " + esc(err && err.message ? err.message : err), "var(--alert)");
      }
    } finally {
      busy = false;
      btn.disabled = false;
    }
  }

  btn.addEventListener("click", () => loadFromSharePoint(true));

  app.initialize().then(() => {
    loadFromSharePoint(false);
    const minutes = Number(cfg.autoRefreshMinutes) || 0;
    if (minutes > 0) {
      setInterval(() => { if (signedIn && !document.hidden) loadFromSharePoint(false); }, minutes * 60000);
    }
  }).catch(err => {
    console.error(err);
    setStatus("Falha ao iniciar o login Microsoft.", "var(--alert)");
  });
})();
