namespace SECForm144API.Models;

public sealed class EdgarSubmissionsResponse
{
    public FilingsBlock Filings { get; set; } = new();

    public sealed class FilingsBlock
    {
        public RecentBlock Recent { get; set; } = new();
    }

    public sealed class RecentBlock
    {
        public List<string> Form            { get; set; } = [];
        public List<string> FilingDate      { get; set; } = [];
        public List<string> AccessionNumber { get; set; } = [];
        public List<string> PrimaryDocument { get; set; } = [];
    }
}
