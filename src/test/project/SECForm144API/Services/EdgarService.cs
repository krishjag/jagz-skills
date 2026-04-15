using System.Text.Json;
using System.Xml.Linq;
using SECForm144API.Models;

namespace SECForm144API.Services;

public sealed class EdgarService : IEdgarService
{
    private readonly HttpClient _httpClient;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public EdgarService(HttpClient httpClient) => _httpClient = httpClient;

    public async Task<IReadOnlyList<FilingResult>> GetForm144FilingsAsync(
        string cik,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        var rawCik         = cik.TrimStart('0');
        var submissionsUrl = $"https://data.sec.gov/submissions/CIK{rawCik.PadLeft(10, '0')}.json";

        var json     = await _httpClient.GetStringAsync(submissionsUrl, cancellationToken);
        var response = JsonSerializer.Deserialize<EdgarSubmissionsResponse>(json, JsonOptions)!;

        var dateStr = date.ToString("yyyy-MM-dd");
        var recent  = response.Filings.Recent;
        var results = new List<FilingResult>();

        for (var i = 0; i < recent.Form.Count; i++)
        {
            if (recent.Form[i] != "144" || recent.FilingDate[i] != dateStr)
                continue;

            var accession       = recent.AccessionNumber[i];
            var accessionNoDash = accession.Replace("-", "");

            // EDGAR Form 144 submissions list primaryDocument as "xsl144X01/primary_doc.xml",
            // which is an XSLT-rendered HTML view. The raw XML is "primary_doc.xml" at the package root.
            var docName = recent.PrimaryDocument[i].Replace("xsl144X01/", "");
            var docUrl  = $"https://www.sec.gov/Archives/edgar/data/{rawCik}/{accessionNoDash}/{docName}";

            var xml = await _httpClient.GetStringAsync(docUrl, cancellationToken);

            // Some newer Form 144 filings are submitted as HTML rather than XML.
            // ACCEPTED_LIMITATION: HTML documents are skipped; only valid XML is flattened.
            Dictionary<string, string>? fields;
            try   { fields = ParseXmlToFields(xml); }
            catch (System.Xml.XmlException) { continue; }

            results.Add(new FilingResult(accession, recent.FilingDate[i], fields));
        }

        return results;
    }

    // Flattens all leaf XML elements into a dictionary keyed by dot-separated element path.
    // e.g. edgarSubmission.formData.issuerInfo.issuerName → "ACME Corp"
    private static Dictionary<string, string> ParseXmlToFields(string xmlContent)
    {
        var doc    = XDocument.Parse(xmlContent);
        var result = new Dictionary<string, string>();
        FlattenElement(doc.Root!, prefix: string.Empty, result);
        return result;
    }

    private static void FlattenElement(XElement element, string prefix, Dictionary<string, string> result)
    {
        var key = string.IsNullOrEmpty(prefix)
            ? element.Name.LocalName
            : $"{prefix}.{element.Name.LocalName}";

        if (!element.HasElements)
        {
            if (!string.IsNullOrWhiteSpace(element.Value))
                result[key] = element.Value.Trim();
        }
        else
        {
            foreach (var child in element.Elements())
                FlattenElement(child, key, result);
        }
    }
}
