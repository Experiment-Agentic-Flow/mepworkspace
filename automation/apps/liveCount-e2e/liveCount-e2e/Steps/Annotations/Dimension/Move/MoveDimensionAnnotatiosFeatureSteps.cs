using liveCount_e2e.TestData.Dimension;
using liveCount_e2e.TestData.GeneralDrawData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Dimension.Move
{
  [Binding]
  internal class MoveDimensionAnnotatiosFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    public MoveDimensionAnnotatiosFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [When(@"the estimator moves the dimension annotation to a new location by its (.*)")]
    public void WhenTheEstimatorMovesTheDimensionAnnotationToANewLocationByItsPoint(string point)
    {
      
      int[] startXyCoords = { 85, 85, 150, 85 };

      int[] movedStartPoint = { 150, 85 };

      int[] endXyCoords = { 85, 200, 150, 200 };

      int[] movedEndPoint = { 150, 200 };

      switch (point)
      {
        case "start":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(startXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedStartPoint);
          break;

        case "end":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(endXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedEndPoint);
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the dimension drawn on default layer and style via the Annotation Properties Side Panel for (.*) and (.*)")]
    public void ThenTheEstimatorValidatesTheDimensionDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelForImperialFeetInchesAndStart(string unitOfMeasure, string point)
    {
      var expectedDefaultDimensionData = DimensionDrawData.GetAnnotationPropertiesGeneralImperialMetricDimension();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      DimensionDrawData expectedDimensionDrawData;
      switch (unitOfMeasure + "|" + point)
      {
        case "Imperial (feet, inches)|start":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesImperialDimension();
          break;

        case "Imperial (feet, inches)|end":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesImperialDimension();
          break;

        case "Metric (centimeters, meters)|start":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesMetriclDimension();
          break;

        case "Metric (centimeters, meters)|end":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesMetriclDimension();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultDimensionData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDimensionDrawData.MoveTotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator validates the dimension drawn on custom layer and style via Annotation Properties Side Panel for (.*) and (.*)")]
    public void ThenTheEstimatorValidatesTheDimensionDrawnOnCustomLayerAndStyleViaAnnotationPropertiesSidePanelForImperialFeetInchesAndStart(string unitOfMeasure, string point)
    {
      var expectedDefaultDimensionData = DimensionDrawData.GetAnnotationPropertiesGeneralImperialMetricDimension();
      var expectedCustomData = GeneralDrawData.GetAnnotationPropertiesCustom();

      DimensionDrawData expectedDimensionDrawData;
      switch (unitOfMeasure + "|" + point)
      {
        case "Imperial (feet, inches)|start":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesImperialDimension();
          break;

        case "Imperial (feet, inches)|end":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesImperialDimension();
          break;

        case "Metric (centimeters, meters)|start":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesMetriclDimension();
          break;

        case "Metric (centimeters, meters)|end":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesMetriclDimension();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedCustomData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedCustomData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultDimensionData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedCustomData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedCustomData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedCustomData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDimensionDrawData.MoveTotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }
  }
}
