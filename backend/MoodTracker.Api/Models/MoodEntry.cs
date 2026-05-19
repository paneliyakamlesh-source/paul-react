using System.ComponentModel.DataAnnotations;

namespace MoodTracker.Api.Models;

public class MoodEntry
{
    public int Id { get; set; }

    [Required]
    [RegularExpression("^(happy|excited|neutral|sad|angry)$",
        ErrorMessage = "Mood must be one of: happy, excited, neutral, sad, angry.")]
    public string Mood { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }

    [MaxLength(500)]
    public string? Note { get; set; }
}

public class CreateMoodEntryDto
{
    [Required]
    [RegularExpression("^(happy|excited|neutral|sad|angry)$",
        ErrorMessage = "Mood must be one of: happy, excited, neutral, sad, angry.")]
    public string Mood { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Note { get; set; }
}
