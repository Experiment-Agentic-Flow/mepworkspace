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
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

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

      int[] xyCoordsMerge = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _waitHelper.PowerNap("large");
      MergeUnlinkedManualCountAnnotation(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xyCoordsMerge);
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

      int[] xyCoordsCount = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoordsLength = { xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoordsMerge = { xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] deselectCoords = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawTwoUnlinkedAnnotationGroups("UnlinkedManualCount", xyCoordsCount, "UnlinkedLength", xyCoordsLength);
      _waitHelper.PowerNap("large");
      MergeUnlinkedManualCountAnnotation(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xyCoordsMerge);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(deselectCoords);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator merges the two separate unlinked manual count annotation groups")]
    public void WhenTheEstimatorMergesTheTwoSeparateUnlinkedManualCountAnnotationGroups()
    {
      int[] xyCoords1Draw = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoords2Draw = { xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoordsMerge = { xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawTwoUnlinkedAnnotationGroups("UnlinkedManualCount", xyCoords1Draw, "UnlinkedManualCount", xyCoords2Draw);
      MergeUnlinkedManualCountAnnotation(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xyCoordsMerge);
    }

    private void DrawTwoUnlinkedAnnotationGroups(string annotationType1, int[] xyCoords1, string annotationType2, int[] xyCoords2)
    {
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation(annotationType1, "Click", xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation(annotationType2, "Click", xyCoords2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void MergeUnlinkedManualCountAnnotation(int xCoord, int yCoord, int[] xyCoords)
    {
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xCoord, yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
    }
  }
}
