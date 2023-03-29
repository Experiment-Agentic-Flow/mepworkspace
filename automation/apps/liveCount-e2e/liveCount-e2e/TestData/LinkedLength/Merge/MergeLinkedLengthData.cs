
namespace liveCount_e2e.TestData.LinkedLength.Merge
{
  internal class MergeLinkedLengthData
  {
    public string TotalLengthMergeOneSegment { get; set; }
    public string TotalLengthMergeUnlinked { get; set; }
    public string TotalLengthCancelMergeLinked { get; set; }
    public string TotalCountMergeOneSegment { get; set; }
    public string TotalLengthCancelMergeUnlinked { get; set; }
    public string TotalSegmentsMergeOneSegment { get; set; }
    public string TotalCountCancelMerge { get; set; }
    public string TotalSegmentsCancelMerge { get; set; }

    public static MergeLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new MergeLinkedLengthData
      {
        // Scenario: Merge 1 segment linked and unlinked length annotation groups
        TotalLengthMergeOneSegment = "8.8 ft",
        // Scenario: Cancel Merge Group 1 - Unlinked
        TotalLengthCancelMergeUnlinked = "3.47 ft",
        // Scenario: Cancel Merge Group 2 - Linked
        TotalLengthCancelMergeLinked = "5.33 ft",
      };
    }
    public static MergeLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new MergeLinkedLengthData
      {
        // Scenario: Merge 1 segment linked and unlinked length annotation groups
        TotalLengthMergeOneSegment = "13.97 m",
        // Scenario: Cancel Merge Group 1 - Unlinked
        TotalLengthCancelMergeUnlinked = "5.5 m",
        // Scenario: Cancel Merge Group 2 - Linked
        TotalLengthCancelMergeLinked = "8.47 m",
      };
    }

    public static MergeLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new MergeLinkedLengthData
      {
        // Scenario: Merge 1 segment linked and unlinked length annotation groups
        TotalCountMergeOneSegment = "4 of 4",
        TotalSegmentsMergeOneSegment = "2 of 3",
        // Scenario: Cancel Merge - Linked / Unlinked
        TotalCountCancelMerge = "2 of 2",
        TotalSegmentsCancelMerge = "1 of 1",
      };
    }
  }
}
