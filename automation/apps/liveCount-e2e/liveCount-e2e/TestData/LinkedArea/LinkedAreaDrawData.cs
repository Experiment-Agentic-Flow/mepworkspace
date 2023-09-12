
namespace liveCount_e2e.TestData.LinkedArea
{
  internal class LinkedAreaDrawData
  {
    public string AnnotationType { get; set; }
    public string LinkedState { get; set; }
    public string Area { get; set; }
    public string MovedAnnotationArea { get; set; }
    public string Perimeter { get; set; }
    public string MovedAnnotationPerimeter { get; set; }

    public static LinkedAreaDrawData GetAnnotationPropertiesImperialLinkedArea()
    {
      return new LinkedAreaDrawData
      {
        Area = "53.97 ft",
        MovedAnnotationArea = "62.19 ft",
        Perimeter = "29.87 ft",
        MovedAnnotationPerimeter = "31.93 ft",
      };
    }

    public static LinkedAreaDrawData GetAnnotationPropertiesMetriclLinkedArea()
    {
      return new LinkedAreaDrawData
      {
        Area = "136.02 m",
        MovedAnnotationArea = "156.72 m",
        Perimeter = "47.41 m",
        MovedAnnotationPerimeter = "50.69 m",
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
