using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedManualCount.BasicDraw
{
  [Binding]
  internal class ManualCountFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _customAnnotationDescription;
    private static CommonAnnotationData _customPointStyle;
    private static CommonAnnotationData _customPointText;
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
    private static ManualCountData _pastedPoint;
    private static ManualCountData _uncountUnlinkedManualPoint;
    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));

    #endregion Manual Count Data

    #region Canvas Toaster Data

    private static CanvasToasterMessages _deleteContinuationPoint;
    private static CanvasToasterMessages _expectedToasterMessage;
    private static CanvasToasterMessages _invalidMergeDifferingType;
    private static CanvasToasterMessages _invalidMergeOnSameAnnotation;
    private static List<CanvasToasterMessages> toaster = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"));

    #endregion Canvas Toaster Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ManualCountHelper _manualCountHelper;
    private ScenarioContext _scenarioContext;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public ManualCountFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasContextMenuPage canvasContextMenuPage,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      CanvasSnackbarPage canvasSnackbarPage,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
      HeaderPage headerPage,
      LC_AssertHelper assertHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      ManualCountHelper manualCountHelper,
      SettingsStyleHelper settingsStyleHelper,
      WaitHelper waitHelper,
      ScenarioContext scenarioContext
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasSnackbarPage = canvasSnackbarPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _manualCountHelper = manualCountHelper;
      _waitHelper = waitHelper;
      _scenarioContext = scenarioContext;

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
      _deleteContinuationPoint = toaster[8];
      _customPointStyle = common[18];
      _customPointText = common[19];
      _customAnnotationDescription = common[20];
      _pastedPoint = data[6];
    }

    #endregion Constructor

    #region Scenario: Draw a 5 point unlinked manual count annotation using default layer / style then perform an add to run

    [Then(@"the estimator activates add to run by context menu to draw addtional annotations")]
    public void ThenTheEstimatorActivatesAddToRunByContextMenuToDrawAddtionalAnnotations()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150) };
      PointCoords[] selectCoords = { new(85, 85) };
      _expectedTotalCount = _addToRun;

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _typeManualCount, _expectedTotalCount);
    }

    [Then(@"the estimator locks the manual count annotation")]
    public void ThenTheEstimatorLocksTheManualCountAnnotation()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [When(@"the estimator draws a five point unlinked manual count annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAFivePointUnlinkedManualCountAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
      PointCoords[] firstManualCountPoint = { new(85, 85) };

      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;
      _expectedLinkState = _unlinkedState;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    #endregion Scenario: Draw a 5 point unlinked manual count annotation using default layer / style then perform an add to run

    #region Scenario: Draw a five point unlinked manual count annotation on custom layer and style then split annotation group

    [Then(@"the estimator splits two points from a five point manual counted point group")]
    public void ThenTheEstimatorSplitsTwoPointsFromAFivePointManualCountedPointGroup()
    {
      PointCoords[] firstManualCountPointGroup1 = { new(85, 85) };
      PointCoords[] firstManualCountPointGroup2 = { new(250, 85) };
      PointCoords[] deSelectCoords = { new(300, 300) };
      RectangleCoords xyRecCoords = new(65, 65, 115, 115);

      var group1LinkStateString = (string)_scenarioContext["group1LinkState"];
      var group1LinkState = group1LinkStateString == "linked" ? _linkedState : _unlinkedState;

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyRecCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPointGroup1);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "split");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPointGroup1);
      _assertHelper.CanvasAnnotationLinkStateHelper(group1LinkState);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _typeManualCount, _expectedTotalCount1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPointGroup2);
      _assertHelper.CanvasAnnotationLinkStateHelper(_unlinkedState);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _typeManualCount, _expectedTotalCount2);
    }

    [When(@"the estimator draws a five point unlinked manual count annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAFivePointUnlinkedManualCountAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
      PointCoords[] firstManualCountPoint = { new(85, 85) };
      PointCoords[] deSelectCoords = { new(300, 300) };

      _expectedStyleData = _customStyleData;
      _expectedLinkState = _unlinkedState;
      _scenarioContext["group1LinkState"] = "unlinked";

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _typeManualCount, _basicDraw5Points);
    }

    #endregion Scenario: Draw a five point unlinked manual count annotation on custom layer and style then split annotation group

    #region Scenario: Merge placed unlinked manual count annotations then uncount a point

    [Then(@"the estimator merges an unlinked manual count with an unlinked length annotation")]
    public void ThenTheEstimatorMergesAnUnlinkedManualCountWithAnUnlinkedLengthAnnotation()
    {
      PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
      PointCoords[] lengthDrawCoords = { new(150, 300), new(300, 300) };
      PointCoords[] lengthEndPoint = { new(300, 300) };
      PointCoords[] deselectPoint = { new(500, 500) };
      PointCoords[] selectPoint = { new(85, 85) };

      _expectedToasterMessage = _invalidMergeDifferingType;

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", lengthDrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint);
      _manualCountHelper.MergeManualCountAnnotation(85, 85, lengthEndPoint);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPoint);
      _canvasSnackbarPage.IsSnackbarCancelButtonVisible();
      _canvasSnackbarPage.ClickSnackbarCancelButton();
    }

    [Then(@"the estimator merges the unlinked count into itself")]
    public void ThenTheEstimatorMergesTheUnlinkedCountIntoItself()
    {
      PointCoords[] mergePoint = { new(200, 85) };
      PointCoords[] selectPoint = { new(85, 85) };
      _expectedToasterMessage = _invalidMergeOnSameAnnotation;

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPoint);
      _manualCountHelper.MergeManualCountAnnotation(85, 85, mergePoint);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
    }

    [When(@"the estimator merges the two separate unlinked manual count annotation groups")]
    public void WhenTheEstimatorMergesTheTwoSeparateUnlinkedManualCountAnnotationGroups()
    {
      PointCoords[] manualCountGroup1 = { new(85, 85), new(100, 85) };
      PointCoords[] manualCountGroup2 = { new(150, 85), new(200, 85), new(300, 85) };
      PointCoords[] manualCountMerge = { new(200, 85) };
      _expectedStyleData = _defaultStyleData;
      _expectedLinkState = _unlinkedState;
      _expectedAnnotationType = _typeManualCount;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawTwoUnlinkedAnnotationGroups("UnlinkedManualCount", manualCountGroup1, "UnlinkedManualCount", manualCountGroup2);
      _manualCountHelper.MergeManualCountAnnotation(85, 85, manualCountMerge);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    [When(@"the estimator uncounts one point via annotation properties")]
    public void WhenTheEstimatorUncountsOnePointViaAnnotationProperties()
    {
      PointCoords[] uncountedPoint = { new(150, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(uncountedPoint);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      _graphicalTakeoffAnnotationSidePanelPage.ClickIncludeInCheckBox();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(uncountedPoint);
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

      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _manualCountUndoPointGroup);
    }

    [When(@"the estimator removes one point via context menu undo while in active draw")]
    public void WhenTheEstimatorRemovesOnePointViaContextMenuUndoWhileInActiveDraw()
    {
      PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
      PointCoords[] firstManualCountPoint = { new(85, 85) };
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicDrawLinkedManualCount");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      if (isLinked)
      {
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", fivePointDrawCoords);
      }
      else
      {
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", fivePointDrawCoords);
      }
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "undo");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
    }

    #endregion Scenario : Undo active unlinked manual count draw operation by context menu

    #region Scenario: Link and unlink a five point manual count annotation group

    [Then(@"the estimator unlinks a five point manual count annotation group")]
    public void ThenTheEstimatorUnlinksAFivePointManualCountAnnotationGroup()
    {
      PointCoords[] firstManualCountPoint = { new(85, 85) };
      PointCoords[] deselectPoint = { new(300, 300) };

      _debugToolsSidePanelHelper.UnlinkAnnotaton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    [When(@"the estimator links a five point manual count annotation group")]
    public void WhenTheEstimatorLinksAFivePointManualCountAnnotationGroup()
    {
      PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
      PointCoords[] firstManualCountPoint = { new(85, 85) };

      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      _debugToolsSidePanelHelper.LinkAnnotationToEstimating("Count", firstManualCountPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    #endregion Scenario: Link and unlink a five point manual count annotation group

    #region Scenario: Cancel Add to Run and verify original annotaton properties

    [Then(@"the estimator cancels the add to run by annotation toolbar count button")]
    public void ThenTheEstimatorCancelsTheAddToRunByAnnotationToolbarCountButton()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150) };
      PointCoords[] lastManualCountPoint = { new(250, 85) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedManualCount");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(lastManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    [Then(@"the estimator cancels the add to run by context menu cancel")]
    public void ThenTheEstimatorCancelsTheAddToRunByContextMenuCancel()
    {
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150) };
      PointCoords[] firstManualCountPoint = { new(85, 85) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "cancel");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    [When(@"the estimator cancels the add to run by undo")]
    public void WhenTheEstimatorCancelsTheAddToRunByUndo()
    {
      PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
      PointCoords[] xyPointCoordsAddToRun = { new(300, 150) };
      PointCoords[] lastManualCountPoint = { new(250, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;
      _expectedLinkState = _unlinkedState;
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicDrawLinkedManualCount");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      if (isLinked)
      {
        DrawBasicLinkedManualCountAnnotation();
      }
      else
      {
        _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(150, 85, "addToRun");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoordsAddToRun);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "undo");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "undo");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(lastManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    #endregion Scenario: Cancel Add to Run and verify original annotaton properties

    #region Scenario: Draw an unlinked multi page manual count

    [Then(@"the estimator updates the layer")]
    public void ThenTheEstimatorUpdatesTheLayer()
    {
      PointCoords[] firstManualCountPoint = { new(150, 150) };
      PointCoords[] deselectPoint = { new(500, 500) };

      _expectedStyleData = _customStyleData;
      _expectedLinkState = _unlinkedState;
      _expectedAnnotationType = _typeManualCount;

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("LCN Auto Layer");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      Assert.Equal(_customStyleData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    }

    [When(@"the estimator deletes a continuation point")]
    public void WhenTheEstimatorDeletesAContinuationPoint()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 100, "delete");
      _assertHelper.CanvasToasterAssertHelper(_deleteContinuationPoint);
    }

    [When(@"the estimator draws a multi page manual count annotation")]
    public void WhenTheEstimatorDrawsAMultiPageManualCountAnnotation()
    {
      PointCoords[] drawing1PointCoords = { new(85, 85), new(200, 85) };
      PointCoords[] drawing2PointCoords = { new(85, 100), new(150, 150), new(300, 150) };
      PointCoords[] drawing1SelectCoords = { new(85, 85), };
      PointCoords[] drawing2SelectCoords = { new(150, 150), };

      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;
      _expectedLinkState = _unlinkedState;
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicDrawLinkedManualCount");

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      if (isLinked)
      {
        DrawLinkedMultiPageManualCountAnnotation(drawing1PointCoords, drawing2PointCoords);
      }
      else
      {
        _manualCountHelper.DrawUnlinkedMultiPageManualCountAnnotation(drawing1PointCoords, drawing2PointCoords);
      }
      _manualCountHelper.ValidateMultiPageManualCountAnnotation(0, drawing1SelectCoords, _expectedStyleData, _expectedAnnotationType, _expectedLinkState, _basicDraw5Points);
      _manualCountHelper.ValidateMultiPageManualCountAnnotation(1, drawing2SelectCoords, _expectedStyleData, _expectedAnnotationType, _expectedLinkState, _basicDraw5Points);
    }

    #endregion Scenario: Draw an unlinked multi page manual count

    #region Scenario: Draw a 5 point unlinked manual count annotation using polar mode

    [Then(@"the estimator deletes a point and verifies the updated total count")]
    public void ThenTheEstimatorDeletesAPointAndVerifiesTheUpdatedTotalCount()
    {
      PointCoords[] pointSelectCoords = { new(100, 100) };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 200, "delete");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(pointSelectCoords);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _manualCountUndoPointGroup);
      _manualCountHelper.SetPolarCountingModeAndDegree("45°", "SelectCheckbox");
    }

    [Then(@"the estimator moves a point and verifies its placement")]
    public void ThenTheEstimatorMovesAPointAndVerifiesItsPlacement()
    {
      RectangleCoords startEndMoveCoords = new(85, 85, 200, 200);
      PointCoords[] pointSelectCoords = { new(100, 100) };
      PointCoords[] deSelectCoords = { new(300, 300) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(pointSelectCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(startEndMoveCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(pointSelectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    [When(@"the estimator enables polar mode and draws a five point manual count annotation")]
    public void WhenTheEstimatorEnablesPolarModeAndDrawsAFivePointManualCountAnnotation()
    {
      PointCoords[] fivePointDrawCoordsPolar = { new(85, 85), new(100, 100), new(150, 100), new(200, 100), new(250, 100) };
      PointCoords[] lastManualCountPoint = { new(250, 100) };
      PointCoords[] deSelectCoords = { new(300, 300) };

      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;
      _expectedLinkState = _unlinkedState;

      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicDrawLinkedManualCount");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _manualCountHelper.SetPolarDegreeAndTurnOnPolarForCounting("90°", "DeselectCheckbox");
      if (isLinked)
      {
        DrawBasicLinkedManualCountAnnotation(fivePointDrawCoordsPolar);
      }
      else
      {
        _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoordsPolar);
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(lastManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    }

    #endregion Scenario: Draw a 5 point unlinked manual count annotation using polar mode

    #region Scenario: Update unlinked manual count annotation style properties

    [Then(@"the estimator updates the individual style properties")]
    public void ThenTheEstimatorUpdatesTheIndividualStyleProperties()
    {
      PointCoords[] lastManualCountPoint = { new(250, 85) };
      PointCoords[] deselectPoint = { new(300, 300) };

      _graphicalTakeoffAnnotationSidePanelHelper.UpdatePointStyleAnnotationProperties();
      _graphicalTakeoffAnnotationSidePanelHelper.SetAnnotationDescription("Annotation Description");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(lastManualCountPoint);
      _manualCountHelper.ManualCountUpdatedPropertiesValidation(_customPointStyle, _customPointText, _customAnnotationDescription);
    }

    [When(@"the etimator applies a new style preset to the manual count annotation")]
    public void WhenTheEtimatorAppliesANewStylePresetToTheManualCountAnnotation()
    {
      PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
      PointCoords[] lastManualCountPoint = { new(250, 85) };
      PointCoords[] deselectPoint = { new(300, 300) };

      _expectedStyleData = _defaultStyleData;
      _expectedLinkState = _unlinkedState;
      _expectedAnnotationType = _typeManualCount;
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicDrawLinkedManualCount");

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      if (isLinked)
      {
        DrawBasicLinkedManualCountAnnotation();
      }
      else
      {
        _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(lastManualCountPoint);
      _graphicalTakeoffAnnotationSidePanelHelper.SelectUpdatedStyleByNameFromAnnotationPropertiesSidePanel("Default");
      _canvasLayerHelper.SelectUpdatedLayerByNameFromAnnotationPropertiesSidePanel("Default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPoint);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(lastManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
    }

    #endregion Scenario: Update unlinked manual count annotation style properties

    #region Scenario: Copy and Paste Unlinked Manual Count Custom Styled Annotation on the Same Page / Different Page

    [Then(@"the estimator copy and pastes manual count annotation on a different page")]
    public void ThenTheEstimatorCopyAndPastesManualCountAnnotationOnADifferentPage()
    {
      PointCoords[] pastedAnnotation = { new(233, 112) };

      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;
      _expectedLinkState = _unlinkedState;

      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "paste");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(pastedAnnotation);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _pastedPoint);
    }

    [When(@"the etimator copy and pastes manual count annotation on the same page")]
    public void WhenTheEtimatorCopyAndPastesManualCountAnnotationOnTheSamePage()
    {
      PointCoords[] fivePointDrawCoords = { new(85, 85), new(100, 85), new(150, 85), new(200, 85), new(250, 85) };
      PointCoords[] firstManualCountPoint = { new(85, 85) };
      PointCoords[] pastedAnnotation = { new(200, 200) };

      _expectedStyleData = _defaultStyleData;
      _expectedAnnotationType = _typeManualCount;
      _expectedLinkState = _unlinkedState;
      var isLinked = _scenarioContext.ScenarioInfo.Tags.Contains("basicDrawLinkedManualCount");

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      if (isLinked)
      {
        DrawBasicLinkedManualCountAnnotation(fivePointDrawCoords);
      }
      else
      {
        _manualCountHelper.DrawUnlinkedManualCountAnnotation(fivePointDrawCoords);
      }
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _basicDraw5Points);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(200, 200, "paste");
      //_canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(pastedAnnotation);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _expectedAnnotationType, _pastedPoint);
    }

    #endregion Scenario: Copy and Paste Unlinked Manual Count Custom Styled Annotation on the Same Page / Different Page

    public void DrawBasicLinkedManualCountAnnotation(PointCoords[] xyPointCoords = null)
    {
      // Check if coordinates were passed in.
      if (xyPointCoords == null)
      {
        // If not, use the default coordinates.
        xyPointCoords = new[]
        {
            new PointCoords(85, 85),
            new PointCoords(100, 85),
            new PointCoords(150, 85),
            new PointCoords(200, 85),
            new PointCoords(250, 85)
        };
      }
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    public void DrawLinkedMultiPageManualCountAnnotation(PointCoords[] drawing1PointCoords, PointCoords[] drawing2PointCoords)
    {
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", drawing1PointCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(250, 85, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(drawing2PointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a five point linked manual count annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAFivePointLinkedManualCountAnnotationOnCustomLayerWithCustomStyle()
    {
      PointCoords[] firstManualCountPoint = { new(85, 85) };

      _expectedStyleData = _customStyleData;
      _expectedLinkState = _linkedState;
      _scenarioContext["group1LinkState"] = "linked";

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicLinkedManualCountAnnotation();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _typeManualCount, _basicDraw5Points);
    }

    [When(@"the estimator draws a five point linked manual count annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAFivePointLinkedManualCountAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] firstManualCountPoint = { new(85, 85) };
      _expectedStyleData = _defaultStyleData;
      _expectedLinkState = _linkedState;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawBasicLinkedManualCountAnnotation();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(firstManualCountPoint);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _manualCountHelper.ManualCountPropertiesValidation(_expectedStyleData, _typeManualCount, _basicDraw5Points);
    }
  }
}
