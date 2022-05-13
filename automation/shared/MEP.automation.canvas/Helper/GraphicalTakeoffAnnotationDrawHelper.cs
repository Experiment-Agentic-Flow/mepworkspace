using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using System;
using System.Collections.Generic;
using System.Text;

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

    public void DrawAnyBasicAnnotation(string annotationType, string drawType, int[] xArray, int[] yArray)
    {
      _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar(annotationType);

      switch (drawType)
      {
        case "click":
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xArray, yArray);
        break;

        case "clickAndDrag":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xArray[0], xArray[1], yArray[0], yArray[1]);
        break;

        default:
          Console.WriteLine("Draw Type is invalid !!!" + drawType);
        break;
      }
    }
  }
}
