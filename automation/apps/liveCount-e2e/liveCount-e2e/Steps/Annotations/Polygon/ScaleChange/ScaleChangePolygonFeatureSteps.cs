using liveCount_e2e.TestData.LinkedArea.ScaleChange;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Polygon.ScaleChange
{
  [Binding]
  class ScaleChangePolygonFeatureSteps
  {
    Imperial imperialPolygonScaleChange = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedArea/ScaleChange/Imperial.json"))[0];
    Metric metricPolygonScaleChange = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedArea/ScaleChange/Metric.json"))[0];

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;


    public ScaleChangePolygonFeatureSteps
      (
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }
    [Then(@"the estimator validates the polygon updated quantities via canvas scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonUpdatedQuantitiesViaCanvasScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialPolygonScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialPolygonScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricPolygonScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricPolygonScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
    [Then(@"the estimator validates the polygon updated quantities via drawings page scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonUpdatedQuantitiesViaDrawingsPageScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialPolygonScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialPolygonScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricPolygonScaleChange.areaOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricPolygonScaleChange.perimeterOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the polygon calibrated scale quantities via Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesThePolygonCalibratedScaleQuantitiesViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialPolygonScaleChange.areaCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialPolygonScaleChange.perimeterCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricPolygonScaleChange.areaCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricPolygonScaleChange.perimeterCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

  }
}
