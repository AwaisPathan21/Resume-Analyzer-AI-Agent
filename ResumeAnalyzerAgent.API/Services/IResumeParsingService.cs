namespace ResumeAnalyzerAgent.API.Services;

public interface IResumeParsingService
{
    Task<string> ExtractTextAsync(IFormFile file);
}
