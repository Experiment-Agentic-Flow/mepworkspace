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
      private CanvasSetupHelper _canvasSetupHelper;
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
       CanvasSetupHelper canvasSetupHelper,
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
        _canvasSetupHelper = canvasSetupHelper;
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

        _canvasSetupHelper.LaunchCanvasSetActualSize();
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }

      [Then(@"the estimator validates the linked area annotation drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelForImperialFeetInches(string unitOfMeasure)
      {
        var expectedDefaultLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesGeneralImperialMetricLinkedArea();
        var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

        LinkedAreaDrawData expectedLinkedAreaData;
        switch (unitOfMeasure)
        {
          case "Imperial (feet, inches)":
            expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesImperialLinkedArea();
            break;

          case "Metric (centimeters, meters)":
            expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesMetriclLinkedArea();
            break;

          default:
            Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
            return;
        }

        Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
        Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
        Assert.Equal(expectedDefaultLinkedAreaData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
        Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
        Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
        Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
        Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
        Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
        Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
        Assert.Equal(expectedDefaultLinkedAreaData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
        Assert.Equal(expectedLinkedAreaData.Area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
        Assert.Equal(expectedLinkedAreaData.Perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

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

      [Then(@"the estimator validates the linked area annotation drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelForImperialFeetInches(string unitOfMeasure)
      {
        var expectedDefaultLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesGeneralImperialMetricLinkedArea();
        var expectedCustomData = GeneralDrawData.GetAnnotationPropertiesDefault();

        LinkedAreaDrawData expectedLinkedAreaData;
        switch (unitOfMeasure)
        {
          case "Imperial (feet, inches)":
            expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesImperialLinkedArea();
            break;

          case "Metric (centimeters, meters)":
            expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesMetriclLinkedArea();
            break;

          default:
            Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
            return;
        }

        Assert.Equal(expectedCustomData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
        Assert.Equal(expectedCustomData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
        Assert.Equal(expectedDefaultLinkedAreaData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
        Assert.Equal(expectedCustomData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
        Assert.Equal(expectedCustomData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
        Assert.Equal(expectedCustomData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
        Assert.Equal(expectedCustomData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
        Assert.Equal(expectedCustomData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
        Assert.Equal(expectedCustomData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
        Assert.Equal(expectedDefaultLinkedAreaData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
        Assert.Equal(expectedLinkedAreaData.Area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
        Assert.Equal(expectedLinkedAreaData.Perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      }
    }
  }
}


