using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.AutoCount;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Sdk;

namespace liveCount_e2e.Steps.Annotations.PrimaryAutoCount.BasicDraw
{
  [Binding]
  public class PrimaryAutoCountFeatureSteps
  {
    #region Auto Count Data

    private static AutoCountProperties _customRotation80Confidence;
    private static AutoCountProperties _customRotation80ConfidenceDrawnCount;
    private static AutoCountProperties _customRotationPrimaryUncountedSearchResults;
    private static AutoCountProperties _drawnCountDeletedPoint;
    private static AutoCountProperties _drawnCountWorkspace;
    private static AutoCountProperties _expectedAutoCountData;
    private static AutoCountProperties _expectedDrawnCount;
    private static AutoCountProperties _expectedDrawnCountReviewOnDrawing;
    private static AutoCountProperties _expectedUncountedSearchResults;
    private static AutoCountProperties _missingResultsAdded;
    private static AutoCountProperties _ninetyRotation70Confidence;
    private static AutoCountProperties _ninetyRotation70ConfidenceDrawnCount;
    private static AutoCountProperties _ninetyRotationPrimaryUncountedSearchResults;
    private static AutoCountProperties _originalRotation50Confidence;
    private static AutoCountProperties _originalRotation50ConfidenceDrawnCount;
    private static AutoCountProperties _originalRotationPrimaryUncountedSearchResults;
    private static AutoCountProperties _returnedCountWorkspace;
    private static AutoCountProperties _reviewOnDrawingUncounted;
    private static AutoCountProperties _updatedSearchArea;
    private static List<AutoCountProperties> data = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"));
    private AutoCountProperties rotationOption = data[6];

    #endregion Auto Count Data

    #region Auto Count Slider Data

    private static List<ValuesSliderAutoCount> slider = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"));
    private ValuesSliderAutoCount sliderConfidence = slider[0];
    private ValuesSliderAutoCount sliderInterval = slider[3];

    #endregion Auto Count Slider Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Toast Snackbar Data

    private static List<ToasterSnackBarMessaging> message = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"));
    private ToasterSnackBarMessaging toasterMessaging = message[1];

    #endregion Toast Snackbar Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private HeaderPage _headerPage;
    private ImageComparisonHelper _imageComparisonHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LengthHelper _lengthHelper;
    private ManualCountHelper _manualCountHelper;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public PrimaryAutoCountFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      HeaderPage headerPage,
      ImageComparisonHelper imageComparisonHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      LengthHelper lengthHelper,
      LC_AssertHelper assertHelper,
      ManualCountHelper manualCountHelper,
      SettingsStyleHelper settingsStyleHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _headerPage = headerPage;
      _imageComparisonHelper = imageComparisonHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _lengthHelper = lengthHelper;
      _manualCountHelper = manualCountHelper;
      _waitHelper = waitHelper;

      _originalRotation50Confidence = data[0];
      _ninetyRotation70Confidence = data[1];
      _customRotation80Confidence = data[2];
      _originalRotation50ConfidenceDrawnCount = data[4];
      _ninetyRotation70ConfidenceDrawnCount = data[14];
      _customRotation80ConfidenceDrawnCount = data[15];
      _returnedCountWorkspace = data[20];
      _drawnCountWorkspace = data[21];
      _originalRotationPrimaryUncountedSearchResults = data[25];
      _ninetyRotationPrimaryUncountedSearchResults = data[26];
      _customRotationPrimaryUncountedSearchResults = data[27];
      _updatedSearchArea = data[28];
      _reviewOnDrawingUncounted = data[29];
      _missingResultsAdded = data[30];
      _expectedDrawnCountReviewOnDrawing = data[31];
      _drawnCountDeletedPoint = data[32];
      _customStyleData = common[16];
    }

    #endregion Constructor

    [Then(@"the estimator deletes a point and validates count on auto count side panel")]
    public void ThenTheEstimatorDeletesAPointAndValidatesCountOnAutoCountSidePanel()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(535, 648, "delete");
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _waitHelper.PowerNap("large");
      _assertHelper.AutoCountPrimaryResultsAssertHelper(_expectedDrawnCount);
    }

    [Then(@"the estimator filters results confidence and validates drawn results")]
    public void ThenTheEstimatorFiltersResultsConfidenceAndValidatesDrawnResults()
    {
      PointCoords[] xyPointCoords = { new(535, 501) };

      DrawPrimaryAutoCountResultsAtConfidence(0, 96);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(_expectedDrawnCount.primaryAutoCountSearchCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator validates search is deleted")]
    public void ThenTheEstimatorValidatesSearchIsDeleted()
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickDeleteAutoCountButton();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(toasterMessaging.deleteExistingAutoCountToaster, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator validates the count of drawn results")]
    public void ThenTheEstimatorValidatesTheCountOfDrawnResults()
    {
      PointCoords[] xyPointCoords = { new(535, 501) };
      PointCoords[] deSelectPointCoords = { new(75, 75) };

      DrawPrimaryAutoCountResults(0);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(_expectedDrawnCount.primaryAutoCountSearchCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectPointCoords);
    }

    [Then(@"the estimator validates the count of draw results by Review On Drawing")]
    public void ThenTheEstimatorValidatesTheCountOfDrawResultsByReviewOnDrawing()
    {
      PointCoords[] xyPointCoords = { new(535, 648) };
      _expectedStyleData = _customStyleData;

      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_expectedStyleData);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(_expectedDrawnCountReviewOnDrawing.primaryAutoCountSearchCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator validates the returned primary search result count")]
    public void ThenTheEstimatorValidatesTheReturnedPrimarySearchResultCount()
    {
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      _assertHelper.AutoCountPrimaryResultsAssertHelper(_expectedAutoCountData);
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      _waitHelper.PowerNap("medium");
      Assert.True(_graphicalTakeoffAutoCountPage.IsSearchAreaImageDisplayed());
    }

    [Then(@"the estimator visually verifies that existing annotations are not displayed when in Review on Drawing Mode")]
    public void ThenTheEstimatorVisuallyVerifiesThatExistingAnnotationsAreNotDisplayedWhenInReviewOnDrawingMode()
    {
      PointCoords[] LengthCoords = { new(85, 85), new(100, 85), new(200, 85), new(250, 85) };
      PointCoords[] CountCoords = { new(85, 150), new(100, 150), new(200, 150), new(250, 150) };
      _lengthHelper.DrawBasicUnlinkedLength(LengthCoords);
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(CountCoords);
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickReviewOnDrawingButton();
      _waitHelper.PowerNap("large");
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
      (
      "baselineReviewOnDrawingCanvas.webp",
      "actualReviewOnDrawingCanvas.webp",
      "croppedReviewOnDrawingCanvas.webp"
      ));
    }

    [Then(@"the estimator visually verifies the review on drawing annotations")]
    public void ThenTheEstimatorVisuallyVerifiesTheReviewOnDrawingAnnotations()
    {
      PointCoords[] xyPointCoords = {
        new(530, 500),
        new(730, 500),
        new(900, 500),
        new(1080, 500),
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("large");
      Assert.True(_imageComparisonHelper.TakeScreenshotAndCompare
      (
      "baselineReviewOnDrawingAnnotations.webp",
      "actualReviewOnDrawingAnnotations.webp",
      "croppedReviewOnDrawingAnnotations.webp"
      ));
    }

    [When(@"the estimator adds missing results via review on drawing")]
    public void WhenTheEstimatorAddsMissingResultsViaReviewOnDrawing()
    {
      PointCoords[] xyPointCoords = {
        new(579, 576),
        new(1164, 576),
        new(1311, 576),
      };

      _graphicalTakeoffAutoCountPage.ClickAddMissedSymbolsToggle();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAutoCountPage.ClickAddMissedSymbolsToggle();
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      Assert.Equal(_missingResultsAdded.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextReviewOnDrawingUncountedResults());
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountModalReviewOnDrawing();
    }

    [When(@"the estimator creates a primary Auto Count with custom rotation")]
    public void WhenTheEstimatorCreatesAPrimaryAutoCountWithCustomRotation()
    {
      _expectedAutoCountData = _customRotation80Confidence;
      _expectedDrawnCount = _customRotation80ConfidenceDrawnCount;
      _expectedUncountedSearchResults = _customRotationPrimaryUncountedSearchResults;

      CreatePrimaryAutoCount(
        _customRotation80Confidence.primaryAutoCountSearchName,
        sliderConfidence.eightyPercent,
        rotationOption.customRotation,
        sliderInterval.fortyFiveDegrees
        );
    }

    [When(@"the estimator creates a primary Auto Count with ninety degree rotation")]
    public void WhenTheEstimatorCreatesAPrimaryAutoCountWithNinetyDegreeRotation()
    {
      _expectedAutoCountData = _ninetyRotation70Confidence;
      _expectedDrawnCount = _ninetyRotation70ConfidenceDrawnCount;
      _expectedUncountedSearchResults = _ninetyRotationPrimaryUncountedSearchResults;

      CreatePrimaryAutoCount(_ninetyRotation70Confidence.primaryAutoCountSearchName, sliderConfidence.seventyPercent, rotationOption.ninetyDegreeRotation);
    }

    [When(@"the estimator creates a primary Auto Count with original rotation")]
    public void WhenTheEstimatorCreatesAPrimaryAutoCountWithOriginalRotation()
    {
      _expectedAutoCountData = _originalRotation50Confidence;
      _expectedDrawnCount = _originalRotation50ConfidenceDrawnCount;
      _expectedUncountedSearchResults = _originalRotationPrimaryUncountedSearchResults;

      CreatePrimaryAutoCount(_originalRotation50Confidence.primaryAutoCountSearchName, sliderConfidence.fiftyPercent, rotationOption.originalRotation);
    }

    [When(@"the estimator creates a primary Auto Count with original rotation in a polygon workspace")]
    public void WhenTheEstimatorCreatesAPrimaryAutoCountWithOriginalRotationInAPolygonWorkspace()
    {
      CreateWorkspaceForAutoCountSearch("PolygonWorkspace");
    }

    [When(@"the estimator creates a primary Auto Count with original rotation in a rectangular workspace")]
    public void WhenTheEstimatorCreatesAPrimaryAutoCountWithOriginalRotationInARectangularWorkspace()
    {
      CreateWorkspaceForAutoCountSearch("RectangularWorkspace");
    }

    [When(@"the estimator deselects search results via review on drawing")]
    public void WhenTheEstimatorDeselectsSearchResultsViaReviewOnDrawing()
    {
      _expectedAutoCountData = _ninetyRotation70Confidence;
      _expectedDrawnCount = _drawnCountDeletedPoint;
      _expectedUncountedSearchResults = _reviewOnDrawingUncounted;

      CreatePrimaryAutoCount(_ninetyRotation70Confidence.primaryAutoCountSearchName, sliderConfidence.seventyPercent, rotationOption.ninetyDegreeRotation);
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountHelper.DeselectResultsReviewOnDrawing();
      _graphicalTakeoffAutoCountPage.ClickAutoCountLayerDropdown();
      _graphicalTakeoffAutoCountPage.ClickSpecificRecordAutoCountLayerComboBox("LCN Auto Layer");
      _graphicalTakeoffAutoCountPage.ClickDrawAndContinueButton();
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      Assert.Equal(_reviewOnDrawingUncounted.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextReviewOnDrawingUncountedResults());
    }

    [When(@"the estimator re-runs the existing primary search with original rotation with new parameters")]
    public void WhenTheEstimatorRe_RunsTheExistingPrimarySearchWithOriginalRotationWithNewParameters()
    {
      _expectedAutoCountData = _ninetyRotation70Confidence;

      CreatePrimaryAutoCount(_originalRotation50Confidence.primaryAutoCountSearchName, sliderConfidence.fiftyPercent, rotationOption.originalRotation);
      _graphicalTakeoffAutoCountHelper.ReRunSearchWithNewParameters(_ninetyRotation70Confidence.primaryAutoCountSearchName, sliderConfidence.seventyPercent, rotationOption.ninetyDegreeRotation);
    }

    [When(@"the estimator redefines the search area for primary auto count with ninety degree rotation")]
    public void WhenTheEstimatorRedefinesTheSearchAreaForPrimaryAutoCountWithNinetyDegreeRotation()
    {
      _expectedAutoCountData = _updatedSearchArea;

      RectangleCoords searchArea1 = new(510, 459, 558, 543);
      RectangleCoords searchArea2 = new(565, 560, 595, 590);

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _graphicalTakeoffAutoCountHelper.LaunchPrimaryAutoCountSearch();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(searchArea1);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickEditSearchAreaButton();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(searchArea2);
      _graphicalTakeoffAutoCountHelper.SetAutoCountSearchParameters(_ninetyRotation70Confidence.primaryAutoCountSearchName, sliderConfidence.seventyPercent, rotationOption.ninetyDegreeRotation);
      _graphicalTakeoffAutoCountPage.ClickCreatePrimarySearchButton();
    }

    private void CreatePrimaryAutoCount(string searchNameAutoCount, int confidenceSliderValue, string rotationOption, int intervalSliderValue = 0)
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      WakeUpPatternService();
      RunPrimaryAutoCountSearch(searchNameAutoCount, confidenceSliderValue, rotationOption, intervalSliderValue);
    }

    private void CreateWorkspaceForAutoCountSearch(string annotationType)
    {
      RectangleCoords xyCoordsRect = new(500, 455, 1115, 700);
      PointCoords[] xyCoordsPoly = {
        new(500, 455),
        new(1115, 455),
        new(1115, 700),
        new(500,700)
      };
      _expectedAutoCountData = _returnedCountWorkspace;
      _expectedDrawnCount = _drawnCountWorkspace;

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      if (annotationType == "RectangularWorkspace")
      {
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationRectangle("RectangularWorkspace", xyCoordsRect);
        _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters();
      }
      else
      {
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("PolygonWorkspace", xyCoordsPoly);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
        _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters();
        _waitHelper.PowerNap("large");
      }
      RunPrimaryAutoCountSearch(_originalRotation50Confidence.primaryAutoCountSearchName, sliderConfidence.fiftyPercent, rotationOption.originalRotation);
    }

    private void DrawPrimaryAutoCountResults(int index)
    {
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(index);
      _waitHelper.PowerNap("large");
      Assert.Equal(_expectedUncountedSearchResults.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextResultsModalUncountedSearchResults());
      _graphicalTakeoffAutoCountPage.ClickDrawAndCloseButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _waitHelper.PowerNap("medium");
    }

    private void DrawPrimaryAutoCountResultsAtConfidence(int index, int confidenceSliderValue = 0)
    {
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(index);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.MoveReturnedSearchConfidenceSliderToValue(confidenceSliderValue);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickDrawAndCloseButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _waitHelper.PowerNap("medium");
    }

    private void RunPrimaryAutoCountSearch
      (
      string searchNameAutoCount,
      int confidenceSliderValue,
      string rotationOption,
      int intervalSliderValue = 0
      )
    {
      RectangleCoords xyRecCoords = new(510, 459, 558, 543);

      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(xyRecCoords, searchNameAutoCount, confidenceSliderValue, rotationOption, intervalSliderValue);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
    }

    private void WakeUpPatternService()
    {
      /// <summary>
      /// The purpose of this is to perform a primary search to wake up the pattern service.
      /// The PowerNaps are to ensure the search has adequate time to start but not enough to complete.
      /// The in progress primary search is deleted.
      /// Once deleted the rest of the test can continue.
      /// </summary>

      RectangleCoords xyRecCoords = new(510, 459, 558, 543);

      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(xyRecCoords, _ninetyRotation70Confidence.primaryAutoCountSearchName, sliderConfidence.seventyPercent, rotationOption.ninetyDegreeRotation);
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickDeleteAutoCountButton();
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
    }
  }
}
