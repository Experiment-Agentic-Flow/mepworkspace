using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;

namespace liveCount_e2e.Helper
{
  public class CircleHelper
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

    public CircleHelper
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

    public void DrawBasicCircle()
    {
      RectangleCoords xyRecCoords = new(85, 85, 200, 85);

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("Circle", xyRecCoords);
    }

    public void DrawCircleOnLayerStyle(string styleType)
    {
      if (styleType == "default")
      {
        DrawBasicCircle();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawBasicCircle();
      }
    }

    // PowerNap code lines are added temporarily until task HON-30325 is resolved.
    public void UpdateCircleStyleProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.SetFillColorPink();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelHelper.SetOutlineColorPurple();
      _waitHelper.PowerNap("xlarge");
      _graphicalTakeoffAnnotationSidePanelHelper.SetStrokeWidth("15");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.MoveSidePanelTransparencySlider(50);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }
  }
}
