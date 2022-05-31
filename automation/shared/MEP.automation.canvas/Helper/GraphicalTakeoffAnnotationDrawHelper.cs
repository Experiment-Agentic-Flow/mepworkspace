using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using System;

namespace MEP.automation.graphicalTakeoff.Helper
{
    public class GraphicalTakeoffAnnotationDrawHelper
    {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffAnnotationPage _canvasAnnotationToolbarPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    public GraphicalTakeoffAnnotationDrawHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationToolbarPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
    }

    public void DrawAnyBasicAnnotation(string annotationType, string drawType, Points[] points)
    {
      _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar(annotationType);

      switch (drawType)
      {
        case "click":
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(points);
        break;

        case "clickAndDrag":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(points[0], points[1]);
        break;

        default:
          Console.WriteLine("Draw Type is invalid !!!" + drawType);
        break;
      }
    }
  }
}
