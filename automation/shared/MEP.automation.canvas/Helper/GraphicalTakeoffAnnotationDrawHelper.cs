using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using System;

namespace MEP.automation.graphicalTakeoff.Helper
{
    public class GraphicalTakeoffAnnotationDrawHelper
    {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    public GraphicalTakeoffAnnotationDrawHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
    }

    public void DrawAnyBasicAnnotation(string annotationType, string drawType, Point[] points)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar(annotationType);

      switch (drawType)
      {
        case "Click":
          _canvasAnnotationHelper.MoveMouseToXYCoordsClick(points);
        break;

        case "ClickAndDrag":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(points[0], points[1]);
        break;

        default:
          Console.WriteLine("Draw Type is invalid !!!" + drawType);
        break;
      }
    }
  }
}
