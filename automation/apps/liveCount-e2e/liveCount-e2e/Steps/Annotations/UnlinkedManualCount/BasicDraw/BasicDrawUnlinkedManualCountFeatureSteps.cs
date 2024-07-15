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

namespace liveCount_e2e.Steps.Annotations.UnlinkedManualCount.BasicDraw
{
  [Binding]
  internal class BasicDrawUnlinkedManualCountFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    private static CommonAnnotationData _linkedState;
    private static CommonAnnotationData _typeManualCount;
    private static CommonAnnotationData _unlinkedState;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Manual Count Data

    private static ManualCountData _addToRun;
    private static ManualCountData _basicDraw5Points;
    private static ManualCountData _expectedTotalCount;
    private static ManualCountData _expectedTotalCount1;
    private static ManualCountData _expectedTotalCount2;
    private static ManualCountData _manualCountUndoPointGroup;
    private static ManualCountData _uncountUnlinkedManualPoint;
    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));

    #endregion Manual Count Data

    #region Canvas Toaster Data

    private static CanvasToasterMessages _expectedToasterMessage;
    private static CanvasToasterMessages _invalidMergeDifferingType;
    private static CanvasToasterMessages _invalidMergeOnSameAnnotation;
    private static List<CanvasToasterMessages> toaster = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"));

    #endregion Canvas Toaster Data

    #region Canvas Coordinates

    private static PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
    private static PointCoords[] lengthDrawCoords = { new(150, 300), new(300, 300) };
    private static PointCoords[] x150y85 = { new(150, 85) };
    private static PointCoords[] x250y85 = { new(250, 85) };
    private static PointCoords[] x300y150 = { new(300, 150) };
    private static PointCoords[] x300y300 = { new(300, 300) };
    private static PointCoords[] x300y85 = { new(300, 85) };
    private static PointCoords[] x500y500 = { new(500, 500) };
    private static PointCoords[] x85y85 = { new(85, 85) };
    private static PointCoords[] xyCoordsMerge = { new(200, 85), new(100, 85) };
    private static PointCoords[] xyPointCoords1Draw = { new(85, 85), new(100, 85) };
    private static PointCoords[] xyPointCoords2Draw = { new(150, 85), new(200, 85), new(300, 85) };
    private static RectangleCoords xyRecCoords = new(65, 65, 115, 115);

    #endregion Canvas Coordinates

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ManualCountHelper _manualCountHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawUnlinkedManualCountFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasContextMenuPage canvasContextMenuPage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      LC_AssertHelper assertHelper,
      ManualCountHelper manualCountHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      WaitHelper waitHelper
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _manualCountHelper = manualCountHelper;
      _waitHelper = waitHelper;

      InitializeData();
    }

    private void InitializeData()
    {
      _linkedState = common[13];
      _unlinkedState = common[14];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _typeManualCount = common[4];
      _addToRun = data[0];
      _basicDraw5Points = data[1];
      _expectedTotalCount1 = data[2];
      _expectedTotalCount2 = data[3];
      _invalidMergeDifferingType = toaster[2];
      _invalidMergeOnSameAnnotation = toaster[0];
      _uncountUnlinkedManualPoint = data[4];
      _manualCountUndoPointGroup = data[5];
    }

    #endregion Constructor

    #region Scenario: Draw a 5 point unlinked manual count annotation using default layer / style then perform an add to run

    [Then(@"the estimator activates add to run by context menu to draw addtional annotations")]
    public void ThenTheEstimatorActivatesAddToRunByContextMenuToDrawAddtionalAnnotations()
    {
      _expectedTotalCount = _addToRun;

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x150y85[0].X, x150y85[0].Y, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x300y150);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x300y150);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _expectedTotalCount);
    }

    [Then(@"the estimator locks the unlinked manual count annotation")]
    public void ThenTheEstimatorLocksTheUnlinkedManualCountAnnotation()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x85y85[0].X, x85y85[0].Y, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(x85y85[0].X, x85y85[0].Y);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a five point unlinked manual count annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAFivePointUnlinkedManualCountAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;
      _expectedLinkState = _unlinkedState;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x85y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _basicDraw5Points);
    }

    #endregion Scenario: Draw a 5 point unlinked manual count annotation using default layer / style then perform an add to run

    #region Scenario: Draw a five point unlinked manual count annotation on custom layer and style then split annotation group

    [Then(@"the estimator splits two points from a five point manual counted point group")]
    public void ThenTheEstimatorSplitsTwoPointsFromAFivePointManualCountedPointGroup()
    {
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x85y85[0].X, x85y85[0].Y, "split");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x85y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _expectedTotalCount1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x250y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _expectedTotalCount2);
    }

    [When(@"the estimator draws a five point unlinked manual count annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAFivePointUnlinkedManualCountAnnotationOnCustomLayerWithCustomStyle()
    {
      _expectedStyleData = _customStyleData;
      _expectedLinkState = _unlinkedState;
      _expectedAnnotationType = _typeManualCount;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x85y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _basicDraw5Points);
    }

    #endregion Scenario: Draw a five point unlinked manual count annotation on custom layer and style then split annotation group

    #region Scenario: Merge placed unlinked manual count annotations then uncount a point

    [Then(@"the estimator merges an unlinked manual count with an unlinked length annotation")]
    public void ThenTheEstimatorMergesAnUnlinkedManualCountWithAnUnlinkedLengthAnnotation()
    {
      _expectedToasterMessage = _invalidMergeDifferingType;

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", lengthDrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      _waitHelper.PowerNap("large");
      _manualCountHelper.MergeManualCountAnnotation(85, 85, x300y300);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x500y500);
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator merges the unlinked count into itself")]
    public void ThenTheEstimatorMergesTheUnlinkedCountIntoItself()
    {
      _expectedToasterMessage = _invalidMergeOnSameAnnotation;

      _waitHelper.PowerNap("large");
      _manualCountHelper.MergeManualCountAnnotation(x85y85[0].X, x85y85[0].Y, x85y85);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator merges the two separate unlinked manual count annotation groups")]
    public void WhenTheEstimatorMergesTheTwoSeparateUnlinkedManualCountAnnotationGroups()
    {
      _expectedStyleData = _defaultStyleData;
      _expectedLinkState = _unlinkedState;
      _expectedAnnotationType = _typeManualCount;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawTwoUnlinkedAnnotationGroups("UnlinkedManualCount", xyPointCoords1Draw, "UnlinkedManualCount", xyPointCoords2Draw);
      _manualCountHelper.MergeManualCountAnnotation(x85y85[0].X, x85y85[0].Y, xyCoordsMerge);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _basicDraw5Points);
    }

    [When(@"the estimator uncounts one point via annotation properties")]
    public void WhenTheEstimatorUncountsOnePointViaAnnotationProperties()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x150y85);
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x150y85);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(_uncountUnlinkedManualPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
    }

    #endregion Scenario: Merge placed unlinked manual count annotations then uncount a point

    #region Scenario : Undo active unlinked manual count draw operation by context menu

    [Then(@"the estimator validates the total count updated after undo")]
    public void ThenTheEstimatorValidatesTheTotalCountUpdatedAfterUndo()
    {
      _expectedStyleData = _defaultStyleData;
      _expectedLinkState = _unlinkedState;
      _expectedAnnotationType = _typeManualCount;
      _expectedTotalCount = _manualCountUndoPointGroup;

      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _manualCountUndoPointGroup);
    }

    [When(@"the estimator removes one point via context menu undo while in active draw")]
    public void WhenTheEstimatorRemovesOnePointViaContextMenuUndoWhileInActiveDraw()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", fivePointDrawCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x300y85[0].X, x300y85[0].Y, "undo");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x85y85);
    }

    #endregion Scenario : Undo active unlinked manual count draw operation by context menu

    #region Scenario: Link and unlink a five point manual count annotation group

    [Then(@"the estimator unlinks a five point manual count annotation group")]
    public void ThenTheEstimatorUnlinksAFivePointManualCountAnnotationGroup()
    {
      _debugToolsSidePanelHelper.UnlinkAnnotaton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x85y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _unlinkedState, _basicDraw5Points);
    }

    [When(@"the estimator links a five point manual count annotation group")]
    public void WhenTheEstimatorLinksAFivePointManualCountAnnotationGroup()
    {
      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Count", x85y85);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x85y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _linkedState, _basicDraw5Points);
    }

    #endregion Scenario: Link and unlink a five point manual count annotation group

    #region Scenario: Cancel Add to Run and verify original annotaton properties

    [Then(@"the estimator cancels the add to run by annotation toolbar count button")]
    public void ThenTheEstimatorCancelsTheAddToRunByAnnotationToolbarCountButton()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x150y85[0].X, x150y85[0].Y, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x300y150);
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedManualCount");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x250y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _basicDraw5Points);
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator cancels the add to run by context menu cancel")]
    public void ThenTheEstimatorCancelsTheAddToRunByContextMenuCancel()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x150y85[0].X, x150y85[0].Y, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x300y150);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x300y85[0].X, x300y85[0].Y, "cancel");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x85y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _basicDraw5Points);
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator cancels the add to run by undo")]
    public void WhenTheEstimatorCancelsTheAddToRunByUndo()
    {
      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;
      _expectedLinkState = _unlinkedState;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x150y85[0].X, x150y85[0].Y, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x300y150);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x300y85[0].X, x300y85[0].Y, "undo");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(x300y85[0].X, x300y85[0].Y, "undo");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(x250y85);
      _manualCountHelper.ManualCounPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _expectedLinkState, _basicDraw5Points);
      _waitHelper.PowerNap("large");
    }

    #endregion Scenario: Cancel Add to Run and verify original annotaton properties
  }
}
