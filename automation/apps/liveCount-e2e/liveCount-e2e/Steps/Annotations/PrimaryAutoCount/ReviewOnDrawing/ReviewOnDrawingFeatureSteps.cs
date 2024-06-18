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

namespace liveCount_e2e.Steps.Annotations.PrimaryAutoCount.ReviewOnDrawing
{
  [Binding]
  public class ReviewOnDrawingFeatureSteps
  {
    #region Data

    private static List<AutoCountProperties> autoCount = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"));
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private AutoCountProperties annotationDrawCount = autoCount[7];
    private AutoCountProperties searchResultCount = autoCount[6];
    private AutoCountProperties searchResultNameReviewPanel = autoCount[16];
    private ValuesSliderAutoCount sliderConfidence = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"))[0];
    private ToasterSnackBarMessaging snackBarMessaging = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"))[0];
    private CanvasCoordinates xy1080CanvasCoordinates = coordinates[29];
    private CanvasCoordinates xy462CanvasCoordinates = coordinates[20];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
    private CanvasCoordinates xy513CanvasCoordinates = coordinates[19];
    private CanvasCoordinates xy530CanvasCoordinates = coordinates[26];
    private CanvasCoordinates xy534CanvasCoordinates = coordinates[30];
    private CanvasCoordinates xy543CanvasCoordinates = coordinates[22];
    private CanvasCoordinates xy555CanvasCoordinates = coordinates[21];
    private CanvasCoordinates xy650CanvasCoordinates = coordinates[31];
    private CanvasCoordinates xy730CanvasCoordinates = coordinates[27];
    private CanvasCoordinates xy900CanvasCoordinates = coordinates[28];

    #endregion Data

    #region Constructor Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private WaitHelper _waitHelper;

    #endregion Constructor Variables

    #region Constructor

    public ReviewOnDrawingFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasSetupHelper canvasSetupHelper,
      CanvasSnackbarPage canvasSnackbarPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasSnackbarPage = canvasSnackbarPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates auto count search result name from review panel")]
    public void ThenTheEstimatorValidatesAutoCountSearchResultNameFromReviewPanel()
    {
      Assert.Equal(searchResultNameReviewPanel.autoCountSearchResultNameReviewPanel, _graphicalTakeoffAutoCountPage.ReturnTextSearchResultNameReviewPanel());
    }

    [Then(@"the estimator validates the count of deselected search results")]
    public void ThenTheEstimatorValidatesTheCountOfDeselectedSearchResults()
    {
      Assert.Equal(searchResultCount.selectedSearchResultCount, _graphicalTakeoffAutoCountPage.ReturnCountOfDeselectedSearchResults());
    }

    [Then(@"the estimator validates the selected search results drawn on the canvas")]
    public void ThenTheEstimatorValidatesTheSelectedSearchResultsDrawnOnTheCanvas()
    {
      int[] xyCoords = {
       xy534CanvasCoordinates.xCoord, xy650CanvasCoordinates.yCoord
      };

      _graphicalTakeoffAutoCountPage.ClickDrawAndCloseButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(annotationDrawCount.primaryAutoCountSearchCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [When(@"the estimator launches review on drawing for a primary auto count search")]
    public void WhenTheEstimatorLaunchesReviewOnDrawingForAPrimaryAutoCountSearch()
    {
      CreatePrimaryAutoCountSearchReviewOnDrawing();
    }

    [When(@"the estimator selects search results on the canvas")]
    public void WhenTheEstimatorSelectsSearchResultsOnTheCanvas()
    {
      int[] xyCoords = {
        xy530CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
        xy730CanvasCoordinates.xCoord,xy500CanvasCoordinates.yCoord,
        xy900CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord,
        xy1080CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord
      };
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickReviewInGridButton();
      _waitHelper.PowerNap("large");
    }

    private void CreatePrimaryAutoCountSearchReviewOnDrawing()
    {
      int[] xyCoords = {
        xy513CanvasCoordinates.xCoord, xy462CanvasCoordinates.yCoord,
        xy555CanvasCoordinates.xCoord, xy543CanvasCoordinates.yCoord,
      };

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters
        (
        xyCoords,
        "A1 90° Rotation 70%",
        sliderConfidence.seventyPercent,
        "90° Rotations"

        );
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      // below naps are required as the review on drawing circles will not display correct state - will refactor once a solution is obtained
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickReviewOnDrawingButton();
    }
  }
}
