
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
      return new LinkedAreaDrawData
      {
        Area = "53.97 ft",
        Perimeter = "29.87 ft",
      };
    }

    public static LinkedAreaDrawData GetAnnotationPropertiesMetriclLinkedArea()
    {
      return new LinkedAreaDrawData
      {
        Area = "136.02 m",
        Perimeter = "47.41 m",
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
