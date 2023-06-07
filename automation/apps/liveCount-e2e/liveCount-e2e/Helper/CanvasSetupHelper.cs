using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.settings.Helper;

namespace liveCount_e2e.Helper
{
  public class CanvasSetupHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;
  

    public CanvasSetupHelper(WebDriverManager webDriverManager)
  
    {
      _webDriverManager = webDriverManager;
      _canvasLayerHelper = new CanvasLayerHelper(webDriverManager);
      _canvasLeftHandNavigationToolbarPage = new CanvasLeftHandNavigationToolbarPage(webDriverManager);
      _headerPage = new HeaderPage(webDriverManager); 
      _leftHandNavigationPanelPage = new LeftHandNavigationPanelPage(webDriverManager);
      _settingsStyleHelper = new SettingsStyleHelper(webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
    }

    public void LaunchCanvasSetActualSize()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }


    public void LaunchCanvasSetFitToWindow()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
    }


    public void CreateCustomLayerWithStyleSetActiveOnCanvas()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _waitHelper.PowerNap();
    }
  }
}
