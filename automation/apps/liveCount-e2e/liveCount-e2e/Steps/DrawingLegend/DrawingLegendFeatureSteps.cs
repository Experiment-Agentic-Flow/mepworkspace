using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingLegend
{
  [Binding]
  public class DrawingLegendFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private ImageComparisonHelper _imageComparisonHelper;
    private LengthHelper _lengthHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public DrawingLegendFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     ImageComparisonHelper imageComparisonHelper,
     WaitHelper waitHelper,
     LengthHelper lengthHelper,
     GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _imageComparisonHelper = imageComparisonHelper;
      _waitHelper = waitHelper;
      _lengthHelper = lengthHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
    }

    #endregion Constructor

    [Then(@"the estimator launches the drawing legend")]
    public void ThenTheEstimatorLaunchesTheDrawingLegend()
    {
      _graphicalTakeoffAnnotationPage.ClickCanvasDrawingLegendButton();

      Assert.Equal("Deactivate Drawing Legend", _graphicalTakeoffAnnotationPage.ReturnToolTipTextCanvasDrawingLegendButton());
    }

    [Then(@"the estimator moves, resizes and rotates the drawing legend")]
    public void ThenTheEstimatorMovesResizesAndRotatesTheDrawingLegend()
    {
      // move Legend to new location
      RectangleCoords moveStartEndCoords = new(350, 85, 700, 300);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);

      // Resize Legend
      PointCoords[] resizeSelectCoords = { new(700, 300) };
      RectangleCoords resizeStartEndCoords = new(399, 359, 280, 428);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(resizeSelectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(resizeStartEndCoords);

      // Rotate Legend
      PointCoords[] rotateSelectCoords = { new(600, 300) };
      RectangleCoords rotateStartEndCoords = new(669, 223, 715, 245);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(rotateSelectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(rotateStartEndCoords);

      // Deselect Legend
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    [Then(@"the estimator validates the drawing legend position, size and orientation")]
    public void ThenTheEstimatorValidatesTheDrawingLegendPositionSizeAndOrientation()
    {
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare("baselineDrawingLegendModified.webp", "actualDrawingLegendModified.webp", "croppedDrawingLegendModified.webp"));
    }

    [When(@"the estimator draws an unlinked length with item description")]
    public void WhenTheEstimatorDrawsAnUnlinkedLengthWithItemDescription()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("LCN_QA");
    }

    [When(@"the estimator draws multiple length runs of varying types")]
    public void WhenTheEstimatorDrawsMultipleLengthRunsOfVaryingTypes()
    {
      PointCoords[] basicLengthPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] DrawCoords1 = { new(85, 85), new(150, 85), new(250, 85) };
      PointCoords[] DrawCoords2 = { new(350, 85), new(450, 85), new(600, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      //basic length
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", basicLengthPointCoords);
      //adders
      _lengthHelper.DrawUnlinkedLengthWithAdders();
      //disconnected length
      _lengthHelper.DrawDisconnectedLength(DrawCoords1, DrawCoords2);
      // merge
      // maybe merge exissting so its less expensive
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", DrawCoords1);
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", DrawCoords2);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeSelectCoords);
      //split
      // split existing
      //add to run
      // add to run existing
      // move
      // move existing
      //copy paste
      // copy paste existing
    }
  }
}
