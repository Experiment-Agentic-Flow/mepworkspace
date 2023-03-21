using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.MultiPage
{
  [Binding]
  class MultiPageUnlinkedLengthFeatureSteps
  {

    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    //Annotation Properties Data - Imperial
    AnnotationProperties annotationPropertiesImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[2];
    Imperial imperialCommonTestValues = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[0];
    Imperial imperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[1];
    Imperial imperialCustomLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[2];
    Imperial imperialLinkedMultiPage = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/MultiPage/Imperial.json"))[0];

    //Annotation Properties Data - Metric
    AnnotationProperties annotationPropertiesMetric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/AnnotationProperties.json"))[3];
    Metric metricCommonTestValues = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[0];
    Metric metricDefaultLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[1];
    Metric metricCustomLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[2];
    Metric metricLinkedMultiPage = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/MultiPage/Metric.json"))[0];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    public MultiPageUnlinkedLengthFeatureSteps
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasDrawingDropdownPage canvasDrawingDropdownPage,
        CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
        CanvasLayerHelper canvasLayerHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        HeaderPage headerpage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        SettingsStyleHelper settingsStyleHelper,
        WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws a multi page unlinked length annotation across two different drawings on default layer with default style")]
    public void WhenTheEstimatorDrawsAMultiPageUnlinkedLengthAnnotationAcrossTwoDifferentDrawingsOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoordsDrawing1 = {

        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      int[] xyCoordsDrawing2 = {

        xy85CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord
      };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoordsDrawing1);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      Thread.Sleep(2000);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsDrawing2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the unlinked multi page length created on Drawing 2 via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedMultiPageLengthCreatedOnDrawing2ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(imperialLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(metricCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(metricLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked multi page length created on Drawing 1 via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedMultiPageLengthCreatedOnDrawing1ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(imperialLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(metricCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(metricLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws a multi page unlinked length annotation across two different drawings on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAMultiPageUnlinkedLengthAnnotationAcrossTwoDifferentDrawingsOnCustomLayerWithCustomStyle()
    {
      int[] xyCoordsDrawing1 = {

        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      int[] xyCoordsDrawing2 = {

        xy85CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord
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
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoordsDrawing1);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsDrawing2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the unlinked multi page length with custom Layer and Style created on Drawing 2 via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedMultiPageLengthWithCustomLayerAndStyleCreatedOnDrawing2ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(imperialLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(metricCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(metricLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked multi page length with custom Layer and Style created on Drawing 1 via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedMultiPageLengthWithCustomLayerAndStyleCreatedOnDrawing1ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperial.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperial.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(imperialLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCustomLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricCustomLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetric.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetric.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(metricCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(metricLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}
