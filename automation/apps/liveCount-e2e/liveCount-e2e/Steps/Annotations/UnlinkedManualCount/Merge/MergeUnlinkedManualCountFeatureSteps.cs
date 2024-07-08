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
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedManualCount.Merge
{
  [Binding]
  internal class MergeUnlinkedManualCountFeatureSteps
  {

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    private CommonAnnotationData _expectedAnnotationType = common[4];
    private CommonAnnotationData _expectedDefaultStyleData = common[15];
    private CommonAnnotationData _expectedLinkState = common[14];

    #endregion Common Annotation Data

    #region Manual Count Data

    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));
    private ManualCountData _expectedTotalCount = data[1];

    #endregion Manual Count Data

    #region Canvas Toaster Data

    private static CanvasToasterMessages _expectedToasterMessage;
    private static CanvasToasterMessages _invalidMergeDifferingType;
    private static CanvasToasterMessages _invalidMergeOnSameAnnotation;
    private static List<CanvasToasterMessages> toaster = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"));

    #endregion Canvas Toaster Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public MergeUnlinkedManualCountFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasToasterPage canvasToasterPage,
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
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
      _invalidMergeDifferingType = toaster[2];
      _invalidMergeOnSameAnnotation = toaster[0];
    }

    #endregion Constructor

    [Then(@"the estimator merges the unlinked count into itself")]
    public void ThenTheEstimatorMergesTheUnlinkedCountIntoItself()
    {
      _expectedToasterMessage = _invalidMergeOnSameAnnotation;

      PointCoords[] xyPointCoordsMerge = { new(85, 85) };

      _waitHelper.PowerNap("large");
      MergeUnlinkedManualCountAnnotation(85, 85, xyPointCoordsMerge);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator validates the merged unlinked manual count point group via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheMergedUnlinkedManualCountPointGroupViaTheAnnotationPropertiesSidePanel()
    {
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_expectedDefaultStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _assertHelper.ManualCountTotalCountAssertHelper(_expectedTotalCount);
    }

    [When(@"the estimator merges an unlinked manual count with an unlinked length annotation")]
    public void WhenTheEstimatorMergesAnUnlinkedManualCountWithAnUnlinkedLengthAnnotation()
    {
      _expectedToasterMessage = _invalidMergeDifferingType;

      PointCoords[] xyPointCoords = { new(85, 85) };
      PointCoords[] xyPointCoordsLength = { new(150, 85), new(300, 85) };
      PointCoords[] xyPointCoordsMerge = { new(300, 85) };
      PointCoords[] xyPointCoordsDeselect = { new(500, 500) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawTwoUnlinkedAnnotationGroups("UnlinkedManualCount", xyPointCoords, "UnlinkedLength", xyPointCoordsLength);
      _waitHelper.PowerNap("large");
      MergeUnlinkedManualCountAnnotation(85, 85, xyPointCoordsMerge);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsDeselect);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator merges the two separate unlinked manual count annotation groups")]
    public void WhenTheEstimatorMergesTheTwoSeparateUnlinkedManualCountAnnotationGroups()
    {
      PointCoords[] xyPointCoords1Draw = { new(85, 85), new(100, 85) };
      PointCoords[] xyPointCoords2Draw = {
        new(150, 85),
        new(200, 85),
        new(300, 85)
      };
      PointCoords[] xyPointCoordsMerge = { new(200, 85), new(100, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawTwoUnlinkedAnnotationGroups("UnlinkedManualCount", xyPointCoords1Draw, "UnlinkedManualCount", xyPointCoords2Draw);
      MergeUnlinkedManualCountAnnotation(85, 85, xyPointCoordsMerge);
    }

    private void DrawTwoUnlinkedAnnotationGroups(string annotationType1, PointCoords[] xyCoords1, string annotationType2, PointCoords[] xyCoords2)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints(annotationType1, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints(annotationType2, xyCoords2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void MergeUnlinkedManualCountAnnotation(int xCoord, int yCoord, PointCoords[] xyCoords)
    {
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xCoord, yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyCoords);
      //_waitHelper.PowerNap("large");
    }
  }
}
