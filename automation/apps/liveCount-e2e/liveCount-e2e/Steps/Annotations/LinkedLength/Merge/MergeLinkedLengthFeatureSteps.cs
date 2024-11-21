using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.Merge
{
  [Binding]
  internal class MergeLinkedLengthFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _expectedLinkedState;
    private static CommonAnnotationData _expectedUnlinkedState;

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Length Data

    private static LengthData _cancelMergeLinkedlengthImperial;
    private static LengthData _cancelMergeUnlinkedlengthImperial;
    private static LengthData _expectedCancelMergeLinkedLengthImperial;
    private static LengthData _expectedCancelMergeUnlinkedLengthImperial;
    private static LengthData _expectedMergeOneSegmentLengthDataImperial;
    private static LengthData _mergeOneSegmentLengthDataImperial;
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

    #endregion Length Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private CanvasToasterMessages invalidMergeDifferingAnnotationType = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[2];
    private CanvasToasterMessages invalidMergeLinkedtoLinked = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[1];
    private CanvasToasterMessages invalidMergeOnSameAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[0];

    #endregion Data

    #region Constructor

    public MergeLinkedLengthFeatureSteps
    (
    CanvasAnnotationHelper canvasAnnotationHelper,
    LC_AssertHelper assertHelper,
    CanvasSetupHelper canvasSetupHelper,
    CanvasContextMenuHelper canvasContextMenuHelper,
    CanvasToasterPage canvasToasterpage,
    DebugToolsSidePanelHelper debugToolsSidePanelHelper,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
    WaitHelper WaitHelper
    )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterpage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _waitHelper = WaitHelper;
      _cancelMergeUnlinkedlengthImperial = data[13];
      _cancelMergeLinkedlengthImperial = data[14];
      _mergeOneSegmentLengthDataImperial = data[12];
      _expectedLinkedState = common[13];
      _expectedUnlinkedState = common[14];
    }

    #endregion Constructor

    public void LinkedLengthCancelMergePropertiesValidation()
    {
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedCancelMergeLinkedLengthImperial);
    }

    [Then(@"the estimator merges the linked length into the unlinked length")]
    [Then(@"the estimator merges the two separate linked lengths")]
    public void ThenTheEstimatorMergesTheLinkedLengthIntoTheUnlinkedLength()
    {
      PointCoords[] xyPointCoords = { new(85, 85) };

      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 85, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator merges the unlinked length into the linked length")]
    public void ThenTheEstimatorMergesTheUnlinkedLengthIntoTheLinkedLength()
    {
      PointCoords[] xyPointCoords = { new(300, 85) };
      PointCoords[] xyPointCoords1 = { new(500, 500) };

      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords1);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
    }

    [Then(@"the estimator validates the linked length via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheLinkedLengthViaTheAnnotationPropertiesSidePanel()
    {
      PointCoords[] xyPointCoords = { new(250, 85) };

      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      LinkedLengthCancelMergePropertiesValidation();
    }

    [Then(@"the estimator validates the merged linked length Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheMergedLinkedLengthAnnotationPropertiesSidePanel()
    {
      _assertHelper.LengthAnnotationAssertHelper(_expectedMergeOneSegmentLengthDataImperial);
    }

    [Then(@"the estimator validates the toaster message for invalid annotation type merge")]
    public void ThenTheEstimatorValidatesTheToasterMessageForInvalidAnnotationTypeMerge()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(invalidMergeDifferingAnnotationType.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator validates the toaster message for linked length merged into itself")]
    public void ThenTheEstimatorValidatesTheToasterMessageForLinkedLengthMergedIntoItself()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(invalidMergeOnSameAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator validates the toaster message for merged linked lengths")]
    public void ThenTheEstimatorValidatesTheToasterMessageForMergedLinkedLengths()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(invalidMergeLinkedtoLinked.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator validates the unlinked length via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthViaTheAnnotationPropertiesSidePanel()
    {
      PointCoords[] xyPointCoords = { new(85, 85) };

      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      UnlinkedLengthCancelMergePropertiesValidation();
    }

    public void UnlinkedLengthCancelMergePropertiesValidation()
    {
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedUnlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedCancelMergeUnlinkedLengthImperial);
    }

    [When(@"the estimator draws a linked run and an unlinked run on default layer with default style")]
    public void WhenTheEstimatorDrawsALinkedRunAndAnUnlinkedRunOnDefaultLayerWithDefaultStyle()
    {
      _expectedCancelMergeUnlinkedLengthImperial = _cancelMergeUnlinkedlengthImperial;
      _expectedCancelMergeLinkedLengthImperial = _cancelMergeLinkedlengthImperial;
      _expectedMergeOneSegmentLengthDataImperial = _mergeOneSegmentLengthDataImperial;

      PointCoords[] xyPointCoords = { new(85, 85), new(150, 85) };
      PointCoords[] xyPointCoords1 = { new(200, 85), new(300, 85) };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator draws one segment linked length annotation and a two point linked manual count point group on default layer with default style")]
    public void WhenTheEstimatorDrawsOneSegmentLinkedLengthAnnotationAndATwoPointLinkedManualCountPointGroupOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] xyPointCoordsCount = { new(85, 85), new(100, 85) };
      PointCoords[] xyPointCoordsLength = { new(200, 85), new(300, 85) };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoordsLength);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyPointCoordsCount);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws one segment linked length annotation and a two point unlinked manual count point group on default layer with default style")]
    public void WhenTheEstimatorDrawsOneSegmentLinkedLengthAnnotationAndATwoPointUnlinkedManualCountPointGroupOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] xyPointCoordsCount = { new(85, 85), new(150, 85) };
      PointCoords[] xyPointCoordsLength = { new(200, 85), new(300, 85) };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoordsLength);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", xyPointCoordsCount);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator draws two separate linked length runs on default layer with default style")]
    public void WhenTheEstimatorDrawsTwoSeparateLinkedLengthRunsOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] xyPointCoords = { new(85, 85), new(150, 85) };
      PointCoords[] xyPointCoords1 = { new(200, 85), new(300, 85) };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords1);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
