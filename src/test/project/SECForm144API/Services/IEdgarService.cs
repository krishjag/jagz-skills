using SECForm144API.Models;

namespace SECForm144API.Services;

public interface IEdgarService
{
    Task<IReadOnlyList<FilingResult>> GetForm144FilingsAsync(
        string cik,
        DateOnly date,
        CancellationToken cancellationToken = default);
}
