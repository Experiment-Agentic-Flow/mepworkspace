
namespace liveCount_e2e.TestData.LinkedLength.AddToRun
{
  internal class AddToRunLinkedLengthData
  {
    public string TotalCount { get; set; }
    public string TotalLength { get; set; }
    public string TotalSegments { get; set; }

    public static AddToRunLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new AddToRunLinkedLengthData
      {
        // Scenario : Add 1 segment to existing 3 segment run
        TotalLength = "13.17 ft",
      };
    }
    public static AddToRunLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new AddToRunLinkedLengthData
      {
        // Scenario : Add 1 segment to existing 3 segment run
        TotalLength = "20.91 m",
      };
    }

    public static AddToRunLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new AddToRunLinkedLengthData
      {
        TotalCount = "5 of 5",
        TotalSegments = "4 of 4",
      };
    }
  }
}

