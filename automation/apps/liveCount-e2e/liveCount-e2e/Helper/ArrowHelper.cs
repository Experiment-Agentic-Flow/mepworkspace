using liveCount_e2e.Pages.Header;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using System.Threading;

namespace liveCount_e2e.Helper
{
  public class ArrowHelper
  {
    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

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
        WaitHelper waitHelper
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
    }

    #endregion Constructor

    public void DrawBasicArrowAnnotation()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(85, 200) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("Arrow", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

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
      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawArrowAnnotationOnLayerStyle("custom");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    // PowerNap code lines are added temporarily until task HON-30325 is resolved.
    public void UpdateArrowAnnotationStyleProperties()
    {
      RectangleCoords selectRecArrowCoords = new(50, 50, 150, 250);

      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(selectRecArrowCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.SetFillColorPink();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SetOutlineColorPurple();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SetLinePattern("Dashed");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SetStrokeWidth("15");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.MoveSidePanelTransparencySlider(50);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }
  }
}
