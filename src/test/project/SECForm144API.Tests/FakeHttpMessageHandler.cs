using System.Net;

namespace SECForm144API.Tests;

public sealed class FakeHttpMessageHandler : HttpMessageHandler
{
    private readonly Func<HttpRequestMessage, HttpResponseMessage> _handler;

    public FakeHttpMessageHandler(Func<HttpRequestMessage, HttpResponseMessage> handler)
        => _handler = handler;

    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
        => Task.FromResult(_handler(request));

    public static HttpClient CreateClient(Dictionary<string, string> urlToBody)
    {
        return new HttpClient(new FakeHttpMessageHandler(req =>
        {
            var key = req.RequestUri!.ToString();
            if (urlToBody.TryGetValue(key, out var body))
                return new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = new StringContent(body)
                };
            return new HttpResponseMessage(HttpStatusCode.NotFound);
        }));
    }
}
