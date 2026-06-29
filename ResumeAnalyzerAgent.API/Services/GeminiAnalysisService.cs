using System.Text;
using System.Text.Json;
using ResumeAnalyzerAgent.API.DTOs;

namespace ResumeAnalyzerAgent.API.Services;

public class GeminiAnalysisService : IGeminiAnalysisService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _config;
    private readonly ILogger<GeminiAnalysisService> _logger;

    public GeminiAnalysisService(HttpClient httpClient, IConfiguration config, ILogger<GeminiAnalysisService> logger)
    {
        _httpClient = httpClient;
        _config = config;
        _logger = logger;
    }

    public async Task<ResumeAnalysisResultDto> AnalyzeResumeAsync(string resumeText)
    {
        var apiKey = _config["Gemini:ApiKey"]
            ?? throw new InvalidOperationException("Gemini API key not configured.");
        var model = _config["Gemini:Model"] ?? "gemini-2.5-flash";

        // ════════════════════════════════════════════════════════════
        // PASS 1 — RESEARCH AGENT
        // Searches real Google job postings and collects sources
        // ════════════════════════════════════════════════════════════
        _logger.LogInformation("Agent Pass 1: Searching real job postings...");

        var researchPrompt = $"""
            You are a job market research agent. Research the current job market for the candidate in this resume.

            RESUME:
            {resumeText}

            Follow these steps:

            STEP 1 - Read the resume and identify:
            - The candidate's most suitable target job role
            - Their experience level (Junior / Mid-Level / Senior)
            - Their primary tech stack

            STEP 2 - Use google_search to find REAL job postings:
            - Search for the identified role + "jobs 2025 site:linkedin.com OR site:indeed.com OR site:glassdoor.com"
            - Search for the identified role + "in-demand skills 2025"
            - Search for the identified role + "job description requirements 2025"

            STEP 3 - Collect from the REAL search results:
            - At least 3-5 actual job posting titles, company names, locations and their URLs
            - The most frequently requested skills across those real postings
            - Keywords that appear repeatedly in those real job descriptions
            - Any salary information found

            STEP 4 - Write a detailed research report including:
            - The exact job postings you found (title, company, location, URL)
            - Skills and keywords extracted from those real postings
            - Market demand observations

            Be very specific — include real company names, real job titles, and real URLs from your search results.
            """;

        var researchRequest = new
        {
            contents = new[]
            {
                new { role = "user", parts = new[] { new { text = researchPrompt } } }
            },
            tools = new[] { new { google_search = new { } } },
            generationConfig = new { temperature = 0.1, maxOutputTokens = 4096 }
        };

        var researchFindings = await CallGeminiAsync(apiKey, model, researchRequest);
        _logger.LogInformation("Pass 1 complete. Research: {R}", researchFindings[..Math.Min(600, researchFindings.Length)]);

        // ════════════════════════════════════════════════════════════
        // PASS 2 — ANALYSIS AGENT
        // Scores resume and extracts job sources from research
        // ════════════════════════════════════════════════════════════
        _logger.LogInformation("Agent Pass 2: Scoring resume against real market data...");

        var analysisPrompt = $$$"""
            You are an expert ATS resume analyst. Analyze this resume against the real job market research below.

            RESUME:
            {{{resumeText}}}

            REAL JOB MARKET RESEARCH (from live Google searches — includes real job postings):
            {{{researchFindings}}}

            Return ONLY this exact JSON — no markdown, no code blocks, no extra text:
            {
              "ats_score": <integer 0-100>,
              "job_role": "<target job role identified>",
              "experience_level": "<Junior / Mid-Level / Senior>",
              "overall_feedback": "<2-3 sentences evaluating candidate vs current market>",
              "market_insights": "<2 sentences about what the real job market demands right now for this role>",
              "strengths": ["<strength1>", "<strength2>", "<strength3>"],
              "weaknesses": ["<weakness1>", "<weakness2>", "<weakness3>"],
              "suggestions": ["<actionable suggestion based on real JDs>", "<suggestion2>", "<suggestion3>", "<suggestion4>"],
              "missing_keywords": ["<keyword from real job postings not in resume>", "<keyword2>", "<keyword3>", "<keyword4>", "<keyword5>"],
              "formatting_feedback": "<1-2 sentences about ATS formatting>",
              "job_sources": [
                {
                  "title": "<exact job title from real posting found in search>",
                  "company": "<real company name>",
                  "location": "<city or Remote>",
                  "url": "<actual URL of the job posting>"
                },
                {
                  "title": "<job title 2>",
                  "company": "<company 2>",
                  "location": "<location 2>",
                  "url": "<url 2>"
                },
                {
                  "title": "<job title 3>",
                  "company": "<company 3>",
                  "location": "<location 3>",
                  "url": "<url 3>"
                }
              ]
            }

            IMPORTANT: The job_sources must be REAL job postings found in the search results above — real titles, real companies, real URLs. Do not make them up.
            """;

        var analysisRequest = new
        {
            contents = new[]
            {
                new { role = "user", parts = new[] { new { text = analysisPrompt } } }
            },
            generationConfig = new { temperature = 0.1, maxOutputTokens = 4096 }
        };

        var analysisRaw = await CallGeminiAsync(apiKey, model, analysisRequest);
        _logger.LogInformation("Pass 2 complete. Parsing output...");

        var content = analysisRaw
            .Replace("```json", "")
            .Replace("```", "")
            .Trim();

        var start = content.IndexOf('{');
        var end = content.LastIndexOf('}');
        if (start >= 0 && end > start)
            content = content[start..(end + 1)];

        _logger.LogInformation("Final JSON: {C}", content);

        try
        {
            return JsonSerializer.Deserialize<ResumeAnalysisResultDto>(content)
                ?? throw new Exception("Deserialization returned null.");
        }
        catch (Exception ex)
        {
            _logger.LogError("Deserialization failed. Raw: {C}", content);
            throw new Exception($"Failed to parse agent response: {ex.Message}");
        }
    }

    private async Task<string> CallGeminiAsync(string apiKey, string model, object requestBody)
    {
        var url = $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}";
        var json = JsonSerializer.Serialize(requestBody);

        var request = new HttpRequestMessage(HttpMethod.Post, url);
        request.Content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await _httpClient.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync();
            _logger.LogError("Gemini API error: {Error}", error);
            throw new Exception($"Gemini API call failed: {error}");
        }

        var responseBody = await response.Content.ReadAsStringAsync();
        var parsed = JsonDocument.Parse(responseBody);
        var candidates = parsed.RootElement.GetProperty("candidates");
        var parts = candidates[0].GetProperty("content").GetProperty("parts");

        var sb = new StringBuilder();
        foreach (var part in parts.EnumerateArray())
        {
            if (part.TryGetProperty("text", out var textProp))
            {
                var text = textProp.GetString() ?? "";
                if (!string.IsNullOrWhiteSpace(text))
                    sb.AppendLine(text);
            }
        }

        return sb.ToString().Trim();
    }
}
