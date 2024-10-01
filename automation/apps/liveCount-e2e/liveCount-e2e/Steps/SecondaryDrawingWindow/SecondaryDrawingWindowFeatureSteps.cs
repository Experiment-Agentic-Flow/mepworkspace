using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using MEP.automation.graphicalTakeoff.TestData;
using System.Threading;
using liveCount_e2e.Helper;
using Xunit.Sdk;
using liveCount_e2e.TestData.CommonAnnotationData;

namespace liveCount_e2e.Steps.SecondaryDrawingWindow
{
  [Binding]
  public class SecondaryDrawingWindowFeatureSteps
  {
    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private RectangularWorkspaceHelper _rectangularWorkspaceHelper;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _customStyleData;
    private CommonAnnotationData _defaultStyleData;
    private CommonAnnotationData _rectWS;
    private CommonAnnotationData _updatedStyleData;

    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    public SecondaryDrawingWindowFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     LC_AssertHelper assertHelper,
     RectangularWorkspaceHelper rectangularWorkspaceHelper,
     SecondaryDrawingWindowHelper secondaryDrawingWindowHelper,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _rectangularWorkspaceHelper = rectangularWorkspaceHelper;
      _secondaryDrawingWindowHelper = secondaryDrawingWindowHelper;
      _waitHelper = waitHelper;
      _rectWS = common[12];
    }

    #endregion Constructor

    /// <summary>
    /// Scenario: Draw annotations on primary and modify on the secondary drawing window
    /// </summary>

    #region Rectangle Workspace

    [Given(@"the estimator draws a rectangular workspace on the primary drawing")]
    public void GivenTheEstimatorDrawsARectangularWorkspaceOnThePrimaryDrawing()
    {
      RectangleCoords drawWSCoords = new(85, 85, 300, 300);

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _rectangularWorkspaceHelper.DrawRectangleWorkspaceOnLayerStyle(drawWSCoords, "default");
    }

    [Then(@"the estimator moves the rectangular workspace to a new location on the secondary drawing window")]
    public void ThenTheEstimatorMovesTheRectangularWorkspaceToANewLocationOnTheSecondaryDrawingWindow()
    {
      RectangleCoords moveStartEndCoords = new(125, 125, 300, 300);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(moveStartEndCoords);
    }

    [Then(@"the estimator selects the rectangular workspace at its new location on the primary drawing")]
    public void ThenTheEstimatorSelectsTheRectangularWorkspaceAtItsNewLocationOnThePrimaryDrawing()
    {
      PointCoords[] selectRectCoords = { new(300, 300) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectRectCoords);
      _assertHelper.AnnotationTypeAssertHelper(_rectWS);
      _assertHelper.WorkspaceAssertHelper("Workspace 1", "1/8\" = 1'");
    }

    [When(@"the estimator verifies the rectangular workspace is synced to the secondary drawing window")]
    public void WhenTheEstimatorVerifiesTheRectangularWorkspaceIsSyncedToTheSecondaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(0);
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(1);
      _waitHelper.WaitUntilUrlContains("drawing-viewer");
      //_canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      //_canvasLeftHandNavigationToolbarPage.WaitUntilVisibilityOfLeftHandDrawingList();
      //Assert.Equal("1", _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingName(0));
      //_canvasLeftHandNavigationToolbarPage.ClickCloseLeftHandSidePanelButton();
      _secondaryDrawingWindowHelper.SelectAnnotationOnDetached(150, 105);
    }

    #endregion Rectangle Workspace
  }
}
