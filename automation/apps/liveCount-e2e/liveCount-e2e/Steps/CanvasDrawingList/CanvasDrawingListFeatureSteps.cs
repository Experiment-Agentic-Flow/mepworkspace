using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.CanvasDrawingList
{
  [Binding]
  public class CanvasDrawingListFeatureSteps
  {
    #region Test Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DrawingData drawingStatus = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[1];
    private DefaultDrawingScales imperialScales = scales[2];

    #endregion Test Data

    #region Global / Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Global / Private Variables

    #region Constructor

    public CanvasDrawingListFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasScaleDropdownPage canvasScaleDropdownPage,
     DrawingsPage drawingsPage,
     DrawingsHelper drawingsHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasScaleDropdownPage = canvasScaleDropdownPage;
      _drawingsHelper = drawingsHelper;
      _drawingsPage = drawingsPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Scenario: Set Drawing Status and verify on canvas side panel drawing list

    [Then(@"the estimator sets the drawing status to Completed on the drawings page and verifies the canvas side panel drawing List")]
    public void ThenTheEstimatorSetsTheDrawingStatusToCompletedOnTheDrawingsPageAndVerifiesTheCanvasSidePanelDrawingList()
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _drawingsPage.ClickNonActivatedStatusComboBox();
      _drawingsPage.ClickActivatedStatusComboBox();
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickSpecificStatusInDropdown("Complete");
      _waitHelper.PowerNap("large");
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      Assert.Equal(drawingStatus.completed, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingStatus());
    }

    [When(@"the estimator sets the drawing status to In Progress on the canvas and verifies the drawings page")]
    public void WhenTheEstimatorSetsTheDrawingStatusToInProgressOnTheCanvasAndVerifiesTheDrawingsPage()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      _canvasLeftHandNavigationToolbarPage.ClickDrawingStatusDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickDrawingStatusDropdownOptions(1);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      Assert.Equal(drawingStatus.inProgress, _drawingsPage.ReturnTextStatusComboBox());
    }

    #endregion Scenario: Set Drawing Status and verify on canvas side panel drawing list

    #region Scenario: Draw Annotation then update scale canvas scale and verify on canvas side panel drawing list

    [Then(@"estimator updates the scale on the canvas")]
    public void ThenEstimatorUpdatesTheScaleOnTheCanvas()
    {
      _canvasSetupHelper.SetScale(imperialScales.threeSixteenthToOne, "canvas");
    }

    [Then(@"the estimator verifies the canvas side panel drawing list for updated scale and annotation indicator")]
    public void ThenTheEstimatorVerifiesTheCanvasSidePanelDrawingListForUpdatedScaleAndAnnotationIndicator()
    {
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      Assert.True(_canvasLeftHandNavigationToolbarPage.IsVisibleDrawingHasAnnotationsIcon());
      Assert.Equal("Scale: " + imperialScales.threeSixteenthToOne, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingScale(0));
    }

    #endregion Scenario: Draw Annotation then update scale canvas scale and verify on canvas side panel drawing list

    #region Scenario: Upload multi page drawing and verify all drawing are present with detached window icon on canvas side panel drawing list

    [Then(@"estimator verifies all drawings are present on the canvas side panel drawing list")]
    public void ThenEstimatorVerifiesAllDrawingsArePresentOnTheCanvasSidePanelDrawingList()
    {
      string[] drawingNames = { "MultiPageDrawing1", "MultiPageDrawing2", "MultiPageDrawing3", "MultiPageDrawing4" };
      Assert.Equal(drawingNames, _canvasLeftHandNavigationToolbarPage.ReturnTextOfAllCanvasDrawingListDrawingName());
    }

    [Then(@"the estimator verifies that the detached drawing window icon is present on the canvas side panel drawing list")]
    public void ThenTheEstimatorVerifiesThatTheDetachedDrawingWindowIconIsPresentOnTheCanvasSidePanelDrawingList()
    {
      for (int i = 0; i <= 3; i++) // Loop through window numbers 0 to 3 for the 4-page PDF drawing
      {
        // Generate the locator : id = detachedWindow + windowNumber
        var windowLocator = _canvasLeftHandNavigationToolbarPage.GetDetachedDrawingButtonLocator(i);

        Assert.True(_canvasLeftHandNavigationToolbarPage.IsVisibleDetachedDrawingButton(windowLocator));
      }
    }

    [When(@"the estimator verifies the active drawing receives focus on the canvas side panel drawing list")]
    public void WhenTheEstimatorVerifiesTheActiveDrawingReceivesFocusOnTheCanvasSidePanelDrawingList()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      Assert.True(_canvasLeftHandNavigationToolbarPage.IsVisibleActiveDrawingSidePanel());
    }

    #endregion Scenario: Upload multi page drawing and verify all drawing are present with detached window icon on canvas side panel drawing list
  }
}
