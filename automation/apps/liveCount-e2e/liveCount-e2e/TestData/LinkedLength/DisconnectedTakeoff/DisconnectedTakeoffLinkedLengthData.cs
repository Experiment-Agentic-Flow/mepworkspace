
namespace liveCount_e2e.TestData.LinkedLength.DisconnectedTakeoff
{
  internal class DisconnectedTakeoffLinkedLengthData
  {
    public string TotalCount { get; set; }
    public string TotalLength { get; set; }
    public string TotalSegments { get; set; }

    public static DisconnectedTakeoffLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new DisconnectedTakeoffLinkedLengthData
      {
        TotalLength = "3.47 ft",
      };
    }
    public static DisconnectedTakeoffLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new DisconnectedTakeoffLinkedLengthData
      {
        TotalLength = "5.5 m",
      };
    }

    public static DisconnectedTakeoffLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new DisconnectedTakeoffLinkedLengthData
      {
        // Scenario : Draw a 2 segment disconnected linked length annotation
        TotalCount = "4 of 4",
        TotalSegments = "1 of 3",
      };
    }
  }
}
