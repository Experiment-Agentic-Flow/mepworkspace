
namespace liveCount_e2e.TestData.LinkedLength.BasicDraw
{
  internal class BasicDrawData
  {
    public string TotalLengthDrawOneSegment { get; set; }
    public string TotalLengthDrawThreeSegments { get; set; }
    public string AnnotationType { get; set; }
    public string LinkedState { get; set; }
    public string TotalCountDrawOneSegment { get; set; }
    public string TotalSegmentsDrawOneSegment { get; set; }
    public string TotalCountDrawThreeSegments { get; set; }
    public string TotalSegmentsThreeSegments { get; set; }

    public static BasicDrawData GetAnnotationImperialLinkedLength()
    {
      return new BasicDrawData
      {
        TotalLengthDrawOneSegment = "13.55 ft",
        TotalLengthDrawThreeSegments = "13.75 ft",
      };
    }

    public static BasicDrawData GetAnnotationMetriclLinkedLength()
    {
      return new BasicDrawData
      {
        TotalLengthDrawOneSegment = "21.52 m",
        TotalLengthDrawThreeSegments = "21.82 m",
      };
    }

    public static BasicDrawData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new BasicDrawData
      {
        AnnotationType = "Length",
        LinkedState = "Linked",
        // Scenario : Draw a 1 segment linked length annotation using default layer and style
        TotalCountDrawOneSegment = "2 of 2",
        TotalSegmentsDrawOneSegment = "1 of 1",
        // Scenario : Draw a 3 segment linked length annotation using default layer and style
        TotalCountDrawThreeSegments = "4 of 4",
        TotalSegmentsThreeSegments = "3 of 3",
      };
    }
  }
}
