
namespace liveCount_e2e.TestData.LinkedLength.InsertPoint
{
  internal class InsertPointLinkedLengthData
  {
    public string TotalCount { get; set; }
    public string TotalLength { get; set; }
    public string TotalSegments { get; set; }

    public static InsertPointLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new InsertPointLinkedLengthData
      {
        TotalLength = "8.81 ft",
      };
    }
    public static InsertPointLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new InsertPointLinkedLengthData
      {
        TotalLength = "13.96 m",
      };
    }

    public static InsertPointLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new InsertPointLinkedLengthData
      {
        // Scenario : Insert point to 3 segment run
        TotalCount = "5 of 5",
        TotalSegments = "4 of 4",
      };
    }
  }
}
