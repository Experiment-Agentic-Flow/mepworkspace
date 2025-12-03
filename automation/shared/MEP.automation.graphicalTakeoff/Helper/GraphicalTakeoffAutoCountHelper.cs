using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Xunit;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAutoCountHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffAutoCountHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffAutoCountPage = new GraphicalTakeoffAutoCountPage(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void CreateNewPrimaryAutoCountSearchAreaWithParameters
    (
      RectangleCoords xyRectCoords,
      string searchNameAutoCount,
      int confidenceSliderValue,
      string rotationOption,
      int intervalSliderValue = 0
      )
    {
      LaunchPrimaryAutoCountSearch();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRectCoords);
      SetAutoCountSearchParameters(searchNameAutoCount, confidenceSliderValue, rotationOption, intervalSliderValue);
      _graphicalTakeoffAutoCountPage.ClickCreatePrimarySearchButton();
    }

    public void CreateNewSecondaryAutoCountSearchAreaWithParameters(int[] secondarySearchxyCoords, string secondarySearchName, string rotationOption)
    {
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickSecondarySearchIcon();
      _graphicalTakeoffAutoCountPage.WaitForInvisibilityOfPrimarySearchResultsModal();
      // power nap added for consistency
      // despite waiting for the modal to disappear, sometimes the canvas is not yet at the proper location / zoom
      // this nap allows for canvas to be ready for search
      _waitHelper.PowerNap("xlarge");
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(secondarySearchxyCoords);
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount(secondarySearchName);
      _graphicalTakeoffAutoCountPage.ClickRotationOptionDropdown();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRotationOption(rotationOption);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickCreateSecondarySearchButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedSecondarySearchResultCount();
    }

    public void DeselectResultsReviewOnDrawing()
    {
      PointCoords[] xyPointCoords = {
        new(530, 500),
        new(730, 500),
        new(900, 500),
        new(1080, 500),
      };
      _graphicalTakeoffAutoCountPage.ClickReviewOnDrawingButton();
      Assert.True(_graphicalTakeoffAutoCountPage.IsDisabledCanvasToolBarDisplayed());
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("large");
    }

    public void LaunchPrimaryAutoCountSearch()
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickNewSearchAutoCountButton();
    }

    public void ReRunSearchWithNewParameters(
      string searchNameAutoCount,
      int confidenceSliderValue,
      string rotationOption,
      int intervalSliderValue = 0
      )
    {
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickEditSearchButton();
      SetAutoCountSearchParameters(searchNameAutoCount, confidenceSliderValue, rotationOption, intervalSliderValue);
      _graphicalTakeoffAutoCountPage.ClickRerunSearchButton();
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
    }

    public void SetAutoCountSearchParameters(
      string searchNameAutoCount,
      int confidenceSliderValue,
      string rotationOption,
      int intervalSliderValue = 0
      )
    {
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount(searchNameAutoCount);
      _graphicalTakeoffAutoCountPage.MoveConfidenceSliderToValue(confidenceSliderValue);
      //small nap required to allow slider to reach final position
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRotationOptionDropdown();
      _graphicalTakeoffAutoCountPage.ClickRotationOption(rotationOption);
      if (rotationOption == "Custom Rotations")
      {
        _graphicalTakeoffAutoCountPage.MoveIntervalDegreesSliderToValue(intervalSliderValue);
        //small nap required to allow slider to reach final position
        _waitHelper.PowerNap("medium");
      }
    }
  }
}
