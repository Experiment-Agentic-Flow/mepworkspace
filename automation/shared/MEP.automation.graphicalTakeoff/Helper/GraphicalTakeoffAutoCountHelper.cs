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
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    public GraphicalTakeoffAutoCountHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffAutoCountPage = new GraphicalTakeoffAutoCountPage(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
      _canvasLeftHandNavigationToolbarPage = new CanvasLeftHandNavigationToolbarPage(_webDriverManager);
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

    public void CreateNewSecondaryAutoCountSearchAreaWithParameters(RectangleCoords secondarySearchxyCoords, string secondarySearchName, string rotationOption)
    {
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _graphicalTakeoffAutoCountPage.ClickSecondarySearchIcon();
      _graphicalTakeoffAutoCountPage.WaitForInvisibilityOfPrimarySearchResultsModal();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      // power nap added for consistency
      // despite waiting for the modal to disappear, sometimes the canvas is not yet at the proper location / zoom
      // this nap allows for canvas to be ready for search
      _waitHelper.PowerNap("xlarge");
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(secondarySearchxyCoords);
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount(secondarySearchName);
      _graphicalTakeoffAutoCountPage.ClickRotationOptionDropdown();
      _graphicalTakeoffAutoCountPage.ClickRotationOption(rotationOption);
      _graphicalTakeoffAutoCountPage.ClickCreateSecondarySearchButton();
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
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
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }

    public void LaunchPrimaryAutoCountSearch()
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickNewSearchAutoCountButton();
    }

    public void ReRunSearchWithNewParameters(
      string searchNameAutoCount,
      int confidenceSliderValue,
      string rotationOption,
      int intervalSliderValue = 0
      )
    {
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _graphicalTakeoffAutoCountPage.ClickEditSearchButton();
      SetAutoCountSearchParameters(searchNameAutoCount, confidenceSliderValue, rotationOption, intervalSliderValue);
      _graphicalTakeoffAutoCountPage.ClickRerunSearchButton();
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
