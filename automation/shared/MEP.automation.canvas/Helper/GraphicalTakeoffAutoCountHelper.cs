using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Pages;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAutoCountHelper
  {
    private WebDriverManager _webDriverManager;
    private readonly Actions _actions;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WaitHelper _waitHelper;

    public GraphicalTakeoffAutoCountHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffAutoCountPage = new GraphicalTakeoffAutoCountPage(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void LaunchPrimaryAutoCountSearch()
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickNewSearchAutoCountButton();
    }

    public void CreateNewPrimaryAutoCountSearchAreaWithParameters
    (
      int[] xyCoords,
      string searchNameAutoCount,
      string rotationOption,
      int confidenceSliderValue,
      int customRotationEndValue = 0,
      int customRotationStartValue = 0,
      int intervalSliderValue = 0)
    {
      LaunchPrimaryAutoCountSearch();
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount(searchNameAutoCount);
      MoveConfidenceSliderToPercentValue(confidenceSliderValue);
      //small nap required to allow slider to reach final position
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRotationOptionDropdown();
      _graphicalTakeoffAutoCountPage.ClickRotationOption(rotationOption);
      if (rotationOption == "Custom Rotations")
      {
        MoveCustomRotationEndDegreesSlideToValue(customRotationEndValue);
        //small nap required to allow slider to reach final position
        _waitHelper.PowerNap("medium");
        MoveCustomRotationStartSliderToValue(customRotationStartValue);
        //small nap required to allow slider to reach final position
        _waitHelper.PowerNap("medium");
        MoveIntervalDegreesSlideToValue(intervalSliderValue);
        //small nap required to allow slider to reach final position
        _waitHelper.PowerNap("medium");
      }
      _graphicalTakeoffAutoCountPage.ClickCreateSearchButtonModalAutoCount();
      }

    private void MoveConfidenceSliderToPercentValue(int confidenceSliderValue)
    {
      var confidenceSlider = _waitHelper.WaitUntilElementIsClickable(_graphicalTakeoffAutoCountPage._byConfidenceSlider);
      _actions.MoveToElement(confidenceSlider, 0, 14).ClickAndHold()
        .MoveToElement(confidenceSlider, confidenceSliderValue, 14).Release().Perform();
    }

    private void MoveCustomRotationStartSliderToValue(int customRotationStartValue, double maxWaitMs = Times.MINUTE)
    {
      //default position for start slider handle is set at 0 degrees (value = 0)
      var customRotationStartSlider = _waitHelper.WaitUntilElementIsClickable(_graphicalTakeoffAutoCountPage._byCustomRotationStartSlider, maxWaitMs);
      _actions.MoveToElement(customRotationStartSlider, 0, 0).ClickAndHold()
        .MoveToElement(customRotationStartSlider, customRotationStartValue, 0).Release().Perform();
    }
    private void MoveCustomRotationEndDegreesSlideToValue(int customRotationEndValue, double maxWaitMs = Times.MINUTE)
    {
      // default position for end slider handle is set at 90 degrees (value = 79)
      var customRotationEndSlider = _waitHelper.WaitUntilElementIsClickable(_graphicalTakeoffAutoCountPage._byCustomRotationEndSlider, maxWaitMs);
      _actions.MoveToElement(customRotationEndSlider, 79, 0).ClickAndHold()
        .MoveToElement(customRotationEndSlider, customRotationEndValue, 0).Release().Perform();
    }
    private void MoveIntervalDegreesSlideToValue(int intervalSliderValue, double maxWaitMs = Times.MINUTE)
    {
      var intervalSlider = _waitHelper.WaitUntilElementIsClickable(_graphicalTakeoffAutoCountPage._byIntervalSlider, maxWaitMs);
      _actions.MoveToElement(intervalSlider, 0, 0).ClickAndHold()
        .MoveToElement(intervalSlider, intervalSliderValue, 0).Release().Perform();
    }
  }
}

