
namespace liveCount_e2e.TestData.LinkedLength.DisconnectedTakeoff
{
  internal class DisconnectedTakeoffData
  {
    public string TotalCount { get; set; }
    public string TotalLength { get; set; }
    public string TotalSegments { get; set; }

    public static DisconnectedTakeoffData GetAnnotationImperialLinkedLength()
    {
      return new DisconnectedTakeoffData
      {
        TotalLength = "5.42 ft",
      };
    }
    public static DisconnectedTakeoffData GetAnnotationMetriclLinkedLength()
    {
      return new DisconnectedTakeoffData
      {
        TotalLength = "8.6 m",
      };
    }

    public static DisconnectedTakeoffData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new DisconnectedTakeoffData
      {
        // Scenario : Draw a 2 segment disconnected linked length annotation
        TotalCount = "4 of 4",
        TotalSegments = "1 of 3",
      };
    }
  }
}
