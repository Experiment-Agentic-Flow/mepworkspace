using liveCount_e2e.Helper;
using liveCount_e2e.TestData.LinkedLength.MoveLinkedLength;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.Move
{
  [Binding]
  internal class MoveLinkedLengthFeatureSteps
  {
    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Private Variables

    private static MoveLinkedLengthData _expectedMoveLinkedLengthData1;
    private static MoveLinkedLengthData _expectedMoveLinkedLengthData2;
    private static MoveLinkedLengthData _imperialMoveLinkedLength1;
    private static MoveLinkedLengthData _imperialMoveLinkedLength2;
    private static MoveLinkedLengthData _metricMoveLinkedLength1;
    private static MoveLinkedLengthData _metricMoveLinkedLength2;
    private static List<MoveLinkedLengthData> _moveLinkedLengthDataAll;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private bool _isMetric;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public MoveLinkedLengthFeatureSteps
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasSetupHelper canvasSetupHelper,
        DebugToolsSidePanelHelper debugToolsSidePanelHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        LC_AssertHelper assertHelper,
        ScenarioContext scenarioContext,
        WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _waitHelper = waitHelper;
      _moveLinkedLengthDataAll = JsonConvert.DeserializeObject<List<MoveLinkedLengthData>>(File.ReadAllText(@"TestData/LinkedLength/MoveLinkedLength/MoveLinkedLengthData.json"));
      _imperialMoveLinkedLength1 = _moveLinkedLengthDataAll[0];
      _imperialMoveLinkedLength2 = _moveLinkedLengthDataAll[1];
      _metricMoveLinkedLength1 = _moveLinkedLengthDataAll[2];
      _metricMoveLinkedLength2 = _moveLinkedLengthDataAll[3];
      _scenarioContext = scenarioContext;
      _isMetric = scenarioContext.IsMetric();
    }

    #endregion Constructor

    [Then(@"the estimator validates the updated lengths for both groups")]
    public void ThenTheEstimatorValidatesTheUpdatedLengthsForBothGroups()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      int[] xyCoords1 =
 {
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _assertHelper.MovedLinkedLengthAssertHelper(_expectedMoveLinkedLengthData1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      _assertHelper.MovedLinkedLengthAssertHelper(_expectedMoveLinkedLengthData2);
    }

    [When(@"the estimator multi selects and moves the two linked points in separate groups to a new location")]
    public void WhenTheEstimatorMultiSelectsAndMovesTheTwoLinkedPointsInSeparateGroupsToANewLocation()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawTwoLinkedAnnotationGroups();
      BoxInAndMoveLinkedLengthGroups();
    }

    private void BoxInAndMoveLinkedLengthGroups()
    {
      int[] xyCoords = { 135, 65, 210, 110, };
      int[] xyCoords1 = { xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords1);
    }

    private void DrawTwoLinkedAnnotationGroups()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      int[] xyCoords1 =
      {
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
      };

      _expectedMoveLinkedLengthData1 = _imperialMoveLinkedLength1;
      _expectedMoveLinkedLengthData2 = _imperialMoveLinkedLength2;

      if (_isMetric)
      {
        _expectedMoveLinkedLengthData1 = _metricMoveLinkedLength1;
        _expectedMoveLinkedLengthData2 = _metricMoveLinkedLength2;
      }

      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("medium");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("medium");
    }
  }
}
