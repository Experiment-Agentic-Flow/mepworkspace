using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.CanvasFilters
{
  [Binding]
  public class CanvasFiltersFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DimensionHelper _dimensionHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private ImageComparisonHelper _imageComparisonHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LengthHelper _lengthHelper;
    private ManualCountHelper _manualCountHelper;
    private RectangularWorkspaceHelper _rectangularWorkspaceHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public CanvasFiltersFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     DimensionHelper dimensionHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
     ImageComparisonHelper imageComparisonHelper,
     WaitHelper waitHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     LengthHelper lengthHelper,
     ManualCountHelper manualCountHelper,
     GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     RectangularWorkspaceHelper rectangularWorkspaceHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _dimensionHelper = dimensionHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _imageComparisonHelper = imageComparisonHelper;
      _waitHelper = waitHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _lengthHelper = lengthHelper;
      _manualCountHelper = manualCountHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _rectangularWorkspaceHelper = rectangularWorkspaceHelper;
    }

    #endregion Constructor

    [Then(@"the estimator filters into view those annotations")]
    public void ThenTheEstimatorFiltersIntoViewThoseAnnotations()
    {
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
      (
      "baselineNoFilters.webp",
      "actualNoFilters.webp",
      "croppedNoFilters.webp"
      ));
    }

    [Then(@"the estimator filters out of view those annotations")]
    public void ThenTheEstimatorFiltersOutOfViewThoseAnnotations()
    {
      _canvasLeftHandNavigationToolbarPage.ClickFilterAnnotationsPanelButton();

      // Filter out / in user
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(0);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineFilterOutUser.webp",
        "actualFilterOutUser.webp",
        "croppedFilterOutUser.webp"
        ));
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(0);

      // Filter out / in takeoff annotations
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(1);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineFilterOutTakeoff.webp",
        "actualFilterOutTakeoff.webp",
        "croppedFilterOutTakeoff.webp"
        ));
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(1);

      // Filter out / in linked annotation
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(2);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineFilterOutLinked.webp",
        "actualFilterOutLinked.webp",
        "croppedFilterOutLinked.webp"
        ));
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(2);

      // Filter out / in unlinked annotation
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(3);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
          "baselineFilterOutUnlinked.webp",
          "actualFilterOutUnlinked.webp",
          "croppedFilterOutUnlinked.webp"
        ));
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(3);

      // Filter out / in non-takeoff annotation
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(4);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineFilterOutNonTakeoff.webp",
        "actualFilterOutNonTakeoff.webp",
        "croppedFilterOutNonTakeoff.webp"
        ));
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(4);

      // Filter out / in workspace annotation
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(5);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineFilterOutWS.webp",
        "actualFilterOutWS.webp",
        "croppedFilterOutWS.webp"
        ));
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(5);

      // Filter out / in custom layer
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(6);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
       "baselineFilterOutCustomLayer.webp",
       "actualFilterOutCustomLayer.webp",
       "croppedFilterOutCustomLayer.webp"
        ));
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(6);

      // Filter out / in default layer
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(7);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
       "baselineFilterOutDefaultLayer.webp",
       "actualFilterOutDefaultLayer.webp",
       "croppedFilterOutDefaultLayer.webp"
        ));
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(7);
    }

    [When(@"the estimator draws takoff and non takeoff annotations on two separate layers")]
    public void WhenTheEstimatorDrawsTakoffAndNonTakeoffAnnotationsOnTwoSeparateLayers()
    {
      PointCoords[] fivePointDrawCoords = { new(200, 350), new(250, 350), new(350, 350), new(425, 350), new(500, 350) };
      PointCoords[] threepointDrawCoords = { new(200, 400), new(275, 400), new PointCoords(325, 400) };
      RectangleCoords drawWSCoords = new(425, 425, 600, 600);

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();

      // Draw Linked Length on custom layer / style
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", fivePointDrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Draw Unlinked Manual Count on default layer / style
      _canvasLayerHelper.SelectLayerByNameFromDropdown("Default");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(threepointDrawCoords);

      _waitHelper.PowerNap("large");

      // Draw a dimension annotation on default layer / style
      _dimensionHelper.DrawBasicDimension();

      // Draw a rectangular workspace on custom layer / style
      _canvasLayerHelper.SelectLayerByNameFromDropdown("LCN Auto Layer");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("RectangularWorkspace", drawWSCoords);
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters();
    }
  }
}
