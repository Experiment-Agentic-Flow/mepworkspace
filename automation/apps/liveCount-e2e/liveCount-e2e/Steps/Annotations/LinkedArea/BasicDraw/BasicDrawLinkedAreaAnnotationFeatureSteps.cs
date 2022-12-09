using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.GeneralDrawData;
using liveCount_e2e.TestData.LinkedArea;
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

namespace liveCount_e2e.Steps.Annotations.LinkedArea.BasicDraw
{
  internal class BasicDrawLinkedAreaAnnotationFeatureSteps
  {
    [Binding]
    internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
    {
      //Coordinate Data
      CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
      CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
      CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

      private CanvasLayerHelper _canvasLayerHelper;
      private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
      private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
      private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
      private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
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
       DebugToolsSidePanelHelper debugToolsSidePanelHelper,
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
        _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
        _headerPage = headerpage;
        _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
        _settingsStyleHelper = settingsStyleHelper;
        _waitHelper = waitHelper;
      }

      [When(@"the estimator draws an linked area annotation on default layer with default style")]
      public void WhenTheEstimatorDrawsAnLinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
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
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }

      [Then(@"the estimator validates the linked area annotation drawn on default layer and style via the Annotation Properties Side Panel for Imperial \(feet, inches\)")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelForImperialFeetInches(string unitOfMeasure)
      {
        var expectedImperialLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesImperialLinkedArea();
        var expectedDefaultAreaData = GeneralDrawData.GetAnnotationPropertiesDefault();
        var expectedMetricLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesMetriclLinkedArea();

        switch (unitOfMeasure)
        {
          case "Imperial (feet, inches)":
            

            Assert.Equal(expectedDefaultAreaData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
            Assert.Equal(expectedDefaultAreaData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
            Assert.Equal(expectedImperialLinkedAreaData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
            Assert.Equal(expectedImperialLinkedAreaData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
            Assert.Equal(expectedDefaultAreaData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
            Assert.Equal(expectedImperialLinkedAreaData.Area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
            Assert.Equal(expectedImperialLinkedAreaData.Perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
            Assert.Equal(expectedDefaultAreaData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
            Assert.Equal(expectedDefaultAreaData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
            Assert.Equal(expectedDefaultAreaData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
            Assert.Equal(expectedDefaultAreaData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
            Assert.Equal(expectedDefaultAreaData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
            break;

          case "Metric (centimeters, meters)":

            Assert.Equal(expectedDefaultAreaData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
            Assert.Equal(expectedDefaultAreaData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
            Assert.Equal(expectedMetricLinkedAreaData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
            Assert.Equal(expectedMetricLinkedAreaData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
            Assert.Equal(expectedDefaultAreaData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
            Assert.Equal(expectedMetricLinkedAreaData.Area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
            Assert.Equal(expectedMetricLinkedAreaData.Perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
            Assert.Equal(expectedDefaultAreaData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
            Assert.Equal(expectedDefaultAreaData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
            Assert.Equal(expectedDefaultAreaData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
            Assert.Equal(expectedDefaultAreaData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
            Assert.Equal(expectedDefaultAreaData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
            break;

          default:
            Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
            break;
        }
      }

      [When(@"the estimator draws an linked area annotation on custom layer with custom style")]
      public void WhenTheEstimatorDrawsAnLinkedAreaAnnotationOnCustomLayerWithCustomStyle()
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
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }

      [Then(@"the estimator validates the linked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for Imperial \(feet, inches\)")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelForImperialFeetInches(string unitOfMeasure)
      {
        var expectedImperialLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesImperialLinkedArea();
        var expectedCustomAreaData = GeneralDrawData.GetAnnotationPropertiesCustom();
        var expectedMetricLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesMetriclLinkedArea();

        switch (unitOfMeasure)
        {
          case "Imperial (feet, inches)":
            Assert.Equal(expectedCustomAreaData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
            Assert.Equal(expectedCustomAreaData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
            Assert.Equal(expectedImperialLinkedAreaData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
            Assert.Equal(expectedImperialLinkedAreaData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
            Assert.Equal(expectedCustomAreaData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
            Assert.Equal(expectedImperialLinkedAreaData.Area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
            Assert.Equal(expectedImperialLinkedAreaData.Perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
            Assert.Equal(expectedCustomAreaData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
            Assert.Equal(expectedCustomAreaData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
            Assert.Equal(expectedCustomAreaData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
            Assert.Equal(expectedCustomAreaData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
            Assert.Equal(expectedCustomAreaData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
            break;

          case "Metric (centimeters, meters)":
            Assert.Equal(expectedCustomAreaData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
            Assert.Equal(expectedCustomAreaData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
            Assert.Equal(expectedMetricLinkedAreaData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
            Assert.Equal(expectedMetricLinkedAreaData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
            Assert.Equal(expectedCustomAreaData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
            Assert.Equal(expectedMetricLinkedAreaData.Area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
            Assert.Equal(expectedMetricLinkedAreaData.Perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
            Assert.Equal(expectedCustomAreaData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
            Assert.Equal(expectedCustomAreaData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
            Assert.Equal(expectedCustomAreaData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
            Assert.Equal(expectedCustomAreaData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
            Assert.Equal(expectedCustomAreaData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
            break;

          default:
            Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
            break;
        }
      }
    }
  }
}
