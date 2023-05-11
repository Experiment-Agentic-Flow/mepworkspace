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
      _graphicalTakeoffAutoCountPage.MoveConfidenceSliderToValue(confidenceSliderValue);
      //small nap required to allow slider to reach final position
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRotationOptionDropdown();
      _graphicalTakeoffAutoCountPage.ClickRotationOption(rotationOption);
      if (rotationOption == "Custom Rotations")
      {
        _graphicalTakeoffAutoCountPage.MoveCustomRotationEndSliderToValue(customRotationEndValue);
        //small nap required to allow slider to reach final position
        _waitHelper.PowerNap("medium");
        _graphicalTakeoffAutoCountPage.MoveCustomRotationStartSliderToValue(customRotationStartValue);
        //small nap required to allow slider to reach final position
        _waitHelper.PowerNap("medium");
        _graphicalTakeoffAutoCountPage.MoveIntervalDegreesSliderToValue(intervalSliderValue);
        //small nap required to allow slider to reach final position
        _waitHelper.PowerNap("medium");
      }
      _graphicalTakeoffAutoCountPage.ClickCreateSearchButtonModalAutoCount();
      }
  }
}

