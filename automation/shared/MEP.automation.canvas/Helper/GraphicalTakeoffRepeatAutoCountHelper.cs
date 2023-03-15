using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffRepeatAutoCountHelper
  {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private WaitHelper _waitHelper;

    public GraphicalTakeoffRepeatAutoCountHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _graphicalTakeoffAutoCountPage = new GraphicalTakeoffAutoCountPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void RepeatPrimaryAutoCountSearchToNewDrawing()
    {
      _graphicalTakeoffAutoCountPage.ClickLaunchRepeatSearchButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(0);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(1);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchButton();
    }
  }
}
