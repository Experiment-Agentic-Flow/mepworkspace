using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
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
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private AnnotationProperties annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Merge/Imperial.json"))[1];
    private AnnotationProperties annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Merge/Imperial.json"))[2];
    private AnnotationProperties annotationPropertiesImperialUnlinkedLengthMerge = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Merge/Imperial.json"))[0];
    private AnnotationProperties annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Merge/Metric.json"))[1];
    private AnnotationProperties annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2 = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Merge/Metric.json"))[2];
    private AnnotationProperties annotationPropertiesMetricUnlinkedLengthMerge = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Merge/Metric.json"))[0];
    private CanvasToasterMessages invalidMergeOnSameAnnotation = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[0];
    private CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    private CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    private CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    private CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];
    private CanvasCoordinates xy500CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[13];
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    #endregion Data

    #region Constructor

    public MergeUnlinkedLengthAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasSetupHelper canvasSetupHelper,
      CanvasSnackbarPage canvasSnackbarPage,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasSnackbarPage = canvasSnackbarPage;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator launches then cancels annotation merge")]
    public void ThenTheEstimatorLaunchesThenCancelsAnnotationMerge()
    {
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasSnackbarPage.ClickSnackbarCancelButton();
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator merges the length annotation into itself")]
    public void ThenTheEstimatorMergesTheLengthAnnotationIntoItself()
    {
      int[] xyCoords = { xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
    }

    [Then(@"the estimator merges the two separate unlinked length annotation groups")]
    public void ThenTheEstimatorMergesTheTwoSeparateUnlinkedLengthAnnotationGroups()
    {
      int[] xyCoords1 = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };
      int[] xyCoords = { xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _waitHelper.PowerNap("large");
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "merge");
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the first unlinked length via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheFirstUnlinkedLengthViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.WaitForTotalLengthText(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalLength);
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.WaitForTotalLengthText(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalLength);
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup1.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the merged unlinked length Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheMergedUnlinkedLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          _graphicalTakeoffAnnotationSidePanelPage.WaitForTotalLengthText(annotationPropertiesImperialUnlinkedLengthMerge.totalLength);
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialUnlinkedLengthMerge.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          _graphicalTakeoffAnnotationSidePanelPage.WaitForTotalLengthText(annotationPropertiesMetricUnlinkedLengthMerge.totalLength);
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricUnlinkedLengthMerge.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the second unlinked length via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheSecondUnlinkedLengthViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedLengthMergeGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedLengthMergeGroup2.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the toaster message")]
    public void ThenTheEstimatorValidatesTheToasterMessage()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(invalidMergeOnSameAnnotation.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [When(@"the estimator draws two separate unlinked length runs on default layer with default style")]
    public void WhenTheEstimatorDrawsTwoSeparateUnlinkedLengthRunsOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        //end xy
        xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      int[] xyCoords2 = {
        //start xy
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        //end xy
        xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
