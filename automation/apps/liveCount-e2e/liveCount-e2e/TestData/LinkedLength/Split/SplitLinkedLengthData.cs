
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
        TotalLengthDrawSplitOnLinkedPointGroup1 = "17.67 ft",
        TotalLengthDrawSplitOnLinkedPointGroup2 = "4.17 ft",
        // Scenario : Split Linked 3 segment length annotation on segment
        TotalLengthDrawSplitOnLinkedSegmentGroup1 = "3.50 ft",
        TotalLengthDrawSplitOnLinkedSegmentGroup2 = "8.34 ft",
      };
    }

    public static SplitLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new SplitLinkedLengthData
      {
        // Scenario : Split Linked 3 segment length annotation on interior point
        TotalLengthDrawSplitOnLinkedPointGroup1 = "12.17 m",
        TotalLengthDrawSplitOnLinkedPointGroup2 = "6.61 m",
        // Scenario : Split Linked 3 segment length annotation on segment
        TotalLengthDrawSplitOnLinkedSegmentGroup1 = "5.55 m",
        TotalLengthDrawSplitOnLinkedSegmentGroup2 = "13.22 m",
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

