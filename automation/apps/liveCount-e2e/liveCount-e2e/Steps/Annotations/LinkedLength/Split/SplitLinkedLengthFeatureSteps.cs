using liveCount_e2e.TestData.GeneralDrawData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.Split
{
  [Binding]
  internal class SplitLinkedLengthFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasToasterMessages splitToasterMessaging = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[5];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy500CanvasCoordinates = coordinates[13];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public SplitLinkedLengthFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasSnackbarPage canvasSnackbarPage,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasSnackbarPage = canvasSnackbarPage;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator splits the linked run on interior point")]
    public void ThenTheEstimatorSplitsTheLinkedRunOnInteriorPoint()
    {
      SplitAnnotationAtLocation(xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
    }

    [Then(@"the estimator splits the linked run on segment")]
    public void ThenTheEstimatorSplitsTheLinkedRunOnSegment()
    {
      SplitAnnotationAtLocation(xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
    }

    [Then(@"the estimator validates the linked length created by split on interior point via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedLengthCreatedBySplitOnInteriorPointViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultSplitData = SplitLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      SplitLinkedLengthData expectedSplitData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedSplitData = SplitLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedSplitData = SplitLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedBasicLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedBasicLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultSplitData.TotalSegmentsDrawSplitOnLinkedPoint, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(expectedDefaultSplitData.TotalCountDrawSplitOnLinkedPoint, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedSplitData.TotalLengthDrawSplitOnLinkedPointGroup2, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator validates the linked length created by split on segment via the Annotation Properties Side Panel (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedLengthCreatedBySplitOnSegmentViaTheAnnotationPropertiesSidePanel(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(splitToasterMessaging.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultSplitData = SplitLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      SplitLinkedLengthData expectedSplitData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedSplitData = SplitLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedSplitData = SplitLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedBasicLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedBasicLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultSplitData.TotalSegmentsDrawSplitOnLinkedSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(expectedDefaultSplitData.TotalCountDrawSplitOnLinkedSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedSplitData.TotalLengthDrawSplitOnLinkedSegmentGroup2, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator validates the unlinked length created by split on interior point via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthCreatedBySplitOnInteriorPointViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      // commented out pending Linked Length Data Refactor
      //var expectedBasicUnlinkedLengthData = BasicDrawUnlinkedLengthData.GetAnnotationGeneralImperialMetricUnlinkedLength();
      var expectedDefaultSplitData = SplitLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      SplitLinkedLengthData expectedSplitData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedSplitData = SplitLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedSplitData = SplitLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      // Assert.Equal(expectedBasicUnlinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      //Assert.Equal(expectedBasicUnlinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultSplitData.TotalSegmentsDrawSplitOnLinkedSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(expectedDefaultSplitData.TotalCountDrawSplitOnLinkedSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedSplitData.TotalLengthDrawSplitOnLinkedPointGroup1, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator validates the unlinked length created by split on segment via the Annotation Properties Side Panel (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthCreatedBySplitOnSegmentViaTheAnnotationPropertiesSidePanel(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(splitToasterMessaging.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      // commented out pending Linked Length Data Refactor
      //var expectedBasicUnlinkedLengthData = BasicDrawUnlinkedLengthData.GetAnnotationGeneralImperialMetricUnlinkedLength();
      var expectedDefaultSplitData = SplitLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      SplitLinkedLengthData expectedSplitData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedSplitData = SplitLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedSplitData = SplitLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      //Assert.Equal(expectedBasicUnlinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      //Assert.Equal(expectedBasicUnlinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultSplitData.TotalSegmentsDrawSplitOnLinkedSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(expectedDefaultSplitData.TotalCountDrawSplitOnLinkedSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedSplitData.TotalLengthDrawSplitOnLinkedSegmentGroup1, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator launches split mode and cancels split mode")]
    public void WhenTheEstimatorLaunchesSplitModeAndCancelsSplitMode()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "split");
      _canvasSnackbarPage.IsSnackbarCancelButtonVisible();
      _canvasSnackbarPage.ClickSnackbarCancelButton();
    }

    private void SplitAnnotationAtLocation(int xCoord, int yCoord)
    {
      int[] xyCoords1 = { xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoords2 = { xy500CanvasCoordinates.xCoord, xy500CanvasCoordinates.yCoord };

      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xCoord, yCoord, "split");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
    }
  }
}
