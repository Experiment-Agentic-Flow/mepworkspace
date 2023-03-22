
namespace liveCount_e2e.TestData.LinkedLength.BasicDraw
{
  internal class BasicDrawLinkedLengthData
  {
    public string TotalLengthDrawOneSegment { get; set; }
    public string TotalLengthDrawThreeSegments { get; set; }
    public string AnnotationType { get; set; }
    public string LinkedState { get; set; }
    public string TotalCountDrawOneSegment { get; set; }
    public string TotalSegmentsDrawOneSegment { get; set; }
    public string TotalCountDrawThreeSegments { get; set; }
    public string TotalSegmentsDrawThreeSegments { get; set; }

    public static BasicDrawLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new BasicDrawLinkedLengthData
      {
        TotalLengthDrawOneSegment = "13.55 ft",
        TotalLengthDrawThreeSegments = "13.75 ft",
      };
    }

    public static BasicDrawLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new BasicDrawLinkedLengthData
      {
        TotalLengthDrawOneSegment = "21.52 m",
        TotalLengthDrawThreeSegments = "21.82 m",
      };
    }

    public static BasicDrawLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new BasicDrawLinkedLengthData
      {
        AnnotationType = "Length",
        LinkedState = "Linked",
        // Scenario : Draw a 1 segment linked length annotation using default layer and style
        TotalCountDrawOneSegment = "2 of 2",
        TotalSegmentsDrawOneSegment = "1 of 1",
        // Scenario : Draw a 3 segment linked length annotation using default layer and style
        TotalCountDrawThreeSegments = "4 of 4",
        TotalSegmentsDrawThreeSegments = "3 of 3",
      };
    }
  }
}
