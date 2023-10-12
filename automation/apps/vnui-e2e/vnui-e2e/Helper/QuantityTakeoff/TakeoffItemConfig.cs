namespace vnui_e2e.Helper.TakeoffManager
{
  public class TakeoffItemConfig
  {
    public Dictionary<string, List<string>> ItemTypeQuantitiesMapping = new Dictionary<string, List<string>>()
    {
      {
        "Window", new List<string>
        {
          "count",
          "width",
          "height",
          "perimeter",
          "elementSurfaceArea"
        }
      }
      // Add more mappings as needed
    };

    public Dictionary<string, List<string>> AnnotationTypeQuantitiesMapping = new Dictionary<string, List<string>>()
    {
      {
        "Count", new List<string>
        {
          "count",
          "holeCount"
        }
      },
      {
        "Length", new List<string>
        {
          "length",
          "width",
          "height",
          "verticalMullions",
          "horizontalMullions"
        }
      },
      {
        "Area", new List<string>
        {
          "bottomSurfaceArea",
          "topSurfaceArea",
          "endsSurfaceArea",
          "netReferenceSideSurfaceArea",
          "netOppositeReferenceSideSurfaceArea",
          "referenceSideOpeningSurfaceArea",
          "oppositeReferenceSideOpeningSurfaceArea",
          "perimeter",
          "edgePerimeter",
          "netBottomSurfaceArea",
          "netTopSurfaceArea",
          "edgeSurfaceArea",
          "holePerimeter",
          "holeSurfaceArea",
          "referenceSideSurfaceArea",
          "oppositeReferenceSideSurfaceArea",
          "verticalSurfaceArea",
          "elementSurfaceArea",
          "surfaceArea",
          "floorSurfaceArea",
          "treadSurfaceArea",
          "sideSurfaceArea"
        }
      }
    };
  }
}
