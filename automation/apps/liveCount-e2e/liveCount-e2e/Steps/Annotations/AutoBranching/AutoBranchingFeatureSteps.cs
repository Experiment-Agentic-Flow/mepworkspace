using liveCount_e2e.Helper;
using liveCount_e2e.Pages.AutoBranching;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.AutoBranching
{
  [Binding]
  public class AutoBranchingFeatureSteps
  {
    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private ManualCountHelper _manualCountHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private AutoBranchingPage _autoBranchingPage;
    private LengthHelper _lengthHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;

    #endregion Private Variables

    #region Constructor

    public AutoBranchingFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasSetupHelper canvasSetupHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      LC_AssertHelper assertHelper,
      ManualCountHelper manualCountHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasContextMenuPage canvasContextMenuPage,
      AutoBranchingPage autoBranchingPage,
      LengthHelper lengthHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _manualCountHelper = manualCountHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _autoBranchingPage = autoBranchingPage;
      _lengthHelper = lengthHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
    }

    #endregion Constructor

    #region Scenario: Connect one point to an end point

    [When(@"the estimator connects one manual counted point to an end point")]
    public void WhenTheEstimatorConnectsOneManualCountedPointToAnEndPoint()
    {
      PointCoords[] startpoint = { new(85, 85) };
      PointCoords[] endPoint = { new(350, 85) };
      string endPointName = "EndPt1";

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(startpoint);
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(endPoint);
      CreateNewEndPointContextMenu(350, 85);
      ConnectToEndPointByName(85, 85, endPointName);
    }

    [Then(@"the estimator should see the starting point connected to the end point with correct quantities")]
    public void ThenTheEstimatorShouldSeeTheStartingPointConnectedToTheEndPointWithCorrectQuantities()
    {
      PointCoords[] selectCoords = { new(200, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("0 of 2", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("1 of 1", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("14.13 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }
    #endregion Scenario: Connect one point to an end point

    #region Scenario: Connect multiple points to an end point from context menu list

    [When(@"the estimator connects a point in a length run and a manual counted poin to an end point from the context menu list")]
    public void WhenTheEstimatorConnectsAPointInALengthRunAndAManualCountedPoinToAnEndPointFromTheContextMenuList()
    {
      RectangleCoords boxInCoords = new(65, 65, 105, 210);
  
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawLengthAndCountForAutoBranching();
      CreateNewEndPointContextMenu(300, 300);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(boxInCoords);
      ConnectToEndPointByName(85, 85, "EndPt1");
    }

    [Then(@"the estimator should see the starting points connected to the end point with correct quantities")]
    public void ThenTheEstimatorShouldSeeTheStartingPointsConnectedToTheEndPointWithCorrectQuantities()
    {
      // point in length connected to end point
      PointCoords[] selectCoords = { new(85, 145) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("0 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("2 of 2", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("22.94 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

      // manual count connected to end point
      PointCoords[] selectCoords1 = { new(100, 235) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords1);
      Assert.Equal("0 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("2 of 2", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("16.00 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }
    #endregion Scenario: Connect multiple points to an end point from context menu list

    #region Scenario: Connect multiple points to an end point while not crossing avoidance area

    [When(@"the estimator connects a point in a length run and a manual counted point to an end point while not crossing avoidance area")]
    public void WhenTheEstimatorConnectsAPointInALengthRunAndAManualCountedPointToAnEndPointWhileNotCrossingAvoidanceArea()
    {
      RectangleCoords boxInCoords = new(65, 65, 105, 210);
      PointCoords[] avoidanceAreaCoords = { new(170, 170), new(270, 170), new(270, 340), new(170, 340) };
 
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawLengthAndCountForAutoBranching();
      CreateNewEndPointContextMenu(300, 300);
      CreateNewAvoidanceArea(avoidanceAreaCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(boxInCoords);
      ConnectToEndPointByName(85, 85, "EndPt1");
    }

    [Then(@"the estimator should see the route line not crossing the avoidance area and the starting points connected to the end point with correct quantities")]
    public void ThenTheEstimatorShouldSeeTheRouteLineNotCrossingTheAvoidanceAreaAndTheStartingPointsConnectedToTheEndPointWithCorrectQuantities()
    {
      // point in length connected to end point
      PointCoords[] selectCoords = { new(130, 85) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("0 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("2 of 2", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("22.94 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

      // manual count connected to end point
      PointCoords[] selectCoords1 = { new(125, 160) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords1);
      Assert.Equal("0 of 4", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("3 of 3", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("20.27 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }
    #endregion Scenario: Connect multiple points to an end point while not crossing avoidance area

    #region Scenario: Connect point to an end point while following defined pathway route

    [When(@"the estimator connects a manual counted point to an end point while following defined pathway route")]
    public void WhenTheEstimatorConnectsAManualCountedPointToAnEndPointWhileFollowingDefinedPathwayRoute()
    {
      PointCoords[] pathwayCoords = { new(135, 85), new(350, 85), new(350, 250), new(600, 250) };
      PointCoords[] startpoint = { new(85, 85) };
      PointCoords[] endPoint = { new(635, 250) };
      PointCoords[] deSelectCoords = { new(500, 500) };
      string endPointName = "EndPt1";

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(startpoint);
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(endPoint);
      CreateNewPathway(pathwayCoords);
      CreateNewEndPointContextMenu(635, 250);
      ConnectToEndPointByName(85, 85, endPointName);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    [Then(@"the estimator should see the starting point connected to the end point with correct quantities following the pathway route")]
    public void ThenTheEstimatorShouldSeeTheStartingPointConnectedToTheEndPointWithCorrectQuantitiesFollowingThePathwayRoute()
    {
      PointCoords[] selectCoords = { new(340, 145) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("No", _autoBranchingPage.ReturnTextLinkedStatusField());
      Assert.Equal("38.14 ft", _autoBranchingPage.ReturnTextTotalLengthField());
    }


    #endregion Scenario: Connect point to an end point while following defined pathway route

    #region Scenario: Connect point to an end point while following orthogonal route

    [When(@"the estimator connects a manual counted point to an end point while ignoring defined pathway by following orthogonal route")]
    public void WhenTheEstimatorConnectsAManualCountedPointToAnEndPointWhileIgnoringDefinedPathwayByFollowingOrthogonalRoute()
    {
      PointCoords[] pathwayCoords = { new(135, 85), new(350, 85), new(350, 250), new(600, 250) };
      PointCoords[] startpoint = { new(85, 85) };
      PointCoords[] endPoint = { new(635, 250) };
      PointCoords[] deSelectCoords = { new(500, 500) };
      string endPointName = "EndPt1";

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(startpoint);
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(endPoint);
      CreateNewPathway(pathwayCoords);
      CreateNewEndPointContextMenu(635, 250);
      ConnectToEndPointByName(85, 85, endPointName);
      _autoBranchingPage.ClickRouteDropdownArrow();
      _autoBranchingPage.ClickOrthogonalRouteOption();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    [Then(@"the estimator should see the starting point connected to the end point with correct quantities following orthogonal route")]
    public void ThenTheEstimatorShouldSeeTheStartingPointConnectedToTheEndPointWithCorrectQuantitiesFollowingOrthogonalRoute()
    {
      PointCoords[] selectCoords = { new(340, 145) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("No", _autoBranchingPage.ReturnTextLinkedStatusField());
      Assert.Equal("38.13 ft", _autoBranchingPage.ReturnTextTotalLengthField());
    }

    #endregion

    #region Scenario: Connect point to an end point while following direct route

    [When(@"the estimator connects a manual counted point to an end point while ignoring defined pathway by following direct route")]
    public void WhenTheEstimatorConnectsAManualCountedPointToAnEndPointWhileIgnoringDefinedPathwayByFollowingDirectRoute()
    {
      PointCoords[] pathwayCoords = { new(135, 85), new(350, 85), new(350, 250), new(600, 250) };
      PointCoords[] startpoint = { new(85, 85) };
      PointCoords[] endPoint = { new(635, 250) };
      PointCoords[] deSelectCoords = { new(500, 500) };
      string endPointName = "EndPt1";

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(startpoint);
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(endPoint);
      CreateNewPathway(pathwayCoords);
      CreateNewEndPointContextMenu(635, 250);
      ConnectToEndPointByName(85, 85, endPointName);
      _autoBranchingPage.ClickRouteDropdownArrow();
      _autoBranchingPage.ClickDirectRouteOption();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    [Then(@"estimator should see the starting point connected to the end point with correct quantities following direct route")]
    public void ThenEstimatorShouldSeeTheStartingPointConnectedToTheEndPointWithCorrectQuantitiesFollowingDirectRoute()
    {
      PointCoords[] selectCoords = { new(436, 189) };
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      Assert.Equal("0 of 2", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal("1 of 1", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal("30.62 ft", _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    #endregion Scenario: Connect point to an end point while following direct route

    #region Scenario: Connect multiple points to an end point by select on drawing
    [When(@"the estimator connects a point in a length run and a manual counted point to an end point by selecting on the drawing")]
    public void WhenTheEstimatorConnectsAPointInALengthRunAndAManualCountedPointToAnEndPointBySelectingOnTheDrawing()
    {
      PointCoords[] startpoint = { new(85, 85) };
      PointCoords[] endPoint = { new(300, 300) };
      RectangleCoords boxInCoords = new(65, 65, 105, 210);

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawLengthAndCountForAutoBranching();
      CreateNewEndPointContextMenu(300, 300);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(boxInCoords);
      ConnectToEndPointBySelectOnDrawing(85, 85, endPoint);
    }

    #endregion 

    #region Private Methods

    private void DrawLengthAndCountForAutoBranching()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(300, 85) };
      PointCoords[] startpoint = { new(100, 200) };
      PointCoords[] endPoint = { new(300, 300) };

      _lengthHelper.DrawBasicUnlinkedLength(xyPointCoords);
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(startpoint);
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(endPoint);
    }

    private void ConnectToEndPointByName(int x, int y, string endPointName)
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x, y, "connectToEndPoint");
      _canvasContextMenuPage.ClickConnectToEndPointMenuItem(endPointName);
    }

    private void ConnectToEndPointBySelectOnDrawing(int x, int y, PointCoords[] endPoint)
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x, y, "connectToEndPoint");
      _autoBranchingPage.ClickSelectEndPointOnDrawing();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(endPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(endPoint);
    }

    private void CreateNewEndPointContextMenu(int x, int y)
    {
      string endPointName = "EndPt1";
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x, y, "setAsEndPoint");
      _autoBranchingPage.WaitEndPointNameTextField();
      _autoBranchingPage.ClickEnterEndPointNameTextField();
      _autoBranchingPage.SendKeysEndPointNameTextField(endPointName);
      _autoBranchingPage.ClickConfirmEndPointNameButton();
    }

    private void CreateNewAvoidanceArea(PointCoords[] xyPointCoords)
    {
      _autoBranchingPage.ClickAutoBranchingButtonPicker();
      _autoBranchingPage.ClickAutoBranchingToolbarDropdownOption(1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void CreateNewPathway(PointCoords[] xyPointCoords)
    {
      _autoBranchingPage.ClickAutoBranchingButtonPicker();
      _autoBranchingPage.ClickAutoBranchingToolbarDropdownOption(0);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    #endregion Private Methods
  }
}
