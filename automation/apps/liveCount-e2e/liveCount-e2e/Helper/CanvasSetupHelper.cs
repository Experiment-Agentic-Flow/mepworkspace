using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;

namespace liveCount_e2e.Helper
{
  public class CanvasSetupHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public CanvasSetupHelper(WebDriverManager webDriverManager)
  
    {
      _canvasLeftHandNavigationToolbarPage = new CanvasLeftHandNavigationToolbarPage(webDriverManager);
      _leftHandNavigationPanelPage = new LeftHandNavigationPanelPage(webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
      _webDriverManager = webDriverManager;
    }

    public void LaunchCanvasSetActualSize()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }
  }
}
