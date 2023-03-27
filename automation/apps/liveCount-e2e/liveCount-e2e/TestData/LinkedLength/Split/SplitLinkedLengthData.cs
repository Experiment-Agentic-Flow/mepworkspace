
  internal class SplitLinkedLengthData
  {
    public string TotalLengthDrawSplitOnLinkedPointGroup1 { get; set; }
    public string TotalLengthDrawSplitOnLinkedPointGroup2 { get; set; }
    public string TotalLengthDrawSplitOnLinkedSegmentGroup1 { get; set; }
    public string TotalLengthDrawSplitOnLinkedSegmentGroup2 { get; set; }
    public string TotalCountDrawSplitOnLinkedPoint { get; set; }
    public string TotalSegmentsDrawSplitOnLinkedPoint { get; set; }
    public string TotalCountDrawSplitOnLinkedSegment { get; set; }
    public string TotalSegmentsDrawSplitOnLinkedSegment { get; set; }

    public static SplitLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new SplitLinkedLengthData
      {
        // Scenario : Split Linked 3 segment length annotation on interior point
        TotalLengthDrawSplitOnLinkedPointGroup1 = "4.91 ft",
        TotalLengthDrawSplitOnLinkedPointGroup2 = "2.67 ft",
        // Scenario : Split Linked 3 segment length annotation on segment
        TotalLengthDrawSplitOnLinkedSegmentGroup1 = "2.24 ft",
        TotalLengthDrawSplitOnLinkedSegmentGroup2 = "5.34 ft",
      };
    }

    public static SplitLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new SplitLinkedLengthData
      {
        // Scenario : Split Linked 3 segment length annotation on interior point
        TotalLengthDrawSplitOnLinkedPointGroup1 = "7.79 m",
        TotalLengthDrawSplitOnLinkedPointGroup2 = "4.23 m",
        // Scenario : Split Linked 3 segment length annotation on segment
        TotalLengthDrawSplitOnLinkedSegmentGroup1 = "3.56 m",
        TotalLengthDrawSplitOnLinkedSegmentGroup2 = "8.46 m",
      };
    }

    public static SplitLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new SplitLinkedLengthData
      {
        // Scenario : Split Linked 3 segment length annotation on interior point 
        TotalCountDrawSplitOnLinkedPoint = "2 of 2",
        TotalSegmentsDrawSplitOnLinkedPoint = "1 of 1",
        // Scenario: Split Linked 3 segment length annotation on segment 
        TotalCountDrawSplitOnLinkedSegment = "3 of 3",
        TotalSegmentsDrawSplitOnLinkedSegment = "2 of 2",
      };
    }
  }

