import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import "./../style/visual.less";

import { buildYard, Cell, Row } from "./data";
import { createPatio } from "./patio";
import { SettingsModel } from "./settings";

import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import ISelectionManager = powerbi.extensibility.ISelectionManager;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;

const REQUIRED: Record<string, string> = {
  container: "Container",
  ort: "Pátio (ORT)",
  platz: "Endereço (PLATZ)",
  artikel: "Tipo (ID_ARTIKEL)"
};

export class Visual implements IVisual {
  private host: IVisualHost;
  private selection: ISelectionManager;
  private patio: ReturnType<typeof createPatio>;
  private settings = new SettingsModel();
  private settingsService = new FormattingSettingsService();
  private table: powerbi.DataViewTable | undefined;
  private signature = "";

  constructor(options: VisualConstructorOptions) {
    this.host = options.host;
    this.selection = this.host.createSelectionManager();
    this.patio = createPatio(options.element, { onSelect: (rows: number[], multi: boolean) => this.select(rows, multi) });
  }

  public update(options: VisualUpdateOptions) {
    this.host.eventService.renderingStarted(options);
    try {
      const dataView = options.dataViews?.[0];
      this.settings = this.settingsService.populateFormattingSettingsModel(SettingsModel, dataView);
      const p = this.settings.paineis;
      this.patio.setPanels({
        patio: p.patio.value, filtros: p.filtros.value, resumo: p.resumo.value,
        dashboard: p.dashboard.value, busca: p.busca.value, legenda: p.legenda.value
      });
      this.patio.resize(options.viewport.width, options.viewport.height);
      this.updateData(dataView?.table, !!dataView?.metadata?.segment);
      this.patio.render();
      this.host.eventService.renderingFinished(options);
    } catch (error) {
      this.host.eventService.renderingFailed(options, String(error));
      throw error;
    }
  }

  public getFormattingModel(): powerbi.visuals.FormattingModel {
    return this.settingsService.buildFormattingModel(this.settings);
  }

  public destroy() {
    this.patio.destroy();
  }

  private updateData(table: powerbi.DataViewTable | undefined, truncated: boolean) {
    this.table = table;
    const columns = table?.columns ?? [];
    const position = new Map<string, number>();
    columns.forEach((c, i) => Object.keys(c.roles ?? {}).forEach(role => { if (!position.has(role)) position.set(role, i); }));
    const missing = Object.keys(REQUIRED).filter(r => !position.has(r));
    this.patio.setMissingFields(missing.map(r => REQUIRED[r]));

    // Redimensionar ou mudar a formatação também chama update; só remonta os contêineres se os dados mudaram.
    const values = missing.length ? [] : table?.rows ?? [];
    const signature = JSON.stringify([[...position], truncated, values]);
    if (signature === this.signature) return;
    this.signature = signature;

    const rows = values.map((r, index) => {
      const row: Row = { index };
      position.forEach((i, role) => { (row as unknown as Record<string, Cell>)[role] = r[i] as Cell; });
      return row;
    });
    const result = buildYard(rows, position.has("bereich"));
    if (truncated) result.warnings.unshift("Há mais linhas do que o limite do visual; parte dos contêineres não aparece. Filtre a consulta para trazer só o pátio.");
    this.patio.setData(result);
  }

  private select(rows: number[], multi: boolean) {
    if (this.host.hostCapabilities?.allowInteractions === false) return;
    if (!rows.length || !this.table) {
      if (!multi) this.selection.clear();
      return;
    }
    const table = this.table;
    this.selection.select(rows.map(i => this.host.createSelectionIdBuilder().withTable(table, i).createSelectionId()), multi);
  }
}
