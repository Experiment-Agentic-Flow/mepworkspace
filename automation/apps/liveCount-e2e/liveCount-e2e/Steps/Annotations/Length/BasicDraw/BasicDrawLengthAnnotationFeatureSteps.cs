using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.BasicDraw
{
  [Binding]
  internal class BasicDrawLengthAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customAnnotationDescription;
    private static CommonAnnotationData _customPointStyle;
    private static CommonAnnotationData _customPointText;
    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationDescription;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedFillColorData;
    private static CommonAnnotationData _expectedLayerData;
    private static CommonAnnotationData _expectedLineColorData;
    private static CommonAnnotationData _expectedLineStyleData;
    private static CommonAnnotationData _expectedOutlineColorData;
    private static CommonAnnotationData _expectedPointData;
    private static CommonAnnotationData _expectedPointText;
    private static CommonAnnotationData _expectedStrokeWidthData;
    private static CommonAnnotationData _expectedStyleData;
    private static CommonAnnotationData _updatedStyleData;
    private static CommonAnnotationData _unlinkedState;
    private static CommonAnnotationData _linkedState;
    //private static CommonAnnotationData _expectedTransparencyData;
    //private static CommonAnnotationData _expectedUserNameData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];
    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];
    private CanvasToasterMessages deleteAnnotationRestricted = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[6];

    #endregion Common Annotation Data

    #region Length Data

    private static LengthData _addersMetric;
    private static LengthData _elevationImperial;
    private static LengthData _expected1SegmentLengthData;
    private static LengthData _expectedAddToRun1SegmentLengthData;
    private static LengthData _oneAddToRunSegmentImperial;
    private static LengthData _threeSegmentImperial;
    private static LengthData _threeSegmentMetric;
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

    #endregion Length Data

    #region Scale Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DefaultDrawingScales _imperialScales = scales[2];

    #endregion Scale Data

    #region Constructor

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleHelper _canvasScaleHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingRenameHelper _drawingRenameHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private HeaderPage _headerPage;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LengthHelper _lengthHelper;
    private LinkedViewHelper _linkedViewHelper;
    private SettingsStyleHelper _settingsStyleHelper;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;
    private ScenarioContext _scenarioContext;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private UserSettingsHelper _userSettingsHelper;

    public BasicDrawLengthAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
     DrawingsHelper drawingsHelper,
     DrawingRenameHelper drawingRenameHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     HeaderPage headerPage,
     UserSettingsPage userSettingsPage,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper,
     ScenarioContext scenarioContext,
     LengthHelper lengthHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasToasterPage canvasToasterPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasScaleHelper canvasScaleHelper,
     LinkedViewHelper linkedViewHelper,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     UserSettingsHelper userSettingsHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsHelper = drawingsHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
      _lengthHelper = lengthHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasScaleHelper = canvasScaleHelper;
      _canvasToasterPage = canvasToasterPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _linkedViewHelper = linkedViewHelper;
      _headerPage = headerPage;
      _userSettingsPage = userSettingsPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _userSettingsHelper = userSettingsHelper;
      _scenarioContext = scenarioContext;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _unlinkedState = common[14];
      _linkedState = common[13];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[17];
      _customPointStyle = common[18];
      _customPointText = common[19];
      _customAnnotationDescription = common[20];
      _updatedStyleData = common[21];
      _threeSegmentImperial = data[3];
      _threeSegmentMetric = data[5];
      _oneAddToRunSegmentImperial = data[0];
      _addersMetric = data[55];
      _elevationImperial = data[56];
    }

    #endregion Constructor

    #region Scenario: Draw a 3 segment length, update style properties, add to run and lock via context menu

    [Then(@"the estimator locks the length via the context menu")]
    public void ThenTheEstimatorLocksTheLengthViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [Then(@"the estimator performs an add to run and verifies length quantities")]
    public void ThenTheEstimatorPerformsAnAddToRunAndVerifiesLengthQuantities()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150) };
      PointCoords[] xyPointCoordsSelect = { new(85, 85) };

      _lengthHelper.AddToRunForLength(85, 85, xyPointCoordsAddToRun);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
      _assertHelper.LengthAnnotationAssertHelper(_oneAddToRunSegmentImperial);
    }

    [When(@"the estimator draws three segment length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsThreeSegmentLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      if (isLinked)
      {
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }
      else
      {
        _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", xyPointCoords);
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_threeSegmentImperial);
    }


    [When(@"the estimator updates the length style and point properties")]
    public void WhenTheEstimatorUpdatesTheLengthStyleAndPointProperties()
    {
      _expectedPointData = _customPointStyle;
      _expectedPointText = _customPointText;
      _expectedAnnotationDescription = _customAnnotationDescription;

      PointCoords[] selectCoords = { new(85, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _lengthHelper.UpdateLengthStyleAndPointProperties();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_threeSegmentImperial);
      _assertHelper.PointPropertiesAssertHelper(_expectedPointData);
      Assert.Equal("LCN_Test", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointTextField());
      _assertHelper.AnnotationDescriptionAssertHelper(_expectedAnnotationDescription);
    }

    #endregion Scenario: Draw a 3 segment unlinked length, update style properties, add to run and lock via context menu

    #region Scenario: Draw a 3 segment unlinked length with custom layer and style, update layer, move point and copy paste on same drawing

    [Then(@"the estimator copy and pastes the length run on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheLengthRunOnTheSameDrawing()
    {
      PointCoords[] deselectLengthCoords = { new(600, 600) };
      PointCoords[] selectPastedLengthCoords = { new(465, 435) };
      PointCoords[] selectSourceLengthCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_unlinkedState);
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("41.53 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator deletes the custom style")]
    public void ThenTheEstimatorDeletesTheCustomStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _settingsStyleHelper.NavigateToStylePageDeleteStyleByName();
    }

    [Then(@"the estimator deletes the length run")]
    public void ThenTheEstimatorDeletesTheLengthRun()
    {
      PointCoords[] selectSourceLengthCoords = { new(85, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "delete");
      if (isLinked)
      {
        Assert.Equal(deleteAnnotationRestricted.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
      }
      else
      {
        Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
      }
    }

    [When(@"the estimator draws a three segment length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAThreeSegmentLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      if (isLinked)
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }
      else
      {
        _lengthHelper.DrawUnlinkedLengthOnLayerStyle("custom", xyPointCoords);
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_threeSegmentMetric);
    }

    [When(@"the estimator moves a point in the length run to a new location")]
    public void WhenTheEstimatorMovesAPointInTheLengthRunToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(200, 85, 300, 300);
      PointCoords[] deSelectLengthCoords = { new(500, 500) };
      PointCoords[] selectLengthCoords = { new(300, 300) };
      PointCoords[] selectLengthCoordsMoved = { new(100, 300) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoordsMoved);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("41.53 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    #endregion Scenario: Draw a 3 segment unlinked length with custom layer and style, update layer, move point and copy paste on same drawing

    #region Scenario: Merge unlinked length runs, delete a point in the run, paste on different scaled drawing, uncount points and segments

    [Then(@"the estimator pastes the run on a different scaled drawing")]
    public void ThenTheEstimatorPastesTheRunOnADifferentScaledDrawing()
    {
      PointCoords[] selectSource = { new(85, 200) };
      PointCoords[] selectPasted = { new(165, 70) };
      PointCoords[] deselectLengthCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSource);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 200, "copy");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPasted);
      Assert.Equal("6 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("4 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("14.93 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator sets one point to uncounted")]
    public void ThenTheEstimatorSetsOnePointToUncounted()
    {
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] selectCoords = { new(165, 70) };

      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("5 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
    }

    [Then(@"the estimator sets one segment to uncounted")]
    public void ThenTheEstimatorSetsOneSegmentToUncounted()
    {
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] selectCoords = { new(209, 68) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("9.60 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator deletes a point in the run")]
    public void WhenTheEstimatorDeletesAPointInTheRun()
    {
      PointCoords[] selectSourceLengthCoords = { new(85, 200) };
      PointCoords[] deselectCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectSourceLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "delete");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectSourceLengthCoords);
      Assert.Equal("6 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("4 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("14.93 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator merges two separate three segment length runs")]
    public void WhenTheEstimatorMergesTwoSeparateThreeSegmentLengthRuns()
    {
      PointCoords[] mergeSelectCoords = { new(85, 200) };
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] DrawCoords1 = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] DrawCoords2 = { new(85, 200), new(150, 200), new(250, 200) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();

      if (isLinked)
      {
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", DrawCoords1);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }
      else
      {
        _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", DrawCoords1);
      }
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", DrawCoords2);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeSelectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      Assert.Equal("7 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("5 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("17.60 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    #endregion Scenario: Merge unlinked length runs, delete a point in the run, paste on different scaled drawing, uncount points and segments

    #region Scenario: Draw run with unique adder values, update adder value on side panel, split run on adder point

    [Then(@"the estimator splits the run on the adder point")]
    public void ThenTheEstimatorSplitsTheRunOnTheAdderPoint()
    {
      PointCoords[] selectCoords1 = { new(350, 85) };
      PointCoords[] selectCoords2 = { new(85, 85) };
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] splitLinked = { new(550, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      if (isLinked)
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(350, 85, "split"); 
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(splitLinked);
      }
      else
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(350, 85, "split");
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);

      // Validate the first split
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords1);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("2 of 2", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("241.94 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      Assert.Equal("3 @ 75 m = 225 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAddersValues(0));
      _assertHelper.LengthAdderAssertHelper("16.94 m");

      // Validate the second split
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords2);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("321.67 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      Assert.Equal("4 @ 75 m = 300 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAddersValues(0));

      _assertHelper.LengthAdderAssertHelper("21.67 m");
    }

    [When(@"the estimator draws a length annotation with unique adder values")]
    public void WhenTheEstimatorDrawsALengthAnnotationWithUniqueAdderValues()
    {
      PointCoords[] DrawCoords1 = { new(85, 85), new(150, 85) };
      PointCoords[] DrawCoords2 = { new(250, 85) };
      PointCoords[] DrawCoords3 = { new(350, 85) };
      PointCoords[] DrawCoords4 = { new(450, 85) };
      PointCoords[] DrawCoords5 = { new(550, 85) };
      PointCoords[] selectCoords = { new(85, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _lengthHelper.SetVerticalTakeoffMode("adders");
      if (isLinked)
      {
        _debugToolsSidePanelHelper.DrawLinkedLengthWithMultipleAdders(DrawCoords1, DrawCoords2, DrawCoords3, DrawCoords4, DrawCoords5);
      }
      else
      {
        _lengthHelper.DrawUnlinkedLengthWithMultipleAdders(DrawCoords1, DrawCoords2, DrawCoords3, DrawCoords4, DrawCoords5);
      }

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_addersMetric);
      Assert.Equal("2 @ 10 m = 20 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAddersValues(0));
      _assertHelper.LengthAdderAssertHelper("39.38 m");
    }

    [When(@"the estimator updates the adder value on the side panel")]
    public void WhenTheEstimatorUpdatesTheAdderValueOnTheSidePanel()
    {
      PointCoords[] selectPoint = { new(85, 85) };
      PointCoords[] deselectLengthCoords = { new(500, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint);
      _lengthHelper.UpdateElevationValueAnnotationPropertiesSidePanel("100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal("1 @ 100 m = 100 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAddersValues(0));
      Assert.Equal("2 @ 10 m = 20 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAddersValues(1));
      Assert.Equal("2 @ 25 m = 50 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAddersValues(2));
      _assertHelper.LengthAdderAssertHelper("39.38 m");

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPoint);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _lengthHelper.UpdateElevationValueAnnotationPropertiesSidePanel("75");

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPoint);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal("6 @ 75 m = 450 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAddersValues(0));
      _assertHelper.LengthAdderAssertHelper("39.38 m");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsClosed();
    }

    #endregion Scenario: Draw run with unique adder values, update adder value on side panel, split run on adder point

    #region Scenario: Draw run with elevation change, update elevation value on side panel, insert point, splt run on segment

    [Then(@"the estimator inserts a point in the run")]
    public void ThenTheEstimatorInsertsAPointInTheRun()
    {
      PointCoords[] selectPoint = { new(85, 85) };
      PointCoords[] deselectLengthCoords = { new(500, 500) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(295, 85, "addPoint");
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(selectPoint);
      Assert.Equal("9 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("6 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("129.79 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator splits the run on segment")]
    public void ThenTheEstimatorSplitsTheRunOnSegment()
    {
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] selectCoords1 = { new(550, 85) };
      PointCoords[] selectCoords2 = { new(85, 85) };
      PointCoords[] splitLinked = { new(550, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      if (isLinked)
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(400, 85, "split");
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(splitLinked);
      }
      else
      {
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(400, 85, "split");
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords1);
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("2 of 2", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("8.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords2);
      Assert.Equal("8 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("5 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("121.32 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator draws a length run with elevation changes")]
    public void WhenTheEstimatorDrawsALengthRunWithElevationChanges()
    {
      PointCoords[] DrawCoords1 = { new(85, 85), new(150, 85) };
      PointCoords[] DrawCoords2 = { new(250, 85), new(350, 85) };
      PointCoords[] DrawCoords3 = { new(450, 85), new(550, 85) };
      PointCoords[] selectPoint = { new(85, 85) };

      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _lengthHelper.SetVerticalTakeoffMode("elevation");
      if (isLinked)
      {
        _debugToolsSidePanelHelper.DrawLinkedLengthWithElevationChange("elevation", DrawCoords1, DrawCoords2, DrawCoords3);
      }
      else
      {
        _lengthHelper.DrawUnlinkedLengthWithElevationChange("elevation", DrawCoords1, DrawCoords2, DrawCoords3);
      }


      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_elevationImperial);
    }

    [When(@"the estimator updates the elevation value on the side panel")]
    public void WhenTheEstimatorUpdatesTheElevationValueOnTheSidePanel()
    {
      PointCoords[] selectPoint = { new(85, 85) };
      PointCoords[] deselectLengthCoords = { new(500, 500) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _lengthHelper.UpdateElevationValueAnnotationPropertiesSidePanel("100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal("8 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("5 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("129.79 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    #endregion Scenario: Draw run with elevation change, update elevation value on side panel, insert point, splt run on segment

    #region Scenario: Draw unlinked multi page run with disconnected segments across two drawings, moves a point and deletes continuation point

    [Then(@"the estimator deletes the continuation point")]
    public void ThenTheEstimatorDeletesTheContinuationPoint()
    {
      PointCoords[] deSelectLengthCoords = { new(300, 85) };
      PointCoords[] selectLengthCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "delete");
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("You cannot delete a linked point to a run on another drawing", _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator moves a point in the multi page run")]
    public void ThenTheEstimatorMovesAPointInTheMultiPageRun()
    {
      RectangleCoords moveStartEndCoords = new(85, 85, 300, 300);
      PointCoords[] deSelectLengthCoords = { new(500, 500) };
      PointCoords[] selectLengthCoords = { new(150, 150) };
      PointCoords[] selectLengthCoords2 = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords2);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      Assert.Equal("7 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("21.75 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(0);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords2);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords2);
      Assert.Equal("7 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("21.75 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator draws a multi page length run with disconnected segments across two drawings")]
    public void WhenTheEstimatorDrawsAMultiPageLengthRunWithDisconnectedSegmentsAcrossTwoDrawings()
    {
      PointCoords[] drawing1Coords = { new(85, 85), new(150, 85), new(250, 85) };
      PointCoords[] drawing2Coords = { new(85, 85), new(150, 150) };
      PointCoords[] disconnectedCoords = { new(300, 150), new(450, 150) };
      PointCoords[] selectPoint = { new(85, 85) };
      PointCoords[] selectPoint2 = { new(250, 85) };
      PointCoords[] selectPoint3 = { new(450, 150) };
      PointCoords[] deselectLengthCoords = { new(500, 500) };
      PointCoords[] continuationPoint1 = { new(72, 85) };
      PointCoords[] continuationPoint2 = { new(262, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      if (isLinked)
      {
        _debugToolsSidePanelHelper.DrawLinkedMultiPageRunAcross2Drawings(drawing1Coords, drawing2Coords);
      }
      else
      {
        _lengthHelper.DrawUnlinkedMultiPageRunAcross2Drawings(drawing1Coords, drawing2Coords);
      }
      _canvasKeyboardShortcutsHelper.DisconnectedDefaultKeyboardShortcut();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(disconnectedCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _linkedViewHelper.VerifyLinkedViewLinkText(selectPoint, continuationPoint1, "MultiPageDrawing1");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint3);
      Assert.Equal("7 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("21.75 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(0);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _linkedViewHelper.VerifyLinkedViewLinkText(selectPoint2, continuationPoint2, "MultiPageDrawing2");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint);
      Assert.Equal("7 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("21.75 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
    }

    [When(@"the estimator renames the drawing and verifies the continuation point")]
    public void WhenTheEstimatorRenamesTheDrawingAndVerifiesTheContinuationPoint()
    {
      PointCoords[] selectPoint = { new(85, 85) };
      PointCoords[] continuationPoint1 = { new(72, 85) };
      PointCoords[] deselectLengthCoords = { new(500, 500) };
      _drawingRenameHelper.ManualRenameActiveDrawingCanvas("_renamedDrawing");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _linkedViewHelper.VerifyLinkedViewLinkText(selectPoint, continuationPoint1, "_renamedDrawing");
    }

    #endregion Scenario: Draw unlinked multi page run with disconnected segments across two drawings, moves a point and deletes continuation point

    #region Scenario: Draw run with polar mode, perform undo, change drawing sale

    [Then(@"estimator calibrates the drawings scale for the length")]
    public void ThenEstimatorCalibratesTheDrawingsScaleForTheLength()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] calibrateCoords = { new(700, 450), new(900, 450) };

      _canvasScaleHelper.CalibrateDrawingScale(calibrateCoords, "100");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("29.56 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator changes the scale on the drawings page for the length")]
    public void ThenTheEstimatorChangesTheScaleOnTheDrawingsPageForTheLength()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deselectCoords = { new(300, 300) };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingsHelper.ClickScaleDropdownUpdateScale(1, "3/16\" = 1'");
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("4.17 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator updates the canvas drawing scale for the length")]
    public void ThenTheEstimatorUpdatesTheCanvasDrawingScaleForTheLength()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deselectCoords = { new(300, 300) };

      _canvasSetupHelper.SetScale(_imperialScales.threeSixteenthToOne, "canvas");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("12.52 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator draws a length run with polar mode")]
    public void WhenTheEstimatorDrawsALengthRunWithPolarMode()
    {
      PointCoords[] fivePointDrawCoordsPolar = { new(85, 85), new(100, 100), new(150, 100), new(200, 100), new(250, 100), new(300, 100) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _userSettingsHelper.ClickAngleIntervalOptionIfNotAlreadySelected("90°");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      if (isLinked)
      {
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", fivePointDrawCoordsPolar);
      }
      else
      {
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", fivePointDrawCoordsPolar);
      }
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    }

    [When(@"the the estimator perform an undo while in run")]
    public void WhenTheTheEstimatorPerformAnUndoWhileInRun()
    {
      PointCoords[] selectCoords = { new(85, 85) };
      PointCoords[] deSelectCoords = { new(500, 500) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _graphicalTakeoffAnnotationSidePanelPage.WaitForFlyoutText("Total Count: 6 of 6");
      _canvasKeyboardShortcutsHelper.UndoDefaultKeyboardShortcut();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForFlyoutText("Total Count: 5 of 5");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 100, "undo");
      _graphicalTakeoffAnnotationSidePanelPage.WaitForFlyoutText("Total Count: 4 of 4");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.IsAnnotationDetailsSidePanelOpen();
      _assertHelper.CanvasAnnotationLinkStateHelper(isLinked ? _linkedState : _unlinkedState);
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("6.26 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    #endregion Scenario: Draw run with polar mode, perform undo, change drawing sale

    [Then(@"the estimator validates the three segment length Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheThreeSegmentLengthAnnotationPropertiesSidePanel()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_linkedState);
      _assertHelper.LengthAnnotationAssertHelper(_threeSegmentImperial);
    }

    [When(@"the estimator draws one segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(200, 200)};

      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator links the unlinked length annotation to estimating")]
    public void WhenTheEstimatorLinksTheUnlinkedLengthAnnotationToEstimating()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(100, 85) };
      PointCoords[] deselectCoords = { new(300, 300) };

      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicLinkedLengthDraw");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", xyPointCoords);
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Length", selectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
    }

    #region Methods to Review for deletion or refactor as they may be used elsewhere : Future Ticket HON-#####

    [Then(@"the estimator validates the unlinked one segment length Annotation Properties Side Panel for (.*)")]
    [Then(@"the estimator validates the unlinked one segment length on old drawing revision for '([^']*)'")]
    public void ThenIValidateTheUnlinkedOneSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_unlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_expected1SegmentLengthData);
    }

    public void UnlinkedLengthIncreasedByAddToRunValidation()
    {
      _assertHelper.LengthAnnotationAssertHelper(_expectedAddToRun1SegmentLengthData);
    }

    [When(@"the estimator draws one segment unlinked length annotation on default layer with default style")]
    public void WhenIDrawOneSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 200) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawUnlinkedLengthAnnotation(xyPointCoords);
    }

    private void DrawUnlinkedLengthAnnotation(PointCoords[] xyPointCoords)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
    #endregion Methods to Review for deletion or refactor as they may be used elsewhere : Future Ticket HON-#####
  }
}
