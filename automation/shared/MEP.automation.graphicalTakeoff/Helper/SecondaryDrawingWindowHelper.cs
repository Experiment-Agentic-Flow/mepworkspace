using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class SecondaryDrawingWindowHelper
  {
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public SecondaryDrawingWindowHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasDrawingDropdownPage = new CanvasDrawingDropdownPage(webDriverManager);
      _canvasLeftHandNavigationToolbarPage = new CanvasLeftHandNavigationToolbarPage(webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
    }

    public void CloseOpenSecondaryDrawingTabs()
    {
      var browserTabs = _webDriverManager.WebDriver.WindowHandles;
      if (browserTabs.Count > 1)
      {
        _webDriverManager.WebDriver.SwitchTo().Window(browserTabs[1]);
        _webDriverManager.WebDriver.Close();
        _webDriverManager.WebDriver.SwitchTo().Window(browserTabs[0]);
      }
    }

    public void LaunchSecondaryDrawingWindowByIndexFromCanvasDrawingDropdown()
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _waitHelper.PowerNap("medium");
      _canvasDrawingDropdownPage.ClickDrawingDropdownSecondaryDrawingWindowButton();
    }

    public void LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(int index)
    {
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      _canvasLeftHandNavigationToolbarPage.ClickSecondaryDrawingWindowButton(index);
    }

    public void SwitchToSecondaryDrawingWindowTab(int index)
    {
      var browserTabs = _webDriverManager.WebDriver.WindowHandles;
      _webDriverManager.WebDriver.SwitchTo().Window(browserTabs[index]);
    }
  }
}
