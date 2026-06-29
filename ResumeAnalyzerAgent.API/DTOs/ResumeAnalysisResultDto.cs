namespace ResumeAnalyzerAgent.API.DTOs;

public class JobSourceDto
{
    public string title { get; set; } = string.Empty;
    public string company { get; set; } = string.Empty;
    public string location { get; set; } = string.Empty;
    public string url { get; set; } = string.Empty;
}

public class ResumeAnalysisResultDto
{
    public int ats_score { get; set; }
    public string job_role { get; set; } = string.Empty;
    public string experience_level { get; set; } = string.Empty;
    public string overall_feedback { get; set; } = string.Empty;
    public string market_insights { get; set; } = string.Empty;
    public List<string> strengths { get; set; } = new();
    public List<string> weaknesses { get; set; } = new();
    public List<string> suggestions { get; set; } = new();
    public List<string> missing_keywords { get; set; } = new();
    public string formatting_feedback { get; set; } = string.Empty;
    public List<JobSourceDto> job_sources { get; set; } = new();
}
