
namespace liveCount_e2e.TestData.LinkedArea
{
  internal class LinkedAreaDrawData
  {
    public string AnnotationType { get; set; }
    public string LinkedState { get; set; }
    public string Area { get; set; }
    public string Perimeter { get; set; }

    public static LinkedAreaDrawData GetAnnotationPropertiesImperialLinkedArea()
    {
      {
        var imperialData = GetAnnotationPropertiesGeneralImperialMetricLinkedArea();
        imperialData.Area = "131.77 ft";
        imperialData.Perimeter = "46.67 ft";
        return imperialData;
      };
    }

    public static LinkedAreaDrawData GetAnnotationPropertiesMetriclLinkedArea()
    {
      {
        var metricData = GetAnnotationPropertiesGeneralImperialMetricLinkedArea();
        metricData.Area = "332.08 m";
        metricData.Perimeter = "74.08 m";
        return metricData;
      };
    }
    

    public static LinkedAreaDrawData GetAnnotationPropertiesGeneralImperialMetricLinkedArea()
    {
      return new LinkedAreaDrawData
      {
        AnnotationType = "Area",
        LinkedState = "Linked",
      };
    }
  }
}
