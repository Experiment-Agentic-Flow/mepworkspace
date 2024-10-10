using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.AutoCount;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.AutomatedTakeoff
{
  [Binding]
  public class AutomatedTakeoffFeatureSteps
  {
    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private GraphicalTakeoffWorkspaceHelper _graphicalTakeoffWorkspaceHelper;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public AutomatedTakeoffFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      CanvasToasterPage canvasToasterPage,
      DrawingsPage drawingsPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffWorkspaceHelper graphicalTakeoffWorkspaceHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      HeaderPage headerPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      LC_AssertHelper assertHelper,
      SettingsStyleHelper settingsStyleHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsPage = drawingsPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _graphicalTakeoffWorkspaceHelper = graphicalTakeoffWorkspaceHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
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
      RectangleCoords secondarySearchxyCoords = new(870, 343, 980, 470);

      _graphicalTakeoffAutoCountPage.ClickReviewInGridButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickSecondarySearchIcon(3);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(secondarySearchxyCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount("SecondaryAI");
      _graphicalTakeoffAutoCountPage.ClickRotationOptionDropdown();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRotationOption("Original Rotation");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickCreateSecondarySearchButton();
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedSecondarySearchResultCount();
      _assertHelper.AutomatedTakeoffResultsAssertHelper("SecondaryAI", "13/13", 1);
    }

    [When(@"the estimator adds missed symbols to the automated takeoff search")]
    public void WhenTheEstimatorAddsMissedSymbolsToTheAutomatedTakeoffSearch()
    {
      PointCoords[] xyPointCoords = {
        new(579, 576),
        new(1164, 576),
        new(1311, 576),
      };
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      Assert.Equal("44 uncounted search results", _graphicalTakeoffAutoCountPage.ReturnTextResultsModalUncountedSearchResults());
      _graphicalTakeoffAutoCountPage.ClickReviewOnDrawingButton();
      _graphicalTakeoffAutoCountPage.ClickAddMissedSymbolsToggle();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAutoCountPage.ClickAddMissedSymbolsToggle();
      _waitHelper.PowerNap("large");
      Assert.Equal("47 uncounted search results", _graphicalTakeoffAutoCountPage.ReturnTextReviewOnDrawingUncountedResults());
    }

    [When(@"the estimator runs an automated takeoff search and verifies the results on the side panel")]
    public void WhenTheEstimatorRunsAnAutomatedTakeoffSearchAndVerifiesTheResultsOnTheSidePanel()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickAutomatedTakeoffButton();
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickRunAutomatedTakeoffButton();
      _drawingsPage.WaitForVisibilityOfAiScaleDetectionSpinner();
      _drawingsPage.WaitForInvisibilityOfAiScaleDetectionSpinner();
      _drawingsPage.WaitForAutomatedTakeoffCompleteIcon();
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _waitHelper.PowerNap("large");
      _assertHelper.AutomatedTakeoffResultsAssertHelper("Duplex - Standard", "44/44", 0);
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      Assert.True(_graphicalTakeoffAutoCountPage.IsSearchAreaImageDisplayed());
    }
  }
}
