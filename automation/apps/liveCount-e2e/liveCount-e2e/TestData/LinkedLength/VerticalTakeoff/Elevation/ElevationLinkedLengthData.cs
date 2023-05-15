
  internal class ElevationLinkedLengthData
  {
    public string Elevation { get; set; }
    public string TotalCount { get; set; }
    public string TotalLength { get; set; }
    public string TotalLengthUpdated { get; set; }
    public string TotalSegments { get; set; }

    public static ElevationLinkedLengthData GetAnnotationImperialLinkedLength()
    {
      return new ElevationLinkedLengthData
      {
        Elevation = "20.05",
        TotalLength = "31.52 ft",
        TotalLengthUpdated = "100.97 ft",
      };
    }
    public static ElevationLinkedLengthData GetAnnotationMetriclLinkedLength()
    {
      return new ElevationLinkedLengthData
      {
        Elevation = "-30.33",
        TotalLength = "48.53 m",
        TotalLengthUpdated = "67.65 m",
      };
    }

    public static ElevationLinkedLengthData GetAnnotationGeneralImperialMetricLinkedLength()
    {
      return new ElevationLinkedLengthData
      {
        TotalCount = "5 of 4",
        TotalSegments = "3 of 3",
      };
    }
  }

