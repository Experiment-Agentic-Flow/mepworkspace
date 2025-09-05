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

namespace liveCount_e2e.Steps.Annotations.PrimaryAutoCount.RepeatSearch
{
  [Binding]
  public class RepeatPrimaryAutoCountFeatureSteps
  {
    #region Auto Count Data

    //public static AutoCountProperties _repeatedSearchMultiDrawing;
    public static AutoCountProperties _repeatedSearchWorkspace;

    private static AutoCountProperties _expectedAutoCountData;
    private static AutoCountProperties _expectedAutoCountDataWorkspace;
    private static AutoCountProperties _ninetyRotation70Confidence;
    private static AutoCountProperties _originalRotation50Confidence;
    private static AutoCountProperties _repeatedPrimarySecondarySearch;
    private static AutoCountProperties _secondarySearchOriginal;
    private static List<AutoCountProperties> data = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"));
    private AutoCountProperties _rotationOption = data[6];

    #endregion Auto Count Data

    #region Auto Count Slider Data

    private static List<ValuesSliderAutoCount> slider = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"));
    private ValuesSliderAutoCount _sliderConfidence = slider[0];

    #endregion Auto Count Slider Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public RepeatPrimaryAutoCountFeatureSteps
      (
      CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
      LC_AssertHelper assertHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _waitHelper = waitHelper;
      _ninetyRotation70Confidence = data[1];
      _secondarySearchOriginal = data[5];
      _originalRotation50Confidence = data[0];
      _repeatedPrimarySecondarySearch = data[22];
      _repeatedSearchWorkspace = data[24];
    }

    #endregion Constructor

    [Then(@"the estimator validates the primary and secondary names and counts on the repeat to drawing")]
    public void ThenTheEstimatorValidatesThePrimaryAndSecondaryNamesAndCountsOnTheRepeatToDrawing()
    {
      _expectedAutoCountData = _repeatedPrimarySecondarySearch;

      _assertHelper.AutoCountPrimaryResultsAssertHelper(_expectedAutoCountData);
      _assertHelper.AutoCountSecondaryResultsAssertHelper(_expectedAutoCountData);
    }

    [Then(@"the estimator validates the search names and counts on the repeat to workspaces and drawing")]
    public void ThenTheEstimatorValidatesTheSearchNamesAndCountsOnTheRepeatToWorkspacesAndDrawing()
    {
      _expectedAutoCountDataWorkspace = _repeatedSearchWorkspace;

      ChangeDrawingVerifyPrimaryAutoCountResults(1, _expectedAutoCountDataWorkspace);
      ChangeDrawingVerifyPrimaryAutoCountResults(2, _expectedAutoCountDataWorkspace);
    }

    [When(@"the estimator repeats a primary and secondary search to a new drawing")]
    public void WhenTheEstimatorRepeatsAPrimaryAndSecondarySearchToANewDrawing()
    {
      RectangleCoords xyRecCoords = new(510, 459, 558, 543);
      int[] secondarySearchxyCoords = { -155, -330, 35, -150 };

      _canvasSetupHelper.UploadDrawingsForAutoCountRepeatSearch();
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(xyRecCoords, _originalRotation50Confidence.primaryAutoCountSearchName, _sliderConfidence.fiftyPercent, _rotationOption.originalRotation);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      _graphicalTakeoffAutoCountHelper.CreateNewSecondaryAutoCountSearchAreaWithParameters(secondarySearchxyCoords, _secondarySearchOriginal.secondaryAutoCountSearchName, _rotationOption.originalRotation);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedSecondarySearchResultCount();
      _graphicalTakeoffAutoCountPage.ClickOpenRepeatSearchDialogButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(1);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(2);
      RepeatSelectedAutoCountSearches();
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(1);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedSecondarySearchResultCount();
    }

    [When(@"the estimator repeats a primary search to multiple drawings and workspaces")]
    public void WhenTheEstimatorRepeatsAPrimarySearchToMultipleDrawingsAndWorkspaces()
    {
      RectangleCoords xyRecCoords = new(510, 459, 558, 543);

      _canvasSetupHelper.UploadDrawingsForAutoCountRepeatSearch();
      DrawWorkspaceOnDrawingForRepeatSearch(1, "RectangularWorkspace");
      DrawWorkspaceOnDrawingForRepeatSearch(2, "PolygonWorkspace");
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(xyRecCoords, _ninetyRotation70Confidence.primaryAutoCountSearchName, _sliderConfidence.seventyPercent, _rotationOption.ninetyDegreeRotation);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      _graphicalTakeoffAutoCountPage.ClickOpenRepeatSearchDialogButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(0);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(2);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(4);
      RepeatSelectedAutoCountSearches();
    }

    private void ChangeDrawingVerifyPrimaryAutoCountResults(int index, AutoCountProperties expectedResults)
    {
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(index);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      _assertHelper.AutoCountPrimaryResultsAssertHelper(expectedResults);
    }

    private void DrawWorkspaceOnDrawingForRepeatSearch(int index, string annotationType)
    {
      RectangleCoords xyCoordsRect = new(500, 455, 1115, 700);
      PointCoords[] xyCoordsPoly = {
        new(500, 455),
        new(1115, 455),
        new(1115, 700),
        new(500,700)
      };

      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(index);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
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
    }

    private void RepeatSelectedAutoCountSearches()
    {
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchButton();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }
  }
}
