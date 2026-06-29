using ResumeAnalyzerAgent.API.DTOs;

namespace ResumeAnalyzerAgent.API.Services;

public interface IGeminiAnalysisService
{
    Task<ResumeAnalysisResultDto> AnalyzeResumeAsync(string resumeText);
}
