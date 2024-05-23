using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AutoCount;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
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

    //private static AutoCountProperties _customRotation80Confidence;
    //private static AutoCountProperties _customRotation80ConfidenceDrawnCount;
    private static AutoCountProperties _expectedAutoCountData;

    private static AutoCountProperties _ninetyRotation70Confidence;

    //private static AutoCountProperties _expectedDrawnCount;
    private static AutoCountProperties _originalRotation50Confidence;

    private static AutoCountProperties _repeatedPrimarySecondarySearch;

    private static AutoCountProperties _secondarySearchOriginal;
    private static List<AutoCountProperties> data = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"));
    private AutoCountProperties _rotationOption = data[6];

    #endregion Auto Count Data

    #region Auto Count Slider Data

    private static List<ValuesSliderAutoCount> slider = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"));
    private ValuesSliderAutoCount _sliderConfidence = slider[0];
    private ValuesSliderAutoCount _sliderInterval = slider[3];

    #endregion Auto Count Slider Data

    private LC_AssertHelper _assertHelper;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;

    //private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;

    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;

    //private GraphicalTakeoffRepeatAutoCountHelper _graphicalTakeoffRepeatAutoCountHelper;
    private WaitHelper _waitHelper;

    public RepeatPrimaryAutoCountFeatureSteps
      (
      CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
      CanvasSetupHelper canvasSetupHelper,
      CanvasToasterPage canvasToasterPage,
      //DrawingsHelper drawingsHelper,
      //GraphicalTakeoffRepeatAutoCountHelper graphicalTakeoffRepeatAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      LC_AssertHelper assertHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      //_drawingsHelper = drawingsHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      //_graphicalTakeoffRepeatAutoCountHelper = graphicalTakeoffRepeatAutoCountHelper;
      _waitHelper = waitHelper;
      //_originalRotation50Confidence = data[0];
      _ninetyRotation70Confidence = data[1];
      //_customRotation80Confidence = data[2];
      //_originalRotation50ConfidenceDrawnCount = data[4];
      //_ninetyRotation70ConfidenceDrawnCount = data[14];
      //_customRotation80ConfidenceDrawnCount = data[15];
      _secondarySearchOriginal = data[5];
      _originalRotation50Confidence = data[0];
      _repeatedPrimarySecondarySearch = data[20];
    }

    [Then(@"the estimator validates the primary and secondary names and counts on the repeat to drawing")]
    public void ThenTheEstimatorValidatesThePrimaryAndSecondaryNamesAndCountsOnTheRepeatToDrawing()
    {
      _expectedAutoCountData = _repeatedPrimarySecondarySearch;

      _assertHelper.AutoCountPrimaryResultsAssertHelper(_expectedAutoCountData);
      _assertHelper.AutoCountSecondaryResultsAssertHelper(_expectedAutoCountData);
    }

    [Then(@"the estimator validates the search names and counts on the repeat to drawings")]
    public void ThenTheEstimatorValidatesTheSearchNamesAndCountsOnTheRepeatToDrawings()
    {
    }

    [When(@"the estimator repeats a primary and secondary search to a new drawing")]
    public void WhenTheEstimatorRepeatsAPrimaryAndSecondarySearchToANewDrawing()
    {
      int[] primarySearchxyCoords = { 510, 459, 558, 543, };
      int[] secondarySearchxyCoords = { 899, 242, 936, 307 };

      _canvasSetupHelper.UploadDrawingsForAutoCountRepeatSearch();
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(primarySearchxyCoords, _originalRotation50Confidence.primaryAutoCountSearchName, _rotationOption.originalRotation, _sliderConfidence.fiftyPercent);
      _graphicalTakeoffAutoCountHelper.CreateNewSecondaryAutoCountSearchAreaWithParameters(secondarySearchxyCoords, _secondarySearchOriginal.secondaryAutoCountSearchName, _rotationOption.originalRotation);
      _graphicalTakeoffAutoCountPage.ClickLaunchRepeatSearchButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(1);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(2);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchButton();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(1);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedSecondarySearchResultCount();
    }

    [When(@"the estimator repeats a primary search to multiple drawings and workspaces")]
    public void WhenTheEstimatorRepeatsAPrimarySearchToMultipleDrawingsAndWorkspaces()
    {
      int[] primarySearchxyCoords = { 510, 459, 558, 543, };

      _canvasSetupHelper.UploadDrawingsForAutoCountRepeatSearch();

      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(1);
      //create rect WS
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(2);
      //create poly ws
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(primarySearchxyCoords, _ninetyRotation70Confidence.primaryAutoCountSearchName, _rotationOption.ninetyDegreeRotation, _sliderConfidence.seventyPercent);
      _graphicalTakeoffAutoCountPage.ClickLaunchRepeatSearchButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(1);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(3);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(5);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(6);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchButton();
    }
  }
}
