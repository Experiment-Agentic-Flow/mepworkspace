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

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Merge
{
  [Binding]
  internal class MergeUnlinkedLengthAnnotationFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _expectedUnlinkedState;

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Length Data

    private static LengthData _cancelMergeFirstUnlinkedlengthImperial;
    private static LengthData _cancelMergeSecondUnlinkedlengthImperial;
    private static LengthData _expectedCancelMergeFirstUnlinkedLengthImperial;
    private static LengthData _expectedCancelMergeSecondUnlinkedLengthImperial;
    private static LengthData _expectedMergeOneSegmentLengthDataImperial;
    private static LengthData _mergeOneSegmentLengthDataImperial;
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

    #endregion Length Data

    #region Toaster Data

    private CanvasToasterMessages invalidMergeOnSameAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[0];

    #endregion Toaster Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public MergeUnlinkedLengthAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      LC_AssertHelper assertHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasSetupHelper canvasSetupHelper,
      CanvasSnackbarPage canvasSnackbarPage,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasSnackbarPage = canvasSnackbarPage;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _waitHelper = waitHelper;
      _cancelMergeFirstUnlinkedlengthImperial = data[13];
      _cancelMergeSecondUnlinkedlengthImperial = data[14];
      _mergeOneSegmentLengthDataImperial = data[12];
      _expectedUnlinkedState = common[14];
    }

    #endregion Constructor

    [Then(@"the estimator launches then cancels annotation merge")]
    public void ThenTheEstimatorLaunchesThenCancelsAnnotationMerge()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "merge");
      _waitHelper.PowerNap("large");
      _canvasSnackbarPage.IsSnackbarCancelButtonVisible();
      _canvasSnackbarPage.ClickSnackbarCancelButton();
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator merges the length annotation into itself")]
    public void ThenTheEstimatorMergesTheLengthAnnotationIntoItself()
    {
      PointCoords[] xyPointCoords = { new(200, 200) };

      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator merges the two separate annotation groups")]
    [Then(@"the estimator merges the two separate unlinked length annotation groups")]
    public void ThenTheEstimatorMergesTheTwoSeparateUnlinkedLengthAnnotationGroups()
    {
      PointCoords[] xyPointCoords = { new(500, 500) };
      PointCoords[] xyPointCoords1 = { new(300, 85) };

      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords1);
    }

    [Then(@"the estimator validates the first unlinked length via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheFirstUnlinkedLengthViaTheAnnotationPropertiesSidePanel()
    {
      PointCoords[] xyPointCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      UnlinkedFirstLengthCancelMergePropertiesValidation();
    }

    [Then(@"the estimator validates the merged unlinked length Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheMergedUnlinkedLengthAnnotationPropertiesSidePanel()
    {
      _assertHelper.LengthAnnotationAssertHelper(_expectedMergeOneSegmentLengthDataImperial);
    }

    [Then(@"the estimator validates the second unlinked length via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheSecondUnlinkedLengthViaTheAnnotationPropertiesSidePanel()
    {
      PointCoords[] xyPointCoords = { new(200, 85) };

      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      UnlinkedSecondLengthCancelMergePropertiesValidation();
    }

    [Then(@"the estimator validates the toaster message")]
    public void ThenTheEstimatorValidatesTheToasterMessage()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(invalidMergeOnSameAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    public void UnlinkedFirstLengthCancelMergePropertiesValidation()
    {
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedUnlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedCancelMergeFirstUnlinkedLengthImperial);
    }

    public void UnlinkedSecondLengthCancelMergePropertiesValidation()
    {
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedUnlinkedState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedCancelMergeSecondUnlinkedLengthImperial);
    }

    [When(@"the estimator draws one segment unlinked length annotation and a two point unlinked manual count point group on default layer and style")]
    public void WhenTheEstimatorDrawsOneSegmentUnlinkedLengthAnnotationAndATwoPointUnlinkedManualCountPointGroupOnDefaultLayerAndStyle()
    {
      PointCoords[] xyPointCoordsCount = { new(85, 85), new(150, 85) };
      PointCoords[] xyPointCoordsLength = { new(200, 85), new(300, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoordsLength);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", xyPointCoordsCount);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator draws two separate unlinked length runs on default layer with default style")]
    public void WhenTheEstimatorDrawsTwoSeparateUnlinkedLengthRunsOnDefaultLayerWithDefaultStyle()
    {
      _expectedCancelMergeFirstUnlinkedLengthImperial = _cancelMergeFirstUnlinkedlengthImperial;
      _expectedCancelMergeSecondUnlinkedLengthImperial = _cancelMergeSecondUnlinkedlengthImperial;
      _expectedMergeOneSegmentLengthDataImperial = _mergeOneSegmentLengthDataImperial;

      PointCoords[] xyPointCoords = { new(85, 85), new(150, 85) };
      PointCoords[] xyPointCoords1 = { new(200, 85), new(300, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyPointCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
    }
  }
}
