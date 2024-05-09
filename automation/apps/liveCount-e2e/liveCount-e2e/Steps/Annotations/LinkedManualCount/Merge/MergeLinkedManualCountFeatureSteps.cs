using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedManualCount.Merge
{
  [Binding]
  internal class MergeLinkedManualCountFeatureSteps
  {
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData defaultStyleLayer = common[15];
    private CommonAnnotationData linked = common[13];
    private CommonAnnotationData user = common[0];

    #endregion Common Annotation Data

    #region Manual Count Data

    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));
    private ManualCountData basicDraw = data[1];

    #endregion Manual Count Data

    #region Canvas Toaster Data

    private static CanvasToasterMessages _expectedToasterMessage;
    private static CanvasToasterMessages _invalidMergeDifferingType;
    private static CanvasToasterMessages _invalidMergeLinkedtoLinked;
    private static CanvasToasterMessages _invalidMergeOnSameAnnotation;
    private static List<CanvasToasterMessages> toaster = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"));

    #endregion Canvas Toaster Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public MergeLinkedManualCountFeatureSteps
    (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterpage,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     HeaderPage headerPage,
     UserSettingsPage userSettingsPage
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterpage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _headerPage = headerPage;
      _userSettingsPage = userSettingsPage;
      _invalidMergeDifferingType = toaster[2];
      _invalidMergeOnSameAnnotation = toaster[0];
      _invalidMergeLinkedtoLinked = toaster[1];
    }

    #endregion Constructor

    //[Then(@"the estimator brings the polar mode checkbox to default state")]
    //public void ThenTheEstimatorBringsThePolarModeCheckboxToDefaultState()
    //{
    //  _leftHandNavigationPanelPage.ClickSettingsLink();
    //  _waitHelper.WaitUntilUrlContains("settings");
    //  _userSettingsPage.SelectDeselectPolarModeCountCheckbox("SelectCheckbox");
    //}

    //[Then(@"the estimator merges the linked manual count annotation into itself")]
    //public void ThenTheEstimatorMergesTheLinkedManualCountAnnotationIntoItself()
    //{
    //  int[] xyCoords = { xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

    //  _waitHelper.PowerNap("large");
    //  _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
    //  _waitHelper.PowerNap("large");
    //  _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    //  _waitHelper.PowerNap("large");
    //}

    [Then(@"the estimator merges the linked count annotation into another linked count")]
    public void ThenTheEstimatorMergesTheLinkedCountAnnotationIntoAnotherLinkedCount()
    {
      _expectedToasterMessage = _invalidMergeLinkedtoLinked;

      int[] xyCoords1 = { xy500CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoordsMerge = { xy500CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      MergeLinkedManualCountAnnotation(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xyCoordsMerge);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
    }

    [Then(@"the estimator merges the linked count into itself")]
    public void ThenTheEstimatorMergesTheLinkedCountIntoItself()
    {
      _expectedToasterMessage = _invalidMergeOnSameAnnotation;

      int[] xyCoordsMerge = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] deselectCoords = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };

      MergeLinkedManualCountAnnotation(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xyCoordsMerge);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(deselectCoords);
    }

    [Then(@"the estimator merges the linked manual count point group into the unlinked manual count point group")]
    public void ThenTheEstimatorMergesTheLinkedManualCountPointGroupIntoTheUnlinkedManualCountPointGroup()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
    }

    //[Then(@"the estimator merges the two separate annotation groups")]
    //public void ThenTheEstimatorMergesTheTwoSeparateAnnotationGroups()
    //{
    //  int[] xyCoords = { xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

    //  _waitHelper.PowerNap("large");
    //  _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
    //  _waitHelper.PowerNap("large");
    //  _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    //  _waitHelper.PowerNap("large");
    //}

    [Then(@"the estimator merges the unlinked manual count into the linked manual count")]
    public void ThenTheEstimatorMergesTheUnlinkedManualCountIntoTheLinkedManualCount()
    {
      int[] xyCoords1 = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };
      int[] xyCoords = { xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    //[Then(@"the estimator validates the first linked manual count via the Annotation Properties Side Panel")]
    //public void ThenTheEstimatorValidatesTheFirstLinkedManualCountViaTheAnnotationPropertiesSidePanel()
    //{
    //  int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

    //  _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    //  Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
    //  Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    //  Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
    //  Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
    //  _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
    //  Assert.Equal(cancelMergeGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    //}

    [Then(@"the estimator validates the merged linked manual count via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheMergedLinkedManualCountViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(linked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(basicDraw.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    //[Then(@"the estimator validates the second linked manual count via the Annotation Properties Side Panel")]
    //public void ThenTheEstimatorValidatesTheSecondLinkedManualCountViaTheAnnotationPropertiesSidePanel()
    //{
    //  int[] xyCoords = { xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

    //  _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    //  Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
    //  Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
    //  Assert.Equal(linked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
    //  Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
    //  _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
    //  Assert.Equal(cancelMergeGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    //}

    //[Then(@"the estimator validates the toaster message for invalid annotation type merge")]
    //public void ThenTheEstimatorValidatesTheToasterMessageForInvalidAnnotationTypeMerge()
    //{
    //  _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
    //  Assert.Equal(incompatibleAnnotationType.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    //}

    //[Then(@"the estimator validates the toaster message for invalid merge of two linked manual point groups")]
    //public void ThenTheEstimatorValidatesTheToasterMessageForInvalidMergeOfTwoLinkedManualPointGroups()
    //{
    //  _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
    //  Assert.Equal(invalidMergeLinkedtoLinked.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    //}

    //[Then(@"the estimator validates the toaster message for linked manual count merged into itself")]
    //public void ThenTheEstimatorValidatesTheToasterMessageForLinkedManualCountMergedIntoItself()
    //{
    //  _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
    //  Assert.Equal(invalidMergeOnSameAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    //}

    //[When(@"the estimator activates polar mode then draws a five point linked manual count annotation on default layer with default style")]
    //public void WhenTheEstimatorActivatesPolarModeThenDrawsAFivePointLinkedManualCountAnnotationOnDefaultLayerWithDefaultStyle()
    //{
    //  int[] xyCoords = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy100CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord,
    //    xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
    //    xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord,
    //    xy250CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord
    //  };

    //  _leftHandNavigationPanelPage.ClickSettingsLink();
    //  _waitHelper.WaitUntilUrlContains("settings");
    //  _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
    //  _waitHelper.PowerNap("large");
    //  _userSettingsPage.SelectDeselectPolarModeCountCheckbox("DeselectCheckbox");
    //  _waitHelper.PowerNap("large");
    //  _headerPage.ClickGoBackLink();
    //  _waitHelper.WaitUntilUrlContains("drawings");
    //  _leftHandNavigationPanelPage.ClickTakeoffLink();
    //  _waitHelper.WaitUntilUrlContains("graphical-takeoff");
    //  _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
    //  _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    //  _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //}

    //[When(@"the estimator draws a linked manual count point group and an unlinked manual count point group on default layer with default style")]
    //public void WhenTheEstimatorDrawsALinkedManualCountPointGroupAndAnUnlinkedManualCountPointGroupOnDefaultLayerWithDefaultStyle()
    //{
    //  int[] xyCoords = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //  };
    //  int[] xyCoords2 = {
    //    xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
    //  };

    //  _canvasSetupHelper.LaunchCanvasSetActualSize();
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedManualCount", "Click", xyCoords);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //  _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords2);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //}

    //[When(@"the estimator draws a two point linked manual count point group and a linked length run on default layer with default style")]
    //public void WhenTheEstimatorDrawsATwoPointLinkedManualCountPointGroupAndALinkedLengthRunOnDefaultLayerWithDefaultStyle()
    //{
    //  int[] xyCoords = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //  };
    //  int[] xyCoords1 = {
    //    xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //  };
    //  _canvasSetupHelper.LaunchCanvasSetActualSize();
    //  _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //  _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords1);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //}

    //[When(@"the estimator draws a two point linked manual count point group and an unlinked length run on default layer with default style")]
    //public void WhenTheEstimatorDrawsATwoPointLinkedManualCountPointGroupAndAnUnlinkedLengthRunOnDefaultLayerWithDefaultStyle()
    //{
    //  int[] xyCoords = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //  };
    //  int[] xyCoords1 = {
    //    xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //  };
    //  _canvasSetupHelper.LaunchCanvasSetActualSize();
    //  _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords1);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //}

    //[When(@"the estimator draws (.*) separate linked manual count point groups on default layer with default style")]
    //public void WhenTheEstimatorDrawsSeparateLinkedManualCountPointGroupsOnDefaultLayerWithDefaultStyle(int p0)
    //{
    //  int[] xyCoords = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //  };
    //  int[] xyCoords1 = {
    //    xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //  };
    //  _canvasSetupHelper.LaunchCanvasSetActualSize();
    //  _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //  _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords1);
    //  _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    //}

    [When(@"the estimator merges a linked manual count with a linked length annotation")]
    public void WhenTheEstimatorMergesALinkedManualCountWithALinkedLengthAnnotation()
    {
      _expectedToasterMessage = _invalidMergeDifferingType;

      int[] xyCoords1 = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoords2 = { xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoordsMerge = { xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] deselectCoords = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawTwoLinkedAnnotationGroups("Count", xyCoords1, "Length", xyCoords2);
      MergeLinkedManualCountAnnotation(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, xyCoordsMerge);
      _assertHelper.CanvasToasterAssertHelper(_expectedToasterMessage);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(deselectCoords);
    }

    [When(@"the estimator selects the linked manual count annotation drawn with polar mode")]
    public void WhenTheEstimatorSelectsTheLinkedManualCountAnnotationDrawnWithPolarMode()
    {
      int[] xyCoords = { 205, 260 };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    private void DrawTwoLinkedAnnotationGroups(string annotationType1, int[] xyCoords1, string annotationType2, int[] xyCoords2)
    {
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation(annotationType1, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation(annotationType2, xyCoords2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void MergeLinkedManualCountAnnotation(int xCoord, int yCoord, int[] xyCoords)
    {
      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xCoord, yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
    }
  }
}
