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
  public class HighlighterHelper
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

    public HighlighterHelper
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

    public void DrawBasicLineHighlighter()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(300, 85) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("LineHighlighter", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawLineHighlighterOnLayerStyle(string styleType)
    {
      if (styleType == "default")
      {
        DrawBasicLineHighlighter();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawBasicLineHighlighter();
      }
    }

    public void DrawLineHighlighterWithPolarMode()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 70), new(210, 250), new(85, 260) };
      PointCoords[] fivePointDrawCoordsPolar = { new(85, 85), new(100, 100), new(150, 100), new(200, 100), new(250, 100) };
      PointCoords[] lastManualCountPoint = { new(250, 85) };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _userSettingsHelper.ClickAngleIntervalOptionIfNotAlreadySelected("90°");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawLineHighlighterOnLayerStyle("custom");
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    }

    public void UpdateHighlighterStyleProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.SetHighlighterColorBlue();
      _graphicalTakeoffAnnotationSidePanelHelper.SetHighlighterWidth("30");
      _graphicalTakeoffAnnotationSidePanelPage.MoveHighlighterTransparencySlider(35);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }
  }
}
