using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingCompare.Helper;
using MEP.automation.drawingCompare.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingCompare
{
  [Binding]
  internal class DrawingCompareFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Length Data

    private static LengthData _expected3SegmentLengthData;
    private static LengthData _threeSegmentImperial;
    private static LengthData _threeSegmentMetric;
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

    #endregion Length Data

    #region Common Annotation Data

    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Common Drawing Compare Data

    private DrawingData drawingCompareCommon = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

    #endregion Common Drawing Compare Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DrawingCompareHelper _drawingCompareHelper;
    private DrawingComparePage _drawingComparePage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private bool _isMetric;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public DrawingCompareFeatureSteps
    (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasDrawingDropdownPage canvasDrawingDropdownPage,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    CanvasSetupHelper canvasSetupHelper,
    CanvasToasterPage canvasToasterPage,
    DebugToolsSidePanelHelper debugToolsSidePanelHelper,
    DrawingCompareHelper drawingCompareHelper,
    DrawingComparePage drawingComparePage,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
    LC_AssertHelper assertHelper,
    ScenarioContext scenarioContext,
    WaitHelper waitHelper
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _drawingCompareHelper = drawingCompareHelper;
      _drawingComparePage = drawingComparePage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      _defaultStyleData = common[15];
      _expectedAnnotationType = common[17];
      _expectedLinkState = common[13];
      _threeSegmentImperial = data[3];
      _threeSegmentMetric = data[5];
    }

    #endregion Constructor

    [Then(@"the estimator deletes the saved overlay")]
    public void ThenTheEstimatorDeletesTheSavedOverlay()
    {
      _drawingComparePage.ClickSavedOverlayInSidePanel();
      _drawingComparePage.ClickDeleteOverlayButton();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("Overlay was successfully deleted", _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator exports the saved overlay")]
    public void ThenTheEstimatorExportsTheSavedOverlay()
    {
      _drawingComparePage.ClickExportOverlayButton();
      _waitHelper.PowerNap("large");
      _drawingComparePage.ClickOverlayListItem(0);
      _drawingComparePage.ClickExportOverlayConfirmButton();

      var driver = _drawingComparePage.WebDriver;

      // Wait for the file to be downloaded - pass driver
      bool isFileDownloaded = FileDownloadHelper.WaitForFileDownload("NewOverlay.pdf", driver);
      Assert.True(isFileDownloaded, "The expected file was not downloaded within the 1 minute timeout period.");

      // Get the file size in KB and validate it - pass driver
      var fileSizeInKb = FileDownloadHelper.GetDownloadedFileSizeInKb("NewOverlay.pdf", driver);
      Assert.InRange(fileSizeInKb, 1400, 1550);

      _drawingComparePage.ClickExportSavedOverlayCancelButton();
    }

    [Then(@"the estimator validates the compare was not completed")]
    public void ThenTheEstimatorValidatesTheCompareWasNotCompleted()
    {
      var expectedDrawingsNames = new string[] { "MultiPageDrawing1", "MultiPageDrawing2", "MultiPageDrawing3", "MultiPageDrawing4" };
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      var actualDrawingsNames = _canvasDrawingDropdownPage.ReturnTextOfAllDropdownDrawingList();
      Assert.Equal(expectedDrawingsNames, actualDrawingsNames);
    }

    [Then(@"the estimator validates the linked length annotation is present on resulting compare to drawing")]
    public void ThenTheEstimatorValidatesTheLinkedLengthAnnotationIsPresentOnResultingCompareToDrawing()
    {
      PointCoords[] xyPointCoordsSelect = { new(85, 85) };
      PointCoords[] xyPointCoordsDeselect = { new(250, 250) };

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsSelect);
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expected3SegmentLengthData);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsDeselect);
    }

    [Then(@"the estimator validates the saved overlay is created")]
    public void ThenTheEstimatorValidatesTheSavedOverlayIsCreated()
    {
      _waitHelper.PowerNap("large");
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickViewSavedOverlayButton(1);
      _waitHelper.PowerNap("large");
      Assert.Equal("MultiPageDrawing1 vs. MultiPageDrawing2", _drawingComparePage.ReturnTextSavedOverlayName());
    }

    [When(@"the estimator compares two drawings that contain annotations")]
    public void WhenTheEstimatorComparesTwoDrawingsThatContainAnnotations()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();

      // draw annotation on Drawing 1
      PointCoords[] xyPointCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Switch to drawing 2
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _waitHelper.PowerNap("large");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _waitHelper.PowerNap("large");

      // draw annotation on Drawing 2
      PointCoords[] xyPointCoords1 = { new(85, 85), new(100, 100), new(200, 200), new(250, 250) };
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

      // Swith back to Drawing 1
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(0);
      _waitHelper.PowerNap("large");

      // create Saved Overlay
      _drawingCompareHelper.CreateSavedOverlayNoCompare();
    }

    [When(@"the estimator creates then overwrites an existing saved overlay")]
    public void WhenTheEstimatorCreatesThenOverwritesAnExistingSavedOverlay()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      // creates the initial Saved Overlay
      _drawingCompareHelper.CreateSavedOverlayNoCompare();
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      Assert.Equal("MultiPageDrawing1 vs. MultiPageDrawing2", _drawingComparePage.ReturnTextSavedOverlayName());
      // overwrites the existing Saved Overlay
      _drawingCompareHelper.OverwriteSavedOverlay();
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      Assert.Equal("NewOverlay", _drawingComparePage.ReturnTextSavedOverlayName());
    }

    [When(@"the estimator draws a linked length and performs a drawing compare with auto alignment")]
    public void WhenTheEstimatorDrawsALinkedLengthAndPerformsADrawingCompareWithAutoAlignment()
    {
      PerformDrawingCompareWithAlignmentLinkedAnnotation("autoalignment");
    }

    [When(@"the estimator draws a linked length and performs a drawing compare with manual alignment")]
    public void WhenTheEstimatorDrawsALinkedLengthAndPerformsADrawingCompareWithManualAlignment()
    {
      PerformDrawingCompareWithAlignmentLinkedAnnotation("manualAlignment");
    }

    [When(@"the estimator modifies transparency settings for red and blue channels")]
    public void WhenTheEstimatorModifiesTransparencySettingsForRedAndBlueChannels()
    {
      _drawingComparePage.ClickViewSavedOverlayButton(1);
      _drawingComparePage.MoveTransparencySlider(1, 25);
      _drawingComparePage.ClickSavedOverlayHeaderText();
      _drawingComparePage.MoveTransparencySlider(2, 20);
      _waitHelper.PowerNap("large");
      _drawingComparePage.ClickSavedOverlayHeaderText();
      _drawingComparePage.ClickViewSavedOverlayButton(1);
      _canvasSetupHelper.GoToDrawingsAndClickTakeoffLink();
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickViewSavedOverlayButton(1);
      Assert.Equal("25%", _drawingComparePage.ReturnTextRedBlueChannelTransparencyValue(0));
      Assert.Equal("20%", _drawingComparePage.ReturnTextRedBlueChannelTransparencyValue(1));
    }

    private void PerformDrawingCompareWithAlignmentLinkedAnnotation(string alignmentOption)
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(100, 85),
        new(200, 85),
        new(250, 85)
      };

      _expected3SegmentLengthData = _threeSegmentImperial;
      _expectedStyleData = _defaultStyleData;

      if (_isMetric)
      {
        _expected3SegmentLengthData = _threeSegmentMetric;
        _expectedStyleData = _defaultStyleData;
      }

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("autoAlignment");
    }
  }
}
