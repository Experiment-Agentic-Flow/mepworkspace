
  internal class AddersLinkedLengthData
  {
    public string Adders { get; set; }
    public string TotalCount { get; set; }
    public string TotalLength { get; set; }
    public string TotalLengthUpdated { get; set; }
    public string TotalSegments { get; set; }

  public static AddersLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new AddersLinkedLengthData
      {
        // Scenario : Draw unlinked 3 segment run with adders
        Adders = "10.5",
        TotalLength = "38.92 ft",
        TotalLengthUpdated = "138.92 ft",
      };
    }
    public static AddersLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new AddersLinkedLengthData
      {
        // Scenario : Draw unlinked 3 segment run with adders
        Adders = "33.33",
        TotalLength = "95.1 m",
        TotalLengthUpdated = "229.54 m",
      };
    }

    public static AddersLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new AddersLinkedLengthData
      {
        TotalCount = "4 of 4",
        TotalSegments = "3 of 3",
      };
    }
  }

