using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;


namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAutoCountHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;

    public GraphicalTakeoffAutoCountHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffAutoCountPage = new GraphicalTakeoffAutoCountPage(_webDriverManager);
    }

      public void DefineAutoCountSearchAreaWithParameters(int[] xyCoords, string searchNameAutoCount)
      {
        _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
        _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount(searchNameAutoCount);

      }
    }
  }

