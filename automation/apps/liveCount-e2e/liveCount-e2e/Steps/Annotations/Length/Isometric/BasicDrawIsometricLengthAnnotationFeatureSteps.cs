using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.CompilerServices;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Isometric
{
  [Binding]
  public class BasicDrawIsometricLengthAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customAnnotationDescription;
    private static CommonAnnotationData _customPointStyle;
    private static CommonAnnotationData _customPointText;
    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationDescription;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _unlinkedState;
    private static CommonAnnotationData _linkedState;
    private static CommonAnnotationData _expectedPointData;
    private static CommonAnnotationData _expectedPointText;
    private static CommonAnnotationData _expectedStyleData;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];
    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Common Annotation Data

    #region Length Data

    private static LengthData _addToRunIsometric;
    private static LengthData _expectedImperialData;
    private static LengthData _expectedIsometricData;
    private static LengthData _expectedMetricData;
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

    #endregion Length Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffIsometricPage _graphicalTakeoffIsometricPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private JobsHelper _jobsHelper;
    private LengthHelper _lengthHelper;
    private WaitHelper _waitHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private ScenarioContext _scenarioContext;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    #endregion Private Variables

    #region Constructor

    public BasicDrawIsometricLengthAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLayerHelper canvasLayerHelper,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     LengthHelper lengthHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffIsometricPage graphicalTakeoffIsometricPage,
     JobsHelper jobsHelper,
     LC_AssertHelper assertHelper,
     GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
     WaitHelper waitHelper,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     ScenarioContext scenarioContext,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _lengthHelper = lengthHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _jobsHelper = jobsHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _waitHelper = waitHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffIsometricPage = graphicalTakeoffIsometricPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _scenarioContext = scenarioContext;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      InitializeData();
    }

    private void InitializeData()
    {
      _unlinkedState = common[14];
      _linkedState = common[13];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[17];
      _expectedImperialData = data[10];
      _expectedMetricData = data[11];
      _customPointStyle = common[18];
      _customPointText = common[19];
      _customAnnotationDescription = common[20];
      _updatedStyleData = common[21];
      _addToRunIsometric = data[54];
    }

    #endregion Constructor

    #region Scenario: Draw a 3 segment iso length, update style properties, add to run and verify quantities

    [Then(@"the estimator locks the isomeric length via the context menu")]
    public void ThenTheEstimatorLocksTheIsomericLengthViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [Then(@"the estimator performs an add to run and verifies quantities")]
    public void ThenTheEstimatorPerformsAnAddToRunAndVerifiesQuantities()
    {
      _lengthHelper.AddToRunForIometricLength("Previous Value: 500 ft");
      _assertHelper.LengthAnnotationAssertHelper(_addToRunIsometric);
    }

    [When(@"the estimator draws isometric three segment length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _expectedStyleData = _defaultStyleData;
      _expectedIsometricData = _expectedImperialData;
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      PointCoords[] DrawCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] SelectCoords = { new(85, 85) };

      _canvasSetupHelper.CreateIsometricJobUploadDrawing("SinglePage");
      if (isLinked)
      {
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", DrawCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
        _lengthHelper.SetIsometricLengthAnnotationQuantity("500");
      }
      else
      {
        _lengthHelper.DrawIsometricLengthOnLayerStyle("default", DrawCoords, "500");
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(SelectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedIsometricData);
    }

    [When(@"the estimator updates the style properties")]
    public void WhenTheEstimatorUpdatesTheStyleProperties()
    {
      PointCoords[] SelectCoords = { new(85, 85) };
      PointCoords[] deSelectCoords = { new(300, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _expectedStyleData = _defaultStyleData;
      _expectedIsometricData = _expectedImperialData;
      _expectedPointData = _customPointStyle;
      _expectedPointText = _customPointText;
      _expectedAnnotationDescription = _customAnnotationDescription;
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(SelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(SelectCoords);
      _lengthHelper.UpdateLengthStyleAndPointProperties();
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(SelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(SelectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedIsometricData);
      _assertHelper.PointPropertiesAssertHelper(_expectedPointData);
      Assert.Equal("LCN_Test", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointTextField());
      _assertHelper.AnnotationDescriptionAssertHelper(_expectedAnnotationDescription);
    }

    #endregion Scenario: Draw a 3 segment iso length, update style properties, add to run and verify quantities

    #region Scenario: Draw a 3 segment iso length with custom layer and style, update layer, move point and copy paste on same drawing

    [Then(@"the estimator copy and pastes the run on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheRunOnTheSameDrawing()
    {
      PointCoords[] deselectLengthCoords = { new(500, 500) };
      PointCoords[] selectPastedLengthCoords = { new(585, 635) };
      PointCoords[] selectSourceLengthCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectSourceLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceLengthCoords);
      _waitHelper.PowerNap("medium");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _lengthHelper.SetIsometricLengthAnnotationQuantity("50");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPastedLengthCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_unlinkedState);
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("50.00 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator deletes the iso run")]
    public void ThenTheEstimatorDeletesTheIsoRun()
    {
      PointCoords[] selectSourceLengthCoords = { new(85, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "delete");
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator draws isometric three segment length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      _expectedStyleData = _customStyleData;
      _expectedIsometricData = _expectedMetricData;
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      PointCoords[] DrawCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] SelectCoords = { new(85, 85) };

      _canvasSetupHelper.CreateIsometricJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();

      if (isLinked)
      {
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _debugToolsSidePanelHelper.DrawBasicLinkedIsometricLength();
        _lengthHelper.SetIsometricLengthAnnotationQuantity("500");
      }
      else
      {
        _lengthHelper.DrawBasicUnlinkedIsometricLength(DrawCoords, "500");
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(SelectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedIsometricData);
    }

    [When(@"the estimator moves a point in the run to a new location")]
    public void WhenTheEstimatorMovesAPointInTheRunToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(200, 85, 300, 300);
      PointCoords[] deSelectLengthCoords = { new(500, 500) };
      PointCoords[] selectLengthCoords = { new(300, 300) };
      PointCoords[] selectLengthCoordsMoved = { new(100, 300) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoordsMoved);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoordsMoved);
      _assertHelper.LengthAnnotationAssertHelper(_expectedIsometricData);
    }

    [When(@"the estimator updates the layer")]
    public void WhenTheEstimatorUpdatesTheLayer()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deselectCoords = { new(100, 100) };

      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForExpectedLayer("Default");
      Assert.Equal(_defaultStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    #endregion Scenario: Draw a 3 segment iso length with custom layer and style, update layer, move point and copy paste on same drawing

    #region Scenario: Merge isometric runs, delete a point in the run, paste on different iso scaled drawing and paste on scaled drawing

    [Then(@"the estimator pastes the isometric run on different iso scaled drawing")]
    public void ThenTheEstimatorPastesTheIsometricRunOnDifferentIsoScaledDrawing()
    {
      PointCoords[] selectSource = { new(85, 200) };
      PointCoords[] deselectSource = { new(300, 300) };
      PointCoords[] selectPasted = { new(25, 115) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSource);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(deselectSource);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSource);
      _waitHelper.PowerNap("medium");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 200, "copy");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasSetupHelper.SetScale("Not To Scale / Isometric", "canvas");
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "paste");
      _lengthHelper.SetIsometricLengthAnnotationQuantity("100");
      _graphicalTakeoffIsometricPage.WaitForInvisibilityOfIsometricLengthInputDialog();
      _waitHelper.PowerNap("large");
      Assert.Equal("7 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("5 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("100.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator pastes the iso run on a scaled drawing")]
    public void ThenTheEstimatorPastesTheIsoRunOnAScaledDrawing()
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(2);
      _canvasSetupHelper.SetScale("3/16\" = 1'", "canvas");
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "paste");
      Assert.Equal("Cannot paste this annotation on a scaled drawing.", _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator deletes a point in the iso run")]
    public void WhenTheEstimatorDeletesAPointInTheIsoRun()
    {
      PointCoords[] selectSourceLengthCoords = { new(85, 200) };
      PointCoords[] deselectCoords = { new(500, 500) };

      // sleep added to allow the merge to complete
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 200, "delete");
      // sleep added to allow the delete to complete
      _waitHelper.PowerNap("large");
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectSourceLengthCoords);
      Assert.Equal("7 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("5 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("500.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
    }

    [When(@"the estimator merges two separate isometric three segment unlinked length runs")]
    public void WhenTheEstimatorMergesTwoSeparateIsometricThreeSegmentUnlinkedLengthRuns()
    {
      PointCoords[] mergeCoords = { new(85, 200) };
      PointCoords[] DrawCoords1 = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] DrawCoords2 = { new(85, 200), new(150, 200), new(250, 200), new PointCoords(300, 200) };
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasSetupHelper.SetScale("Not To Scale / Isometric", "canvas");
      _lengthHelper.DrawBasicUnlinkedIsometricLength(DrawCoords1, "500");
      _lengthHelper.DrawBasicUnlinkedIsometricLength(DrawCoords2, "250");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "merge");
      // sleep added to allow the merge to complete
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeCoords);
      _waitHelper.PowerNap("large");
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_unlinkedState);
      Assert.Equal("8 of 8", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("6 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("500.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    #endregion Scenario: Merge isometric runs, delete a point in the run, paste on different iso scaled drawing and paste on scaled drawing

    [Then(@"the estimator moves the annotation group to a new location")]
    public void ThenTheEstimatorMovesTheAnnotationGroupToANewLocation()
    {
      PointCoords[] SelectCoords = { new(85, 85) };
      PointCoords[] deSelectCoords = { new(500, 500) };
      PointCoords[] SelectMovedCoords = { new(300, 300) };
      RectangleCoords moveStartEndCoords = new(85, 85, 300, 300);

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(SelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(SelectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(SelectMovedCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(SelectMovedCoords);
      _waitHelper.PowerNap("medium");
      Assert.Equal("6 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("2 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("500.00 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator draws a disconnected isometric run")]
    public void WhenTheEstimatorDrawsADisconnectedIsometricRun()
    {
      PointCoords[] DrawCoords1 = { new(85, 85), new(150, 85), new(250, 85) };
      PointCoords[] DrawCoords2 = { new(350, 85), new(450, 85), new(600, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      _canvasSetupHelper.CreateIsometricJobUploadDrawing("SinglePage");
      _lengthHelper.DrawDisconnectedIsometricLength(DrawCoords1, DrawCoords2, "500");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("6 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("2 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("500.00 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }
  }
}
