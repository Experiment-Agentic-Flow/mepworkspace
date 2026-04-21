using liveCount_e2e.Helper;
using liveCount_e2e.Pages.AutomatedTakeoff;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.AutomatedTakeoff
{
  [Binding]
  public class AutomatedTakeoffFeatureSteps
  {
    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private AutomatedTakeoffHelper _automatedTakeoffHelper;
    private AutomatedTakeoffPage _automatedTakeoffPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinner;

    #endregion Private Variables

    #region Constructor

    public AutomatedTakeoffFeatureSteps
      (
      AutomatedTakeoffHelper automatedTakeoffHelper,
      AutomatedTakeoffPage automatedTakeoffPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      DrawingsPage drawingsPage,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      LC_AssertHelper assertHelper,
      Spinners spinner
      )
    {
      _assertHelper = assertHelper;
      _automatedTakeoffHelper = automatedTakeoffHelper;
      _automatedTakeoffPage = automatedTakeoffPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsPage = drawingsPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _spinner = spinner;
    }

    #endregion Constructor

    [Then(@"the estimator draws the primary automated takeoff search results then verifies count")]
    public void ThenTheEstimatorDrawsThePrimaryAutomatedTakeoffSearchResultsThenVerifiesCount()
    {
      PointCoords[] xyPointCoords = { new(925, 410) };

      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _graphicalTakeoffAutoCountPage.ClickDrawAndCloseButton();
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal("47 of 47", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator performs a secondary search of the automated takeoff")]
    public void ThenTheEstimatorPerformsASecondarySearchOfTheAutomatedTakeoff()
    {
      RectangleCoords secondarySearchxyCoords = new(785, 300, 1050, 505);

      _graphicalTakeoffAutoCountPage.ClickReviewInGridButton();
      _automatedTakeoffHelper.RunSecondarySearchForAutomatedTakeoff(secondarySearchxyCoords, 6);
      _spinner.WaitForAiDetectionSpinnerToBeInvisible();
      _assertHelper.AutomatedTakeoffResultsAssertHelper("SecondaryAI", "26/26", 1);
    }

    [When(@"the estimator adds missed symbols to the automated takeoff search")]
    public void WhenTheEstimatorAddsMissedSymbolsToTheAutomatedTakeoffSearch()
    {
      PointCoords[] xyPointCoords = { new(579, 576), new(1164, 576), new(1311, 576) };
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      Assert.Equal("44 uncounted search results", _graphicalTakeoffAutoCountPage.ReturnTextResultsModalUncountedSearchResults());
      _automatedTakeoffHelper.AddMissingSymbolsHelper(xyPointCoords);
      Assert.Equal("47 uncounted search results", _graphicalTakeoffAutoCountPage.ReturnTextReviewOnDrawingUncountedResults());
    }

    [When(@"the estimator runs an automated takeoff search and verifies the results on the side panel")]
    public void WhenTheEstimatorRunsAnAutomatedTakeoffSearchAndVerifiesTheResultsOnTheSidePanel()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickAutomatedTakeoffButton();
      _automatedTakeoffHelper.RunAutomatedTakeoffProcessFromDrawingsPage();
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _spinner.WaitForMepMiniBlueSpinnerToBeInvisible();
      _assertHelper.AutomatedTakeoffResultsAssertHelper("Duplex Receptacle", "44/44", 0);
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      Assert.True(_graphicalTakeoffAutoCountPage.IsSearchAreaImageDisplayed());
    }


    [When(@"the estimator runs an automated takeoff scan schedules and verifies the results on the side panel")]
    public void WhenTheEstimatorRunsAnAutomatedTakeoffScanSchedulesAndVerifiesTheResultsOnTheSidePanel()
    {
      RectangleCoords scanScheadulesSearchxyCoords = new(150, 65, 1250, 495);

      _canvasSetupHelper.CreateJobUploadDrawing("AutomatedTakeoffScanSchedules");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _automatedTakeoffHelper.PreparationAutomatedTakeoffFromScanSchedules(scanScheadulesSearchxyCoords);
      _automatedTakeoffPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal("Schedule entries successfully recognized.",
      _automatedTakeoffPage.ReturnTextToasterMessageBox());
      _automatedTakeoffPage.WaitForVisibilityOfListPreviewTitle();
      Assert.Equal("EXTERIOR LUMINAIRE SCHEDULE", _automatedTakeoffPage.ReturnTextListPreviewTitle());
      _automatedTakeoffPage.ClickDoneProcessSchedulesButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _automatedTakeoffHelper.RunAutomatedTakeoffProcessFromDrawingsPage();
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _spinner.WaitForMepMiniBlueSpinnerToBeInvisible();
      _assertHelper.AutomatedTakeoffResultsAssertHelper("AA-2", "1/1", 0);
      _assertHelper.AutomatedTakeoffResultsAssertHelper("CC", "2/2", 3);
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      Assert.True(_graphicalTakeoffAutoCountPage.IsSearchAreaImageDisplayed());
    }

    [When(@"the estimator adds missed symbols for the first result to the automated takeoff scan schedules")]
    public void WhenTheEstimatorAddsMissedSymbolsForTheFirstResultToTheAutomatedTakeoffScanSchedules()
    {
      PointCoords[] xyPointCoords = { new(620, 115), new(850, 120) };
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      Assert.Equal("1 uncounted search results", _graphicalTakeoffAutoCountPage.ReturnTextResultsModalUncountedSearchResults());
      _automatedTakeoffHelper.AddMissingSymbolsHelper(xyPointCoords);
      Assert.Equal("3 uncounted search results", _graphicalTakeoffAutoCountPage.ReturnTextReviewOnDrawingUncountedResults());
    }

    [Then(@"the estimator performs a secondary search of the automated takeoff scan schedules")]
    public void ThenTheEstimatorPerformsASecondarySearchOfTheAutomatedTakeoffScanSchedules()
    {
      RectangleCoords secondarySearchxyCoords = new(600, 200, 1300, 600);

      _graphicalTakeoffAutoCountPage.ClickReviewInGridButton();
      _automatedTakeoffHelper.RunSecondarySearchForAutomatedTakeoff(secondarySearchxyCoords, 2);
      _spinner.WaitForAiDetectionSpinnerToBeInvisible();
      _assertHelper.AutomatedTakeoffResultsAssertHelper("SecondaryScheduleAI", "1/1", 1);
    }

    [Then(@"the estimator draws the primary automated takeoff search scan schedules results then verifies count")]
    public void ThenTheEstimatorDrawsThePrimaryAutomatedTakeoffSearchScanSchedulesResultsThenVerifiesCount()
    {
      PointCoords[] xyPointCoords = { new(930, 400) };

      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _graphicalTakeoffAutoCountPage.ClickDrawAndCloseButton();
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

  }
}
