using Microsoft.AspNetCore.Mvc;
using ResumeAnalyzerAgent.API.Services;

namespace ResumeAnalyzerAgent.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ResumeController : ControllerBase
{
    private readonly IResumeParsingService _parsingService;
    private readonly IGeminiAnalysisService _analysisService;

    public ResumeController(IResumeParsingService parsingService, IGeminiAnalysisService analysisService)
    {
        _parsingService = parsingService;
        _analysisService = analysisService;
    }

    [HttpPost("analyze")]
    public async Task<IActionResult> Analyze(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "Please upload a resume file." });

        var extension = Path.GetExtension(file.FileName).ToLower();
        if (extension != ".pdf" && extension != ".docx")
            return BadRequest(new { message = "Only PDF and DOCX files are supported." });

        try
        {
            var resumeText = await _parsingService.ExtractTextAsync(file);
            if (string.IsNullOrWhiteSpace(resumeText))
                return BadRequest(new { message = "Could not extract text. Ensure the file is not a scanned image." });

            var result = await _analysisService.AnalyzeResumeAsync(resumeText);
            return Ok(result);
        }
        catch (NotSupportedException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = $"Analysis failed: {ex.Message}" });
        }
    }
}
