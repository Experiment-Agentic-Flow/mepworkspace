using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using MEP.automation.settings.Helper;

namespace liveCount_e2e.Helper
{
  public class ArrowHelper
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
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

    public ArrowHelper
      (
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        CanvasAnnotationHelper canvasAnnotationHelper,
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
      _canvasAnnotationHelper = canvasAnnotationHelper;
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

    public void DrawArrowAnnotationOnLayerStyle(string styleType)
    {
      if (styleType == "default")
      {
        DrawBasicArrowAnnotation();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawBasicArrowAnnotation();
      }
    }

    public void DrawArrowAnnotationWithPolarMode()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _userSettingsHelper.ClickAngleIntervalOptionIfNotAlreadySelected("90°");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawArrowAnnotationOnLayerStyle("custom");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    }

    public void DrawBasicArrowAnnotation()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 85) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Arrow", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void UpdateArrowAnnotationStyleProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.SetFillColorPink();
      _graphicalTakeoffAnnotationSidePanelHelper.SetOutlineColorPurple();
      _graphicalTakeoffAnnotationSidePanelHelper.SetLinePattern("Dashed");
      _graphicalTakeoffAnnotationSidePanelHelper.SetStrokeWidth("15");
      _graphicalTakeoffAnnotationSidePanelHelper.SetPointTransparency(50);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }
  }
}
