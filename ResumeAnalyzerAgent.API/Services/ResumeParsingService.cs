using System.Text;
using UglyToad.PdfPig;
using UglyToad.PdfPig.Content;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;

namespace ResumeAnalyzerAgent.API.Services;

public class ResumeParsingService : IResumeParsingService
{
    public async Task<string> ExtractTextAsync(IFormFile file)
    {
        var extension = Path.GetExtension(file.FileName).ToLower();
        return extension switch
        {
            ".pdf"  => await ExtractFromPdfAsync(file),
            ".docx" => await ExtractFromDocxAsync(file),
            _ => throw new NotSupportedException($"File type '{extension}' is not supported. Upload PDF or DOCX.")
        };
    }

    private async Task<string> ExtractFromPdfAsync(IFormFile file)
    {
        using var stream = new MemoryStream();
        await file.CopyToAsync(stream);
        var sb = new StringBuilder();
        using var pdf = PdfDocument.Open(stream.ToArray());
        foreach (Page page in pdf.GetPages())
            sb.AppendLine(page.Text);
        return sb.ToString().Trim();
    }

    private async Task<string> ExtractFromDocxAsync(IFormFile file)
    {
        using var stream = new MemoryStream();
        await file.CopyToAsync(stream);
        var sb = new StringBuilder();
        using var doc = WordprocessingDocument.Open(stream, false);
        var body = doc.MainDocumentPart?.Document?.Body;
        if (body == null) return string.Empty;
        foreach (var paragraph in body.Elements<Paragraph>())
            sb.AppendLine(paragraph.InnerText);
        return await Task.FromResult(sb.ToString().Trim());
    }
}
