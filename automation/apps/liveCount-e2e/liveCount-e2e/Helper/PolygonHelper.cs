using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using System.Threading;

namespace liveCount_e2e.Helper
{
  public class PolygonHelper
  {
    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;
    private UserSettingsHelper _userSettingsHelper;

    #endregion Private Variables

    #region Constructor

    public PolygonHelper
      (
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
        HeaderPage headerPage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        UserSettingsPage userSettingsPage,
        WaitHelper waitHelper,
        UserSettingsHelper userSettingsHelper
       )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsPage = userSettingsPage;
      _waitHelper = waitHelper;
      _userSettingsHelper = userSettingsHelper;
    }

    #endregion Constructor

    public void DrawBasicPolygon()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 85), new(200, 250), new(85, 250) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Polygon", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawPolygonOnLayerStyle(string styleType)
    {
      if (styleType == "default")
      {
        DrawBasicPolygon();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawBasicPolygon();
      }
    }

    public void DrawPolygonWithPolarMode()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 70), new(210, 250), new(85, 260) };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _userSettingsHelper.Click90DegreePolarIfNotAlreadySelected();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawPolygonOnLayerStyle("default");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Polygon", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    }

    public void UpdatePolygonStyleProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.SetFillColorPink();
      _graphicalTakeoffAnnotationSidePanelHelper.SetOutlineColorPurple();
      _graphicalTakeoffAnnotationSidePanelHelper.SetLinePattern("Dashed");
      _graphicalTakeoffAnnotationSidePanelHelper.SetStrokeWidth("15");
      _graphicalTakeoffAnnotationSidePanelPage.MoveSidePanelTransparencySlider(50);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }
  }
}
