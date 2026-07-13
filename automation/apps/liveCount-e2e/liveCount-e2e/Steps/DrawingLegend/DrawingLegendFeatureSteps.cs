using liveCount_e2e.Helper;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.SauceLabs;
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
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private ImageComparisonHelper _imageComparisonHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LengthHelper _lengthHelper;
    private ManualCountHelper _manualCountHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public DrawingLegendFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     WaitHelper waitHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     LengthHelper lengthHelper,
     ManualCountHelper manualCountHelper,
     GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     ScenarioContext scenarioContext,
     WebDriverManager webDriverManager,
     ImageComparisonHelper imageComparisonHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _imageComparisonHelper = imageComparisonHelper;
      _waitHelper = waitHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _lengthHelper = lengthHelper;
      _manualCountHelper = manualCountHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _isMetric = scenarioContext.IsMetric();
    }

    #endregion Constructor

    #region Scenario: Launch, Move, Resize and Rotate the Drawing Legend

    [Then(@"the estimator launches the drawing legend")]
    public void ThenTheEstimatorLaunchesTheDrawingLegend()
    {
      _graphicalTakeoffAnnotationPage.ClickCanvasDrawingLegendButton();
    }

    [Then(@"the estimator moves, resizes and rotates the drawing legend")]
    public void ThenTheEstimatorMovesResizesAndRotatesTheDrawingLegend()
    {
      // move Legend to new location
      PointCoords[] SelectCoords = { new(350, 85) };
      RectangleCoords moveStartEndCoords = new(350, 85, 700, 300);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(SelectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);

      // Resize Legend
      PointCoords[] resizeSelectCoords = { new(700, 300) };
      RectangleCoords resizeStartEndCoords = new(594, 311, 694, 311);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(resizeSelectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(resizeStartEndCoords);

      // Rotate Legend
      PointCoords[] rotateSelectCoords = { new(936, 299) };
      RectangleCoords rotateStartEndCoords = new(997, 223, 1064, 243);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(rotateSelectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(rotateStartEndCoords);

      // Deselect Legend
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    [Then(@"the estimator validates the drawing legend position, size and orientation")]
    public void ThenTheEstimatorValidatesTheDrawingLegendPositionSizeAndOrientation()
    {
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);

      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineDrawingLegendModified.webp",
        "actualDrawingLegendModified.webp",
        "croppedDrawingLegendModified.webp"
        ));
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

    #endregion Scenario: Launch, Move, Resize and Rotate the Drawing Legend

    #region Scenario: Verify Item and Annotation Description in Drawing Legend

    [Then(@"the estimator validates the item and annotation descriptions in the drawing legend")]
    public void ThenTheEstimatorValidatesTheItemAndAnnotationDescriptionsInTheDrawingLegend()
    {
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare("baselineDrawingLegendDescriptions.webp", "actualDrawingLegendDescriptions.webp", "croppedDrawingLegendDescriptions.webp"));
    }

    [When(@"the estimator draws a linked count with item description")]
    public void WhenTheEstimatorDrawsALinkedCountWithItemDescription()
    {
      PointCoords[] xyPointCoords = {
        new(85, 200),
        new(100, 200),
        new(150, 200),
        new(200, 200),
        new(250, 200)
      };
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _debugToolsSidePanelHelper.UpdateTakeoffItemDescription("ItemDescription");
    }

    [When(@"the estimator updates the annotation description for drawn unlinked length")]
    public void WhenTheEstimatorUpdatesTheAnnotationDescriptionForDrawnUnlinkedLength()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deSelectCoords = { new(300, 300) };

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("LCN_QA");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("AnnotationDescription");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    #endregion Scenario: Verify Item and Annotation Description in Drawing Legend

    #region Scenario: Verify imperial length quantities of multiple types

    [Then(@"the estimator update scale then verifies updated imperial quantities on the drawing legend")]
    public void ThenTheEstimatorUpdateScaleThenVerifiesUpdatedImperialQuantitiesOnTheDrawingLegend()
    {
      _canvasSetupHelper.SetScale("3/16\" = 1'", "canvas");
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineDrawingLegendUpdatedImperial.webp",
        "actualDrawingLegendUpdatedImperial.webp",
        "croppedDrawingLegendUpdatedImperial.webp"
        ));
    }

    [Then(@"the estimator verifies imperial quantities on the drawing legend")]
    public void ThenTheEstimatorVerifiesImperialQuantitiesOnTheDrawingLegend()
    {
      PointCoords[] moveCoords = { new(300,300) };
      _graphicalTakeoffAnnotationPage.ClickCanvasDrawingLegendButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(moveCoords);
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineDrawingLegendImperial.webp",
        "actualDrawingLegendImperial.webp",
        "croppedDrawingLegendImperial.webp"
        ));
    }

    [When(@"the estimator draws multiple length runs of varying types")]
    public void WhenTheEstimatorDrawsMultipleLengthRunsOfVaryingTypes()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _lengthHelper.SetVerticalTakeoffMode("adders");

      //basic length
      PointCoords[] basicLengthPointCoords = { new(200, 350), new(250, 350), new(350, 350), new(425, 350) };
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", basicLengthPointCoords);

      //adders
      PointCoords[] addersDrawCoords1 = { new(200, 400), new(275, 400) };
      PointCoords[] addersDrawCoords2 = { new(350, 400), new(425, 400) };
      PointCoords[] addersDrawCoords3 = { new(500, 400) };
      PointCoords[] addersDrawCoords4 = { new(575, 400) };
      _lengthHelper.DrawUnlinkedLengthWithAdders(addersDrawCoords1, addersDrawCoords2, addersDrawCoords3, addersDrawCoords4);

      //add to run
      PointCoords[] xyPointCoordsAddToRun = { new(650, 400) };
      _lengthHelper.AddToRunForLength(575, 400, xyPointCoordsAddToRun);

      //disconnected length
      PointCoords[] disconnectedDrawCoords1 = { new(200, 450), new(150, 450), new(250, 450) };
      PointCoords[] disconnectedrawCoords2 = { new(200, 450), new(450, 450), new(600, 450) };
      _lengthHelper.DrawDisconnectedLength(disconnectedDrawCoords1, disconnectedrawCoords2);

      //// merge
      PointCoords[] selectCoords = { new(200, 350) };
      PointCoords[] mergeSelectCoords = { new(200, 400) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 350, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeSelectCoords);

      //split
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(350, 350, "split");

      // move
      RectangleCoords moveStartEndCoords = new(425, 350, 550, 350);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);

      // Deselect Legend
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    #endregion Scenario: Verify imperial length quantities of multiple types

    #region Scenario: Verify metric length quantities of multiple types

    [Then(@"the estimator update scale then verifies updated metric quantities on the drawing legend")]
    public void ThenTheEstimatorUpdateScaleThenVerifiesUpdatedMetricQuantitiesOnTheDrawingLegend()
    {
      _canvasSetupHelper.SetScale("1 : 75", "canvas");
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineDrawingLegendUpdatedMetric.webp",
        "actualDrawingLegendUpdatedMetric.webp",
        "croppedDrawingLegendUpdatedMetric.webp"
        ));
    }

    [Then(@"the estimator verifies metric quantities on the drawing legend")]
    public void ThenTheEstimatorVerifiesMetricQuantitiesOnTheDrawingLegend()
    {
      _graphicalTakeoffAnnotationPage.ClickCanvasDrawingLegendButton();
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineDrawingLegendMetric.webp",
        "actualDrawingLegendMetric.webp",
        "croppedDrawingLegendMetric.webp"
        ));
    }

    #endregion Scenario: Verify metric length quantities of multiple types

    #region Scenario: Verify manual count quantities of multiple types

    [Then(@"the estimator updates style properties then verifies the drawing legend")]
    public void ThenTheEstimatorUpdatesStylePropertiesThenVerifiesTheDrawingLegend()
    {
      PointCoords[] deSelectCoords = { new(700, 700) };
      PointCoords[] pointSelect = { new(200, 350) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(pointSelect);
      _graphicalTakeoffAnnotationSidePanelHelper.SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel("Branch Wiring");
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsClosed();
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineManualCountUpdatedStyle.webp",
        "actualManualCountUpdatedStyle.webp",
        "croppedManualCountUpdatedStyle.webp"
        ));
    }

    [Then(@"the estimator verifies manual count quantities on the drawing legend")]
    public void ThenTheEstimatorVerifiesManualCountQuantitiesOnTheDrawingLegend()
    {
      _graphicalTakeoffAnnotationPage.ClickCanvasDrawingLegendButton();
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineManualCount.webp",
        "actualManualCount.webp",
        "croppedManualCount.webp"
        ));
    }

    [When(@"the estimator draws multiple manual count groups of varying types")]
    public void WhenTheEstimatorDrawsMultipleManualCountGroupsOfVaryingTypes()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");

      // Draw Basic Manual Count with 5 points
      PointCoords[] fivePointDrawCoords = { new(200, 350), new(250, 350), new(350, 350), new(425, 350), new(500, 350) };
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);

      // Draw Basic Manual Count with 3 points > Add to Run
      PointCoords[] threepointDrawCoords = { new(200, 400), new(275, 400), new PointCoords(325, 400) };
      PointCoords[] xyPointCoordsAddToRun = { new(475, 400) };
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(threepointDrawCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(325, 400, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Merge the 5 point group into the 3 point group
      PointCoords[] manualCountMerge = { new(475, 400) };
      _manualCountHelper.MergeManualCountAnnotation(200, 350, manualCountMerge);

      // Split
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(350, 350, "split");

      // Move a point
      RectangleCoords startEndMoveCoords = new(475, 400, 500, 500);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(startEndMoveCoords);

      // 3 points > Delete
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 400, "delete");

      // Deselect Annotation
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsClosed();
    }

    #endregion Scenario: Verify manual count quantities of multiple types

    #region Scenario: Verify drawing legend with LiveCount filters applied

    [Then(@"the estimator filters out annotations by layer")]
    public void ThenTheEstimatorFiltersOutAnnotationsByLayer()
    {
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(5);
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineDrawingLegendLayerFilter.webp",
        "actualDrawingLegendLayerFilter.webp",
        "croppedDrawingLegendLayerFilter.webp"
        ));
    }

    [When(@"the estimator draws multiple annotation types on two separate layers")]
    public void WhenTheEstimatorDrawsMultipleAnnotationTypesOnTwoSeparateLayers()
    {
      PointCoords[] fivePointDrawCoords = { new(200, 350), new(250, 350), new(350, 350), new(425, 350), new(500, 350) };
      PointCoords[] threepointDrawCoords = { new(200, 400), new(275, 400), new PointCoords(325, 400) };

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
      _graphicalTakeoffAnnotationPage.ClickCanvasDrawingLegendButton();
      _canvasLeftHandNavigationToolbarPage.ClickFilterAnnotationsPanelButton();
    }

    [When(@"the estimator filters out annotations by linked state")]
    public void WhenTheEstimatorFiltersOutAnnotationsByLinkedState()
    {
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(3);
      PointCoords[] deSelectCoords = { new(700, 700) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
        (
        "baselineDrawingLegendLinkedFilter.webp",
        "actualDrawingLegendLinkedFilter.webp",
        "croppedDrawingLegendLinkedFilter.webp"
        ));

      // resets filter back to initial state
      _canvasLeftHandNavigationToolbarPage.ClickLcFilterCheckbox(3);
    }

    #endregion Scenario: Verify drawing legend with LiveCount filters applied
  }
}
