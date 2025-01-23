using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;

namespace liveCount_e2e.Helper
{
  public class RectangleHelper
  {
    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public RectangleHelper
      (
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        WaitHelper waitHelper
       )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void DrawBasicRectangle()
    {
      RectangleCoords xyRecCoords = new(85, 85, 200, 200);

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("Rectangle", xyRecCoords);
    }

    public void DrawRectangleOnLayerStyle(string styleType)
    {
      if (styleType == "default")
      {
        DrawBasicRectangle();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawBasicRectangle();
      }
    }

    // PowerNap code lines are added temporarily until task HON-30325 is resolved.
    public void UpdateRectangleStyleProperties()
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
  }
}
