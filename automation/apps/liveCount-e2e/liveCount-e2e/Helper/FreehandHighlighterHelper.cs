using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;

namespace liveCount_e2e.Helper
{
  public class FreehandHighlighterHelper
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

    public FreehandHighlighterHelper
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

    public void DrawBasicFreehandHighlighter()
    {
      RectangleCoords xyRectangleCoords = new(85, 85, 85, 300);

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("FreehandHighlighter", xyRectangleCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawFreehandHighlighterOnLayerStyle(string styleType)
    {
      if (styleType == "default")
      {
        DrawBasicFreehandHighlighter();
      }
      else
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        DrawBasicFreehandHighlighter();
      }
    }

    public void UpdateFreehandHighlighterStyleProperties()
    {
      _graphicalTakeoffAnnotationSidePanelHelper.SetHighlighterWidth("35");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelPage.MoveHighlighterTransparencySlider(40);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelHelper.SetHighlighterColorBlue();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _waitHelper.PowerNap("large");
    }
  }
}
