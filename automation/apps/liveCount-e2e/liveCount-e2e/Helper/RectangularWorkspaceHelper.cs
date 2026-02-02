using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;

namespace liveCount_e2e.Helper
{
  public class RectangularWorkspaceHelper
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    #endregion Private Variables

    #region Constructor

    public RectangularWorkspaceHelper
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasLayerHelper canvasLayerHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
        GraphicalTakeoffWorkspacePage graphicalTakeoffWorkspacePage,
        GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage
       )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _graphicalTakeoffWorkspacePage = graphicalTakeoffWorkspacePage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
    }

    #endregion Constructor

    public void CalibrateExistingRectangularWorkspace(PointCoords[] selectWSCoords, PointCoords[] calibrationCoords, string distance)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceScaleDropdown();
      _graphicalTakeoffWorkspacePage.ClickCalibratedOptionSidePanel();
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCalibrateWorkspaceScaleModal();
      _graphicalTakeoffWorkspacePage.SendKeysCalibrateWorkspaceDistanceInputField(distance);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(calibrationCoords);
      _graphicalTakeoffWorkspacePage.ClickSetCalibratedScaleButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCalibrateWorkspaceScaleModal();
    }

    public void DrawRectangleWorkspaceOnLayerStyle(RectangleCoords xyRecCoords, string styleType, string name = null, string scale = null)
    {
      if (styleType == "default")
      {
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("RectangularWorkspace", xyRecCoords);
        _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("RectangularWorkspace", xyRecCoords);
        _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters(name, scale);
      }
    }

    // PowerNap code lines are added temporarily until task HON-30325 is resolved.
    public void UpdateRectangleWorkSpaceStyleProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.SetFillColorPink();
      _graphicalTakeoffAnnotationSidePanelHelper.SetOutlineColorPurple();
      _graphicalTakeoffAnnotationSidePanelHelper.SetLinePattern("Dashed");
      _graphicalTakeoffAnnotationSidePanelHelper.SetStrokeWidth("15");
      _graphicalTakeoffAnnotationSidePanelPage.MoveSidePanelTransparencySlider(50);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    public void UpdateRectangularWorkspaceLayer(PointCoords[] selectWSCoords, PointCoords[] deselectWSCoords)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
    }
  }
}
