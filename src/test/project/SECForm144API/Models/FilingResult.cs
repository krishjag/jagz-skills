namespace SECForm144API.Models;

public sealed record FilingResult(
    string AccessionNumber,
    string FilingDate,
    Dictionary<string, string> Fields);
