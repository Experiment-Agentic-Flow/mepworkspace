
namespace liveCount_e2e.TestData.Dimension
{
  internal class DimensionDrawData
  {
    public string AnnotationType { get; set; }
    public string DefaultTotalLength { get; set; }
    public string PolarModeTotalLength { get; set; }
    public string MoveTotalLength { get; set; }

    public static DimensionDrawData GetAnnotationPropertiesImperialDimension()
    {
      return new DimensionDrawData
      {
        DefaultTotalLength = "6.13 ft",
        PolarModeTotalLength = "8.67 ft",
        MoveTotalLength = "6.75 ft",
      };
    }

    public static DimensionDrawData GetAnnotationPropertiesMetriclDimension()
    {
      return new DimensionDrawData
      {
        DefaultTotalLength = "9.74 m",
        PolarModeTotalLength = "13.77 m",
        MoveTotalLength = "10.72 m",
      };
    }

    public static DimensionDrawData GetAnnotationPropertiesGeneralImperialMetricDimension()
    {
      return new DimensionDrawData
      {
        AnnotationType = "Dimension",
      };
    }
  }
}
