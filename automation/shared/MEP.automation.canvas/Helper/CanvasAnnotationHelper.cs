using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasAnnotationHelper
  {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;

    public CanvasAnnotationHelper(WebDriverManager WebDriverManager) 
    {
      _webDriverManager = WebDriverManager;
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void MoveMouseToXYCoordsLeftClick(int start, int end)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, start, end).Click().Perform();
    }

    public void MoveMouseToXYCoordsClick(Point[] points)
    {
      foreach (var point in points)
      {
        Actions actions = new Actions(_webDriverManager.WebDriver);
          actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, point.X, point.Y).Click().Perform();
      }
    }

    public void ClickAndDragMouseFromOneLocationToAnother(Point start, Point end)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
       actions.MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, start.X, start.Y).ClickAndHold()
         .MoveToElement(_graphicalTakeoffAnnotationPage.annotationCanvas, end.X, end.Y).Release().Perform();
    }
  }
}
