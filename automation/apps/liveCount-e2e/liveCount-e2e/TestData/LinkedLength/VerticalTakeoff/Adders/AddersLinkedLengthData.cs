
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
        TotalLength = "32.47 ft",
        TotalLengthUpdated = "132.47 ft",
      };
    }
    public static AddersLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new AddersLinkedLengthData
      {
        // Scenario : Draw unlinked 3 segment run with adders
        Adders = "33.33",
        TotalLength = "84.86 m",
        TotalLengthUpdated = "219.3 m",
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

