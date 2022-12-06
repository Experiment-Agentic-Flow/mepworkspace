using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.UnlinkedArea.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedArea.BasicDraw
{
  [Binding]
  internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    //Annotation Properties Data - Imperial
    Imperial annotationPropertiesImperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/UnlinkedArea/BasicDraw/Imperial.json"))[0];
    Imperial annotationPropertiesImperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/UnlinkedArea/BasicDraw/Imperial.json"))[1];

    //Annotation Properties Data - Metric
    Metric annotationPropertiesMetricDefaultLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/UnlinkedArea/BasicDraw/Metric.json"))[0];
    Metric annotationPropertiesMetricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/UnlinkedArea/BasicDraw/Metric.json"))[1];

    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    public BasicDrawUnlinkedAreaAnnotationFeatureSteps
     (
     CanvasLayerHelper canvasLayerHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     HeaderPage headerpage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper
     )
    {
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws an unlinked area annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAnUnlinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //xy coordonates
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,
        xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord,
        xy250CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedArea", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the unlinked area annotation drawn on default layer and style via the Annotation Properties Side Panel for Imperial \(feet, inches\)")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelForImperialFeetInches(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(annotationPropertiesImperialDefaultLayerStyle.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(annotationPropertiesMetricDefaultLayerStyle.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws an unlinked area annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAnUnlinkedAreaAnnotationOnCustomLayerWithCustomStyle()
      {
        int[] xyCoords = {
        //xy coordonates
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,
        xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord,
        xy250CanvasCoordinates.yCoord,
      };

        _leftHandNavigationPanelPage.ClickSettingsLink();
        _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
        _settingsStyleHelper.CreateNewStyleWithParameters();
        _headerPage.ClickGoBackLink();
        _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
        _leftHandNavigationPanelPage.ClickTakeoffLink();
        _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
        _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
        _canvasLayerHelper.SelectLayerByNameFromDropdown();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedArea", "Click", xyCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }

    [Then(@"the estimator validates the unlinked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for Imperial \(feet, inches\)")]
    public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelForImperialFeetInches(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(annotationPropertiesImperialCustomLayerStyle.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
          Assert.Equal(annotationPropertiesMetricCustomLayerStyle.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}


