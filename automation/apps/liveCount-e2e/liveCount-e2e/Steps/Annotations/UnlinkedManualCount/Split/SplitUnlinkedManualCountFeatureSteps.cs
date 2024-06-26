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
      PointCoords[] xyPointCoords = { new(85, 85) };
      PointCoords[] xyPointCoords1 = { new(250, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      UnlinkedManualCountPropertiesValidation(_expectedTotalCount1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords1);
      UnlinkedManualCountPropertiesValidation(_expectedTotalCount2);
    }

    [When(@"the estimator splits two points from a five point manual counted point group")]
    public void WhenTheEstimatorSplitsTwoPointsFromAFivePointManualCountedPointGroup()
    {
      RectangleCoords xyRecCoords = new(65, 65, 115, 115);

      DrawBasicUnlinkedManualCountAnnotation();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "split");
      _waitHelper.PowerNap("large");
    }

    private void DrawBasicUnlinkedManualCountAnnotation()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(100, 85),
        new(150, 85),
        new(200, 85),
        new(250, 85)
      };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", xyPointCoords);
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
