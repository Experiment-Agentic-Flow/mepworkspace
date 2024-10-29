using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.BasicDraw
{
  [Binding]
  internal class BasicDrawUnlinkedLengthAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customAnnotationDescription;
    private static CommonAnnotationData _customPointStyle;
    private static CommonAnnotationData _customPointText;
    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static LengthData _expected1SegmentLengthData;
    private static LengthData _expected3SegmentLengthData;
    private static LengthData _expectedAddToRun1SegmentLengthData;
    private static CommonAnnotationData _expectedAnnotationDescription;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedFillColorData;
    private static CommonAnnotationData _expectedLayerData;
    private static CommonAnnotationData _expectedLineColorData;
    private static CommonAnnotationData _expectedLineStyleData;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedOutlineColorData;
    private static CommonAnnotationData _expectedPointData;
    private static CommonAnnotationData _expectedPointText;
    private static CommonAnnotationData _expectedStrokeWidthData;
    private static CommonAnnotationData _expectedStyleData;

    private static LengthData _oneAddToRunSegmentImperial;

    private static LengthData _threeSegmentImperial;

    private static LengthData _threeSegmentMetric;

    //private static CommonAnnotationData _expectedTransparencyData;
    //private static CommonAnnotationData _expectedUserNameData;
    private static CommonAnnotationData _updatedStyleData;

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LengthHelper _lengthHelper;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];
    private CanvasToasterMessages deleteAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    #endregion Common Annotation Data

    #region Length Data
    #endregion Length Data

    #region Private Variables
    #endregion Private Variables

    #region Constructor

    public BasicDrawUnlinkedLengthAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper,
     ScenarioContext scenarioContext,
     LengthHelper lengthHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasToasterPage canvasToasterPage,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
      _lengthHelper = lengthHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasToasterPage = canvasToasterPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    [Then(@"the estimator validates the unlinked one segment length Annotation Properties Side Panel for (.*)")]
    [Then(@"the estimator validates the unlinked one segment length on old drawing revision for '([^']*)'")]
    public void ThenIValidateTheUnlinkedOneSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expected1SegmentLengthData);
    }

    [Then(@"the estimator validates the unlinked three segment length Annotation Properties Side Panel")]
    public void ThenIValidateTheUnlinkedThreeSegmentLengthAnnotationPropertiesSidePanel()
    {
      UnlinkedGeneralPropertiesValidation();
      UnlinkedLength3SegmentPropertiesValidation();
    }

    [Then(@"the estimator copy and pastes the unlinked run on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesTheUnlinkedRunOnTheSameDrawing()
    {
      PointCoords[] deselectLengthCoords = { new(500, 500) };
      PointCoords[] selectPastedLengthCoords = { new(540, 515) };
      PointCoords[] selectSourceLengthCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(500, 500, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPastedLengthCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("44.82 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator deletes the custom style")]
    public void ThenTheEstimatorDeletesTheCustomStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _settingsStyleHelper.NavigateToStylePageDeleteStyleByName();
    }

    [Then(@"the estimator deletes the unlinked length run")]
    public void ThenTheEstimatorDeletesTheUnlinkedLengthRun()
    {
      PointCoords[] selectSourceLengthCoords = { new(85, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSourceLengthCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "delete");
      Assert.Equal(deleteAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator locks the unlinked length via the context menu")]
    public void ThenTheEstimatorLocksTheUnlinkedLengthViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [Then(@"the estimator pastes the unlinked run on a different scaled drawing")]
    public void ThenTheEstimatorPastesTheUnlinkedRunOnADifferentScaledDrawing()
    {
      PointCoords[] selectSource = { new(85, 200) };
      PointCoords[] selectPasted = { new(47, 61) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectSource);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 200, "copy");
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(100, 100, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPasted);
      Assert.Equal("6 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("4 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("14.93 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator performs an add to run and verifies unlinked length quantities")]
    public void ThenTheEstimatorPerformsAnAddToRunAndVerifiesUnlinkedLengthQuantities()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150), new(400, 85) };
      PointCoords[] xyPointCoordsSelect = { new(85, 85) };

      _lengthHelper.AddToRunForLength(85, 85, xyPointCoordsAddToRun);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
      _assertHelper.LengthAnnotationAssertHelper(_oneAddToRunSegmentImperial);
    }

    [Then(@"the estimator sets one point to uncounted")]
    public void ThenTheEstimatorSetsOnePointToUncounted()
    {
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] selectCoords = { new(47, 61) };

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
      PointCoords[] selectCoords = { new(164, 174) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("9.60 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator validates the unlinked three segment length drawn on custom layer and style on the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheUnlinkedThreeSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanel()
    {
      UnlinkedGeneralPropertiesValidation();
      UnlinkedLength3SegmentPropertiesValidation();
    }

    public void UnlinkedGeneralPropertiesValidation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLayerData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      //_assertHelper.CanvasStylePropertiesAssertHelper(_expectedUserNameData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedFillColorData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedOutlineColorData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLineColorData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedLineStyleData);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStrokeWidthData);
      //_assertHelper.CanvasStylePropertiesAssertHelper(_expectedTransparencyData);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState); ;
    }

    public void UnlinkedLengthIncreasedByAddToRunValidation()
    {
      _assertHelper.LengthAnnotationAssertHelper(_expectedAddToRun1SegmentLengthData);
    }

    [When(@"the estimator draws one segment unlinked length annotation on default layer with default style")]
    public void WhenIDrawOneSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(200, 200) };

      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      DrawUnlinkedLengthAnnotation(xyPointCoords);
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style")]
    public void WhenIDrawThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_threeSegmentImperial);
    }

    [When(@"the estimator deletes a point in the unlinked run")]
    public void WhenTheEstimatorDeletesAPointInTheUnlinkedRun()
    {
      PointCoords[] selectSourceLengthCoords = { new(85, 200) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "delete");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectSourceLengthCoords);
      Assert.Equal("6 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("4 of 5", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("14.93 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator draws a three segment unlinked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAThreeSegmentUnlinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("custom", xyPointCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_customStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_threeSegmentMetric);
    }

    [When(@"the estimator draws a three segment unlinked length annotation with unique adder values")]
    public void WhenTheEstimatorDrawsAThreeSegmentUnlinkedLengthAnnotationWithUniqueAdderValues()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _lengthHelper.DrawUnlinkedLengthWithAdders();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.CanvasStylePropertiesAssertHelper(_defaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_threeSegmentImperial);
    }

    [When(@"the estimator merges two separate three segment unlinked length runs")]
    public void WhenTheEstimatorMergesTwoSeparateThreeSegmentUnlinkedLengthRuns()
    {
      PointCoords[] mergeSelectCoords = { new(85, 200) };
      PointCoords[] deselectCoords = { new(500, 500) };
      PointCoords[] DrawCoords1 = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] DrawCoords2 = { new(85, 200), new(150, 200), new(250, 200) };

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", DrawCoords1);
      _lengthHelper.DrawUnlinkedLengthOnLayerStyle("default", DrawCoords2);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "merge");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(mergeSelectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      Assert.Equal("7 of 7", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("5 of 6", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("17.60 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator moves a point in the unlinked length run to a new location")]
    public void WhenTheEstimatorMovesAPointInTheUnlinkedLengthRunToANewLocation()
    {
      RectangleCoords moveStartEndCoords = new(200, 85, 300, 300);
      PointCoords[] deSelectLengthCoords = { new(500, 500) };
      PointCoords[] selectLengthCoords = { new(300, 300) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectLengthCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectLengthCoords);
      Assert.Equal("4 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("44.82 m", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator updates the unlinked length style and point properties")]
    public void WhenTheEstimatorUpdatesTheUnlinkedLengthStyleAndPointProperties()
    {
      _expectedPointData = _customPointStyle;
      _expectedPointText = _customPointText;
      _expectedAnnotationDescription = _customAnnotationDescription;
      PointCoords[] selectCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _lengthHelper.UpdateLengthStyleAndPointProperties();
      _assertHelper.CanvasStylePropertiesAssertHelper(_updatedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_threeSegmentImperial);
      _assertHelper.PointPropertiesAssertHelper(_expectedPointData);
      Assert.Equal("LCN_Test", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPointTextField());
      _assertHelper.AnnotationDescriptionAssertHelper(_expectedAnnotationDescription);
    }

    private void DrawUnlinked3SegmentLengthAnnotationCustomStyleLayer()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(100, 85),
        new(200, 85),
        new(250, 85)
      };

      _expected3SegmentLengthData = _threeSegmentImperial;
      _expectedStyleData = _customStyleData;
      _expectedLayerData = _customStyleData;
      //_expectedUserNameData = _customStyleData;
      _expectedFillColorData = _customStyleData;
      _expectedOutlineColorData = _customStyleData;
      _expectedLineColorData = _customStyleData;
      _expectedLineStyleData = _customStyleData;
      _expectedStrokeWidthData = _customStyleData;
      //_expectedTransparencyData = _customStyleData;

      if (_isMetric)
      {
        _expected3SegmentLengthData = _threeSegmentMetric;
        _expectedStyleData = _customStyleData;
        _expectedLayerData = _customStyleData;
        //_expectedUserNameData = _customStyleData;
        _expectedFillColorData = _customStyleData;
        _expectedOutlineColorData = _customStyleData;
        _expectedLineColorData = _customStyleData;
        _expectedLineStyleData = _customStyleData;
        _expectedStrokeWidthData = _customStyleData;
        //_expectedTransparencyData = _customStyleData;
      }

      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawUnlinkedLengthAnnotation(xyPointCoords);
    }

    private void DrawUnlinked3SegmentLengthAnnotationDefaultStyleLayer()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(100, 85),
        new(200, 85),
        new(250, 85)
      };

      _expected3SegmentLengthData = _threeSegmentImperial;
      _expectedAddToRun1SegmentLengthData = _oneAddToRunSegmentImperial;
      _expectedStyleData = _defaultStyleData;
      _expectedLayerData = _defaultStyleData;
      //_expectedUserNameData = _defaultStyleData;
      _expectedFillColorData = _defaultStyleData;
      _expectedOutlineColorData = _defaultStyleData;
      _expectedLineColorData = _defaultStyleData;
      _expectedLineStyleData = _defaultStyleData;
      _expectedStrokeWidthData = _defaultStyleData;
      //_expectedTransparencyData = _defaultStyleData;

      if (_isMetric)
      {
        _expected3SegmentLengthData = _threeSegmentMetric;
        _expectedStyleData = _defaultStyleData;
        _expectedLayerData = _defaultStyleData;
        //_expectedUserNameData = _defaultStyleData;
        _expectedFillColorData = _defaultStyleData;
        _expectedOutlineColorData = _defaultStyleData;
        _expectedLineColorData = _defaultStyleData;
        _expectedLineStyleData = _defaultStyleData;
        _expectedStrokeWidthData = _defaultStyleData;
        //_expectedTransparencyData = _defaultStyleData;
      }
      //_graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void DrawUnlinkedLengthAnnotation(PointCoords[] xyPointCoords)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void InitializeData()
    {
      _expectedLinkState = common[14];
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
      _expectedLinkState = common[14];
    }

    #endregion Constructor

    #region Scenario: Draw a 3 segment unlinked length, update style properties, add to run and lock via context menu
    #endregion Scenario: Draw a 3 segment unlinked length, update style properties, add to run and lock via context menu

    #region Scenario: Draw a 3 segment unlinked length with custom layer and style, update layer, move point and copy paste on same drawing
    #endregion Scenario: Draw a 3 segment unlinked length with custom layer and style, update layer, move point and copy paste on same drawing

    #region Scenario: Merge unlinked length runs, delete a point in the run, paste on different scaled drawing
    #endregion Scenario: Merge unlinked length runs, delete a point in the run, paste on different scaled drawing

    #region
    #endregion

    private void UnlinkedLength3SegmentPropertiesValidation()
    {
      _assertHelper.LengthAnnotationAssertHelper(_expected3SegmentLengthData);
    }
  }
}
