using SECForm144API.Services;

namespace SECForm144API.Tests;

public class EdgarServiceTests
{
    private static string SubmissionsJson(string[] forms, string[] dates, string[] accessions, string[] primaryDocs)
    {
        var formArr = string.Join(",", forms.Select(f => $"\"{f}\""));
        var dateArr = string.Join(",", dates.Select(d => $"\"{d}\""));
        var accArr  = string.Join(",", accessions.Select(a => $"\"{a}\""));
        var docArr  = string.Join(",", primaryDocs.Select(d => $"\"{d}\""));
        return $$"""
        {
          "filings": {
            "recent": {
              "form":           [{{formArr}}],
              "filingDate":     [{{dateArr}}],
              "accessionNumber":[{{accArr}}],
              "primaryDocument":[{{docArr}}]
            }
          }
        }
        """;
    }

    private const string SampleXml = """
        <edgarSubmission>
          <formData>
            <issuerInfo>
              <issuerName>ACME Corp</issuerName>
              <issuerCik>0001234567</issuerCik>
            </issuerInfo>
            <reportingOwner>
              <ownerName>John Doe</ownerName>
            </reportingOwner>
          </formData>
        </edgarSubmission>
        """;

    [Fact]
    public async Task ReturnsEmptyList_WhenNoForm144FilingsOnDate()
    {
        var json   = SubmissionsJson(["10-K"], ["2024-01-15"], ["0001234567-24-000001"], ["form10k.htm"]);
        var client = FakeHttpMessageHandler.CreateClient(new Dictionary<string, string>
        {
            ["https://data.sec.gov/submissions/CIK0001234567.json"] = json
        });

        var result = await new EdgarService(client)
            .GetForm144FilingsAsync("0001234567", new DateOnly(2024, 1, 15));

        Assert.Empty(result);
    }

    [Fact]
    public async Task ReturnsParsedXmlFields_WhenForm144ExistsOnDate()
    {
        var json   = SubmissionsJson(["144"], ["2024-01-15"], ["0001234567-24-000099"], ["primary.xml"]);
        var client = FakeHttpMessageHandler.CreateClient(new Dictionary<string, string>
        {
            ["https://data.sec.gov/submissions/CIK0001234567.json"] = json,
            ["https://www.sec.gov/Archives/edgar/data/1234567/000123456724000099/primary.xml"] = SampleXml
        });

        var result = await new EdgarService(client)
            .GetForm144FilingsAsync("0001234567", new DateOnly(2024, 1, 15));

        Assert.Single(result);
        var filing = result[0];
        Assert.Equal("0001234567-24-000099", filing.AccessionNumber);
        Assert.Equal("ACME Corp", filing.Fields["edgarSubmission.formData.issuerInfo.issuerName"]);
        Assert.Equal("John Doe",  filing.Fields["edgarSubmission.formData.reportingOwner.ownerName"]);
    }

    [Fact]
    public async Task ReturnsEmptyList_WhenDateDoesNotMatch()
    {
        var json   = SubmissionsJson(["144"], ["2024-02-01"], ["0001234567-24-000099"], ["primary.xml"]);
        var client = FakeHttpMessageHandler.CreateClient(new Dictionary<string, string>
        {
            ["https://data.sec.gov/submissions/CIK0001234567.json"] = json
        });

        var result = await new EdgarService(client)
            .GetForm144FilingsAsync("0001234567", new DateOnly(2024, 1, 15));

        Assert.Empty(result);
    }

    [Fact]
    public async Task PadsCikToTenDigits_InSubmissionsUrl()
    {
        var json   = SubmissionsJson(["10-K"], ["2024-01-15"], ["0000012345-24-000001"], ["form.htm"]);
        var client = FakeHttpMessageHandler.CreateClient(new Dictionary<string, string>
        {
            ["https://data.sec.gov/submissions/CIK0000012345.json"] = json
        });

        // Should not throw — means the padded URL was hit correctly
        var result = await new EdgarService(client)
            .GetForm144FilingsAsync("12345", new DateOnly(2024, 1, 15));

        Assert.Empty(result);
    }

    [Fact]
    public async Task ReturnsOnlyMatchingFilings_WhenMixedFormsOnSameDate()
    {
        var json = SubmissionsJson(
            ["10-K",               "144",                 "144"],
            ["2024-01-15",         "2024-01-15",          "2024-01-15"],
            ["0001234567-24-0001", "0001234567-24-0002",  "0001234567-24-0003"],
            ["form10k.htm",        "primary1.xml",        "primary2.xml"]);

        var client = FakeHttpMessageHandler.CreateClient(new Dictionary<string, string>
        {
            ["https://data.sec.gov/submissions/CIK0001234567.json"] = json,
            ["https://www.sec.gov/Archives/edgar/data/1234567/0001234567240002/primary1.xml"] = SampleXml,
            ["https://www.sec.gov/Archives/edgar/data/1234567/0001234567240003/primary2.xml"] = SampleXml
        });

        var result = await new EdgarService(client)
            .GetForm144FilingsAsync("0001234567", new DateOnly(2024, 1, 15));

        Assert.Equal(2, result.Count);
        Assert.All(result, f => Assert.Contains("edgarSubmission.formData.issuerInfo.issuerName", f.Fields));
    }
}
