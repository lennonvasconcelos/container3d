import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

const toggle = (name: string, displayName: string) =>
  new formattingSettings.ToggleSwitch({ name, displayName, value: true });

class PaineisCard extends formattingSettings.SimpleCard {
  name = "paineis";
  displayName = "Painéis";
  patio = toggle("patio", "Pátio e avisos");
  filtros = toggle("filtros", "Filtros");
  resumo = toggle("resumo", "Resumo");
  dashboard = toggle("dashboard", "Por transportadora");
  busca = toggle("busca", "Busca");
  legenda = toggle("legenda", "Legenda");
  slices = [this.patio, this.filtros, this.resumo, this.dashboard, this.busca, this.legenda];
}

export class SettingsModel extends formattingSettings.Model {
  paineis = new PaineisCard();
  cards = [this.paineis];
}
