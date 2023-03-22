
namespace liveCount_e2e.TestData.LinkedLength.MultiPage
{
  internal class MultiPageLinkedLengthData
  {
    public string TotalCount { get; set; }
    public string TotalLength { get; set; }
    public string TotalSegments { get; set; }

    public static MultiPageLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new MultiPageLinkedLengthData
      {
        TotalLength = "31.22 ft",
      };
    }
    public static MultiPageLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new MultiPageLinkedLengthData
      {
        TotalLength = "49.58 m",
      };
    }

    public static MultiPageLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new MultiPageLinkedLengthData
      {
        // Scenario : Basic MultiPage Length Run across 2 drawings
        TotalCount = "5 of 5",
        TotalSegments = "3 of 3",
      };
    }
  }
}
