// Consulta "Patio": lê o CSV exportado do WMS e deixa as colunas prontas para o visual Pátio 3D.
// Como usar: Página Inicial > Transformar dados > Nova Fonte > Consulta Nula > Editor Avançado, e cole tudo.
let
    // 1) ONDE ESTÁ O CSV. Deixe só uma das duas linhas "Arquivo" ativa.
    //    No computador ou na rede:
    Arquivo = File.Contents("C:\Patio\patio.csv"),
    //    No SharePoint (permite atualização agendada sem gateway). Use o endereço direto do arquivo, sem "?web=1":
    // Arquivo = Web.Contents("https://SUAEMPRESA.sharepoint.com/sites/SEUSITE/Documentos%20Compartilhados/patio.csv"),

    // 2) Daqui para baixo não precisa mexer. O separador (; ou ,) é descoberto pela primeira linha.
    Conteudo = Binary.Buffer(Arquivo),
    PrimeiraLinha = Lines.FromBinary(Conteudo, null, null, 65001){0},
    Separador = if Text.Contains(PrimeiraLinha, ";") then ";" else ",",
    Csv = Csv.Document(Conteudo, [Delimiter = Separador, Encoding = 65001, QuoteStyle = QuoteStyle.Csv]),
    ComCabecalho = Table.PromoteHeaders(Csv, [PromoteAllScalars = true]),
    NomesLimpos = Table.TransformColumnNames(ComCabecalho, each Text.Upper(Text.Trim(Text.Replace(_, Character.FromNumber(65279), "")))),

    // TARA, FREE_TIME e PESO_KG são opcionais no CSV: se faltarem, entram vazias.
    Colunas = {"DATA_ENTRADA_GE100", "CONTAINER", "TRANSPORTADORA", "ID_ARTIKEL", "ORT", "BEREICH", "PLATZ", "TARA", "FREE_TIME", "PESO_KG"},
    Selecionadas = Table.SelectColumns(NomesLimpos, Colunas, MissingField.UseNull),
    Texto = Table.TransformColumns(Selecionadas, {}, each if _ = null then null else Text.Trim(Text.From(_))),
    // Só entra no relatório o que o pátio desenha: área CT dos pátios PT.
    SoPatio = Table.SelectRows(Texto, each [CONTAINER] <> null and [CONTAINER] <> ""
        and [BEREICH] <> null and Text.Upper([BEREICH]) = "CT"
        and [ORT] <> null and Text.StartsWith(Text.Upper([ORT]), "PT")),

    // Coluna extra do tipo data, para usar em segmentações e gráficos. No visual 3D use DATA_ENTRADA_GE100.
    ComData = Table.AddColumn(SoPatio, "DATA_ENTRADA", each try Date.From(DateTime.FromText([DATA_ENTRADA_GE100], [Culture = "pt-BR"])) otherwise null, type nullable date),
    Tipos = Table.TransformColumnTypes(ComData, List.Transform(Colunas, each {_, type text}))
in
    Tipos
