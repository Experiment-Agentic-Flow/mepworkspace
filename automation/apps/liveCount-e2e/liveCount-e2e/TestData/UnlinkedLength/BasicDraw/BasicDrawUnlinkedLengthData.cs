namespace liveCount_e2e.TestData.UnlinkedLength.BasicDraw
{
  internal class BasicDrawUnlinkedLengthData
  {
    public string AnnotationType { get; set; }
    public string LinkedState { get; set; }
    public string TotalCountDrawOneSegment { get; set; }
    public string TotalCountDrawThreeSegments { get; set; }
    public string TotalLengthDrawOneSegment { get; set; }
    public string TotalLengthDrawThreeSegments { get; set; }
    public string TotalSegmentsDrawOneSegment { get; set; }
    public string TotalSegmentsDrawThreeSegments { get; set; }

    public static BasicDrawUnlinkedLengthData GetAnnotationGeneralImperialMetricUnlinkedLength()
    {
      return new BasicDrawUnlinkedLengthData
      {
        AnnotationType = "Length",
        LinkedState = "Unlinked",
        // Scenario : Draw a 1 segment unlinked length annotation using default layer and style
        TotalCountDrawOneSegment = "2 of 2",
        TotalSegmentsDrawOneSegment = "1 of 1",
        // Scenario : Draw a 3 segment unlinked length annotation using default layer and style
        TotalCountDrawThreeSegments = "4 of 4",
        TotalSegmentsDrawThreeSegments = "3 of 3",
      };
    }

    public static BasicDrawUnlinkedLengthData GetAnnotationImperialUnLinkedLength()
    {
      return new BasicDrawUnlinkedLengthData
      {
        // Scenario : Draw a 1 segment unlinked length annotation using default layer and style
        TotalLengthDrawOneSegment = "8.67 ft",
        // Scenario : Draw a 3 segment unlinked length annotation using default layer and style
        TotalLengthDrawThreeSegments = "8.8 ft",
      };
    }

    public static BasicDrawUnlinkedLengthData GetAnnotationMetriclUnLinkedLength()
    {
      return new BasicDrawUnlinkedLengthData
      {
        // Scenario : Draw a 1 segment unlinked length annotation using default layer and style
        TotalLengthDrawOneSegment = "13.77 m",
        // Scenario : Draw a 3 segment unlinked length annotation using default layer and style
        TotalLengthDrawThreeSegments = "13.97 m",
      };
    }
  }
}
