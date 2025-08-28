using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using System.Runtime.CompilerServices;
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
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public AutomatedTakeoffFeatureSteps
      (
      AutomatedTakeoffHelper automatedTakeoffHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      DrawingsPage drawingsPage,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      LC_AssertHelper assertHelper,
      Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _automatedTakeoffHelper = automatedTakeoffHelper;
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
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator draws the primary automated takeoff search results then verifies count")]
    public void ThenTheEstimatorDrawsThePrimaryAutomatedTakeoffSearchResultsThenVerifiesCount()
    {
      PointCoords[] xyPointCoords = { new(925, 410) };

      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickDrawAndCloseButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal("47 of 47", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator performs a secondary search of the automated takeoff")]
    public void ThenTheEstimatorPerformsASecondarySearchOfTheAutomatedTakeoff()
    {
      RectangleCoords secondarySearchxyCoords = new(785, 300, 1050, 505);

      _graphicalTakeoffAutoCountPage.ClickReviewInGridButton();
      _waitHelper.PowerNap("large");
      _automatedTakeoffHelper.RunSecondarySearchForAutomatedTakeoff(secondarySearchxyCoords, 6);
      _spinner.WaitForAiDetectionSpinnerToBeInvisible();
      _assertHelper.AutomatedTakeoffResultsAssertHelper("SecondaryAI", "31/31", 1);
    }

    [When(@"the estimator adds missed symbols to the automated takeoff search")]
    public void WhenTheEstimatorAddsMissedSymbolsToTheAutomatedTakeoffSearch()
    {
      PointCoords[] xyPointCoords = { new(579, 576), new(1164, 576), new(1311, 576) };
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      Assert.Equal("44 uncounted search results", _graphicalTakeoffAutoCountPage.ReturnTextResultsModalUncountedSearchResults());
      _automatedTakeoffHelper.AddMissingSymbolsHelper(xyPointCoords);
      Assert.Equal("47 uncounted search results", _graphicalTakeoffAutoCountPage.ReturnTextReviewOnDrawingUncountedResults());
    }

    [When(@"the estimator runs an automated takeoff search and verifies the results on the side panel")]
    public void WhenTheEstimatorRunsAnAutomatedTakeoffSearchAndVerifiesTheResultsOnTheSidePanel()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _automatedTakeoffHelper.RunAutomatedTakeoffProcessFromDrawingsPage();
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _spinner.WaitForMepMiniBlueSpinnerToBeInvisible();
      _assertHelper.AutomatedTakeoffResultsAssertHelper("Duplex Receptacle", "44/44", 0);
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      Assert.True(_graphicalTakeoffAutoCountPage.IsSearchAreaImageDisplayed());
    }
  }
}
