using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AutoCount;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.PrimaryAutoCount.BasicDraw
{
  [Binding]
  public class PrimaryAutoCountFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy462CanvasCoordinates = coordinates[20];
    private CanvasCoordinates xy513CanvasCoordinates = coordinates[19];
    private CanvasCoordinates xy534CanvasCoordinates = coordinates[31];
    private CanvasCoordinates xy543CanvasCoordinates = coordinates[22];
    private CanvasCoordinates xy555CanvasCoordinates = coordinates[21];
    private CanvasCoordinates xy650CanvasCoordinates = coordinates[22];

    #endregion Canvas Coordinates Data

    #region Auto Count Data

    private static AutoCountProperties _customRotation80Confidence;
    private static AutoCountProperties _customRotation80ConfidenceDrawnCount;
    private static AutoCountProperties _customRotationPrimaryUncountedSearchResults;
    private static AutoCountProperties _drawnCountWorkspace;
    private static AutoCountProperties _expectedAutoCountData;
    private static AutoCountProperties _expectedDrawnCount;
    private static AutoCountProperties _expectedUncountedSearchResults;
    private static AutoCountProperties _ninetyRotation70Confidence;
    private static AutoCountProperties _ninetyRotation70ConfidenceDrawnCount;
    private static AutoCountProperties _ninetyRotationPrimaryUncountedSearchResults;
    private static AutoCountProperties _originalRotation50Confidence;
    private static AutoCountProperties _originalRotation50ConfidenceDrawnCount;
    private static AutoCountProperties _originalRotationPrimaryUncountedSearchResults;
    private static AutoCountProperties _returnedCountWorkspace;
    private static AutoCountProperties _updatedSearchArea;
    private static List<AutoCountProperties> data = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"));
    private AutoCountProperties rotationOption = data[6];

    #endregion Auto Count Data

    #region Auto Count Slider Data

    private static List<ValuesSliderAutoCount> slider = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"));
    private ValuesSliderAutoCount sliderConfidence = slider[0];
    private ValuesSliderAutoCount sliderInterval = slider[3];

    #endregion Auto Count Slider Data

    #region Toast Snackbar Data

    private static List<ToasterSnackBarMessaging> message = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"));
    private ToasterSnackBarMessaging toasterMessaging = message[1];

    #endregion Toast Snackbar Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public PrimaryAutoCountFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasSetupHelper canvasSetupHelper,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      LC_AssertHelper assertHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
      _originalRotation50Confidence = data[0];
      _ninetyRotation70Confidence = data[1];
      _customRotation80Confidence = data[2];
      _originalRotation50ConfidenceDrawnCount = data[4];
      _ninetyRotation70ConfidenceDrawnCount = data[14];
      _customRotation80ConfidenceDrawnCount = data[15];
      _returnedCountWorkspace = data[20];
      _drawnCountWorkspace = data[21];
      _customRotationPrimaryUncountedSearchResults = data[27];
      _ninetyRotationPrimaryUncountedSearchResults = data[26];
      _originalRotationPrimaryUncountedSearchResults = data[25];
      _updatedSearchArea = data[28];
    }

    #endregion Constructor

    [Then(@"the estimator filters results confidence and validates drawn results")]
    public void ThenTheEstimatorFiltersResultsConfidenceAndValidatesDrawnResults()
    {
      PointCoords[] xyPointCoords = { new(535, 501) };

      DrawPrimaryAutoCountResultsAtConfidence(0, 119);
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

      DrawPrimaryAutoCountResults(0);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(_expectedDrawnCount.primaryAutoCountSearchCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator validates the returned primary search result count")]
    public void ThenTheEstimatorValidatesTheReturnedPrimarySearchResultCount()
    {
      _assertHelper.AutoCountPrimaryResultsAssertHelper(_expectedAutoCountData);
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      Assert.True(_graphicalTakeoffAutoCountPage.IsSearchAreaImageDisplayed());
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
      _graphicalTakeoffAutoCountPage.ClickCreateSearchButtonModalAutoCount();
    }

    private void CreatePrimaryAutoCount(
      string searchNameAutoCount,
      int confidenceSliderValue,
      string rotationOption,
      int intervalSliderValue = 0
      )
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      RunPrimaryAutoCountSearch(
       searchNameAutoCount,
       confidenceSliderValue,
       rotationOption,
       intervalSliderValue
       );
    }

    private void CreateWorkspaceForAutoCountSearch(string annotationType)
    {
      int[] xyCoordsRect = { -425, 45, 180, 300 };
      int[] xyCoordsPoly = { -425, 45, 180, 45, 180, 300, -425, 300 };

      _expectedAutoCountData = _returnedCountWorkspace;
      _expectedDrawnCount = _drawnCountWorkspace;

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      if (annotationType == "RectangularWorkspace")
      {
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("RectangularWorkspace", "ClickAndDrag", xyCoordsRect);
      }
      else
      {
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("PolygonWorkspace", "Click", xyCoordsPoly);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }
      _graphicalTakeoffWorkspaceHelper.CreateWorkspaceWithParameters();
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

      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters
        (
        xyRecCoords,
        searchNameAutoCount,
        confidenceSliderValue,
        rotationOption,
        intervalSliderValue
        );
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
    }
  }
}
