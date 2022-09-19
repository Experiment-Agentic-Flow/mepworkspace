using MEP.automation.core;
using liveCount_e2e.Pages.DebugToolsSidePanel;
using MEP.automation.graphicalTakeoff.Helper;
using System;

namespace liveCount_e2e.Helper
{
  public class DebugToolsSidePanelHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private DebugToolsSidePanelPage _debugToolsSidePanelPage;

    static Guid id = Guid.NewGuid();
    public string takeoffId = "LCC " + id;

    public DebugToolsSidePanelHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(webDriverManager);
      _debugToolsSidePanelPage = new DebugToolsSidePanelPage(webDriverManager);
    }

    public void LaunchDebugToolsAndSetDrawMode(string takeoffMode)
    {
      _debugToolsSidePanelPage.ClickDebugToolsButton();
      _debugToolsSidePanelPage.SendKeysTakeoffIdField(takeoffId);
      _debugToolsSidePanelPage.ClickTakeoffModeDropdown();
      _debugToolsSidePanelPage.ClickSpecificRecordTakeoffModeCombobox(takeoffMode);
      _debugToolsSidePanelPage.ClickAddTakeoffButton();
      _debugToolsSidePanelPage.ClickDebugToolsButton();
    }

    public void DrawBasicLinkedAnnotation(string takeoffMode, int[] xyCoords)
    {
      LaunchDebugToolsAndSetDrawMode(takeoffMode);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }
  
  }
}
