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
    private static AutoCountProperties _expectedPrimaryAutoCountData;

    private static AutoCountProperties _expectedSecondaryAutoCountData;

    //private static AutoCountProperties _expectedDrawnCount;
    private static AutoCountProperties _ninetyRotation70Confidence;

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
    }

    [Then(@"the estimator validates the primary and secondary names and counts on the repeat to drawing")]
    public void ThenTheEstimatorValidatesThePrimaryAndSecondaryNamesAndCountsOnTheRepeatToDrawing()
    {
      _expectedPrimaryAutoCountData = _ninetyRotation70Confidence;
      _expectedSecondaryAutoCountData = _secondarySearchOriginal;

      _assertHelper.AutoCountPrimaryResultsAssertHelper(_expectedPrimaryAutoCountData);
      _assertHelper.AutoCountSecondaryResultsAssertHelper(_expectedSecondaryAutoCountData);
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

      _canvasSetupHelper.CreateJobUploadMultipleDrawings(); // drawings uploaded are not correct - refer to bit bucket for method with correct drawings
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(primarySearchxyCoords, _ninetyRotation70Confidence.primaryAutoCountSearchName, _rotationOption.ninetyDegreeRotation, _sliderConfidence.seventyPercent);
      _graphicalTakeoffAutoCountHelper.CreateNewSecondaryAutoCountSearchAreaWithParameters(secondarySearchxyCoords, _secondarySearchOriginal.secondaryAutoCountSearchName, _rotationOption.originalRotation);
      _graphicalTakeoffAutoCountPage.ClickLaunchRepeatSearchButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(0);
      _graphicalTakeoffAutoCountPage.ClickRepeatSearchCheckbox(1);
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
      // upload multi page drawing
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();

      // create primary search Drawing 1
      int[] primarySearchxyCoords = { 510, 459, 558, 543, };
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(primarySearchxyCoords, _ninetyRotation70Confidence.primaryAutoCountSearchName, _rotationOption.ninetyDegreeRotation, _sliderConfidence.seventyPercent);

      // create workspace Drawing 2
      // create workspace drawing 3
      // return to drawing 1 > repeat search
      // Check each drawing for the search results name count
    }
  }
}
