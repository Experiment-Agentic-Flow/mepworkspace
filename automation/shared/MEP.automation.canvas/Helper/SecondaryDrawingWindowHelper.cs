using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class SecondaryDrawingWindowHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    public SecondaryDrawingWindowHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasDrawingDropdownPage = new CanvasDrawingDropdownPage(webDriverManager);
      _canvasLeftHandNavigationToolbarPage = new CanvasLeftHandNavigationToolbarPage(webDriverManager);
    }

    public void LaunchSecondaryDrawingWindowByIndexFromCanvasDrawingDropdown(int index)
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickDrawingDropdownSecondaryDrawingWindowButton(index);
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
  }
}
