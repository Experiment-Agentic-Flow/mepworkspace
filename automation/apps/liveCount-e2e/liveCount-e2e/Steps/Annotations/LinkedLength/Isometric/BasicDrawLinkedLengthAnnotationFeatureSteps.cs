using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.Isometric
{
  [Binding]
  public class BasicDrawLinkedLengthAnnotationFeatureSteps
  {
    #region Data

    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    //Annotation Properties Data - Imperial 
    AnnotationProperties annotationPropertiesImperialIsometricLength = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Isometric/Imperial.json"))[0];
    AnnotationProperties annotationPropertiesImperial3Segment = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/BasicDraw/Imperial.json"))[1];
    AnnotationProperties annotationPropertiesImperial3SegmentCustomLayerStyle = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/BasicDraw/Imperial.json"))[3];

    //Annotation Properties Data - Metric 
    AnnotationProperties annotationPropertiesMetricIsometricLength = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/Isometric/Metric.json"))[0];

    #endregion

    #region Private Variables
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffIsometricHelper _graphicalTakeoffIsometricHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion

    #region Constructor
    public BasicDrawLinkedLengthAnnotationFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffIsometricHelper graphicalTakeoffIsometricHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffIsometricHelper = graphicalTakeoffIsometricHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion

    [When(@"the estimator draws isometric three segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
      };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffIsometricHelper.SetIsometricLengthAnnotationQuantity(annotationPropertiesImperialIsometricLength.totalLength);
    }

    [When(@"the estimator draws isometric three segment linked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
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
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffIsometricHelper.SetIsometricLengthAnnotationQuantity("500");
    }

    [Then(@"the estimator validates the isometric linked three segment length via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheIsometricLinkedThreeSegmentLengthViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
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
      Assert.Equal(annotationPropertiesImperial3Segment.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(annotationPropertiesImperial3Segment.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(annotationPropertiesImperial3Segment.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
    }

    [Then(@"the estimator validates the isometric linked three segment length drawn on custom layer and style via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheIsometricLinkedThreeSegmentLengthDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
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
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(annotationPropertiesImperial3SegmentCustomLayerStyle.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
    }



  }
}
