using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.DrawingData;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Isometric
{
  [Binding]
  public class BasicDrawIsometricUnlinkedLengthAnnotationFeatureSteps
  {
    #region Data

    private AnnotationProperties annotationPropertiesImperial3Segment = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/BasicDraw/Imperial.json"))[1];

    private AnnotationProperties annotationPropertiesImperial3SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/BasicDraw/Imperial.json"))[3];

    //Annotation Properties Data - Imperial
    private AnnotationProperties annotationPropertiesImperialIsometricLength = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Isometric/Imperial.json"))[0];

    //Annotation Properties Data - Metric
    private AnnotationProperties annotationPropertiesMetricIsometricLength = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Isometric/Metric.json"))[0];

    // Canvas Drawings Data
    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

    private CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];

    private CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    private CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    #endregion Data

    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffIsometricHelper _graphicalTakeoffIsometricHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawIsometricUnlinkedLengthAnnotationFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DrawingsHelper drawingsHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffIsometricHelper graphicalTakeoffIsometricHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffIsometricHelper = graphicalTakeoffIsometricHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Given(@"the estimator uploads the drawing and sets isometric scale")]
    public void GivenTheEstimatorUploadsTheDrawingAndSetsIsometricScale()
    {
      _drawingsHelper.UploadAnyDrawing(drawings.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(drawings.singlePageDrawing);
      _drawingsHelper.ClickScaleDropdownSelectScale(0, "Not To Scale / Isometric");
    }

    [Then(@"the estimator validates the isometric unlinked three segment length drawn on custom layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheIsometricUnlinkedThreeSegmentLengthDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialIsometricLength.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricIsometricLength.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
    }

    [Then(@"the estimator validates the isometric unlinked three segment length via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheIsometricUnlinkedThreeSegmentLengthViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialIsometricLength.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricIsometricLength.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
      Assert.Equal(annotationPropertiesImperial3Segment.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesImperial3Segment.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(annotationPropertiesImperial3Segment.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(annotationPropertiesImperial3Segment.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(annotationPropertiesImperial3Segment.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(annotationPropertiesImperial3Segment.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(annotationPropertiesImperial3Segment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
    }

    [When(@"the estimator draws isometric three segment unlinked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentUnlinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffIsometricHelper.SetIsometricLengthAnnotationQuantity("500");
    }

    [When(@"the estimator draws isometric three segment unlinked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffIsometricHelper.SetIsometricLengthAnnotationQuantity("500");
    }
  }
}
