using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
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

    public void DrawAnyBasicAnnotation(string annotationType, string drawType, int[] xyCoords)
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar(annotationType);

      switch (drawType)
      {
        case "Click":
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
        break;

        case "ClickAndDrag":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
        break;

        default:
          Console.WriteLine("Draw Type is invalid !!!" + drawType);
        break;
      }
    }
    public void EndRunViaEnterKey()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions
        .KeyDown(Keys.Enter)
        .Perform();
    }
  }
}
