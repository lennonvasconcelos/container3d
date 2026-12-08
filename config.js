/* =========================================================
   CONFIGURAÇÃO DO SHAREPOINT
   Preencha os três primeiros campos (veja CONFIGURAR-SHAREPOINT.md).
   Enquanto clientId estiver vazio, a página funciona só com
   "Importar CSV" manual, como antes.
   ========================================================= */
window.PATIO_CONFIG = {
  // ID do diretório (locatário) do Microsoft Entra da empresa
  tenantId: "",
  // ID do aplicativo (cliente) do registro criado no Entra
  clientId: "",
  // Link do arquivo CSV no SharePoint/OneDrive ("Copiar link", pessoas da empresa)
  csvUrl: "",
  // De quantos em quantos minutos recarregar o CSV (0 = só ao abrir e no botão)
  autoRefreshMinutes: 10
};
