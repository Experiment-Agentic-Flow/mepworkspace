using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using System.Threading;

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
    private WaitHelper _waitHelper;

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
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        WaitHelper waitHelper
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
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void CalibrateExistingRectangularWorkspace(PointCoords[] selectWSCoords, PointCoords[] calibrationCoords, string distance)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceScaleDropdown();
      Thread.Sleep(2000);
      _graphicalTakeoffWorkspacePage.ClickCalibratedOptionSidePanel();
      _waitHelper.PowerNap("medium");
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

    public void UpdateRectangularWorkspaceLayer(PointCoords[] selectWSCoords, PointCoords[] deselectWSCoords)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
      _waitHelper.PowerNap("large");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectWSCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectWSCoords);
    }
  }
}
