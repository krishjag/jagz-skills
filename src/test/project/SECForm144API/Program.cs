using SECForm144API.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddHttpClient<IEdgarService, EdgarService>(client =>
{
    client.DefaultRequestHeaders.TryAddWithoutValidation(
        "User-Agent",
        builder.Configuration["Edgar:UserAgent"] ?? "SECForm144API/1.0 contact@example.com");
});

var app = builder.Build();

app.MapGet("/api/form144/{cik}", async (
    string cik,
    DateOnly date,
    IEdgarService edgar,
    CancellationToken ct) =>
{
    var results = await edgar.GetForm144FilingsAsync(cik, date, ct);
    return Results.Ok(results);
});

app.Run();
