using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.UnlinkedManualCount.Split
{
  [Binding]
  internal class SplitUnlinkedManualCountFeatureSteps
  {
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy115CanvasCoordinates = coordinates[33];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy65CanvasCoordinates = coordinates[32];
    private CanvasCoordinates xy80CanvasCoordinates = coordinates[10];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData _defaultStyleLayer = common[15];
    private CommonAnnotationData _linkState = common[14];
    private CommonAnnotationData _type = common[4];

    #endregion Common Annotation Data

    #region Manual Count Data

    private static ManualCountData _expectedTotalCount1;
    private static ManualCountData _expectedTotalCount2;
    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));

    #endregion Manual Count Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public SplitUnlinkedManualCountFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasSetupHelper canvasSetupHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      LC_AssertHelper assertHelper,
      WaitHelper waitHelper
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _waitHelper = waitHelper;
      _expectedTotalCount1 = data[2];
      _expectedTotalCount2 = data[3];
    }

    #endregion Constructor

    [Then(@"the estimator validates the two unlinked point groups created by split")]
    public void ThenTheEstimatorValidatesTheTwoUnlinkedPointGroupsCreatedBySplit()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoords1 = { xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      UnlinkedManualCountPropertiesValidation(_expectedTotalCount1);
      //_assertHelper.ManualCountTotalCountAssertHelper(_expectedTotalCount1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      UnlinkedManualCountPropertiesValidation(_expectedTotalCount2);
      //_assertHelper.ManualCountTotalCountAssertHelper(_expectedTotalCount2);
    }

    [When(@"the estimator splits two points from a five point manual counted point group")]
    public void WhenTheEstimatorSplitsTwoPointsFromAFivePointManualCountedPointGroup()
    {
      int[] xyCoords = {
        xy65CanvasCoordinates.xCoord, xy65CanvasCoordinates.yCoord,
        xy115CanvasCoordinates.xCoord, xy115CanvasCoordinates.yCoord,
      };

      DrawBasicUnlinkedManualCountAnnotation();
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoords);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "split");
      _waitHelper.PowerNap("large");
    }

    private void DrawBasicUnlinkedManualCountAnnotation()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedManualCount", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void UnlinkedManualCountPropertiesValidation(ManualCountData expectedTotalCount)
    {
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_defaultStyleLayer);
      _assertHelper.AnnotationTypeAssertHelper(_type);
      _assertHelper.CanvasAnnotationLinkStateHelper(_linkState);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _assertHelper.ManualCountTotalCountAssertHelper(expectedTotalCount);
    }
  }
}
