using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasAnnotationHelper
  {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffAnnotationPage _canvasAnnotationPage;

    public CanvasAnnotationHelper(WebDriverManager WebDriverManager) 
    {
      _webDriverManager = WebDriverManager;
      _canvasAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void MoveMouseToXYCoordsLeftClick(int start, int end)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(_canvasAnnotationPage.AnnotationCanvas, start, end).Click().Perform();
    }

    public void MoveMouseToXYCoordsClick(Points[] points)
    {
      foreach (var point in points)
      {
        Actions actions = new Actions(_webDriverManager.WebDriver);
          actions.MoveToElement(_canvasAnnotationPage.AnnotationCanvas, point.X, point.Y).Click().Perform();
      }
    }

    public void ClickAndDragMouseFromOneLocationToAnother(Points start, Points end)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(_canvasAnnotationPage.AnnotationCanvas, start.X, start.Y).ClickAndHold().Perform();
      actions.MoveToElement(_canvasAnnotationPage.AnnotationCanvas, end.X, end.Y).Perform();
      actions.SendKeys(Keys.Enter);
    }

  }
}
