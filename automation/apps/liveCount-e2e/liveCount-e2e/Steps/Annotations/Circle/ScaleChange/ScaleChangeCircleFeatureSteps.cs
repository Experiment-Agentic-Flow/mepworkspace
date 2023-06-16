using liveCount_e2e.TestData.Circle.ScaleChange;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Circle.ScaleChange
{
  [Binding]
  class ScaleChangeCircleFeatureSteps
  {
    Imperial imperialCircleScaleChange = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/Circle/ScaleChange/Imperial.json"))[0];
    Metric metricCircleScaleChange = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/Circle/ScaleChange/Metric.json"))[0];

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;


    public ScaleChangeCircleFeatureSteps
      (
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the circle updated quantities via canvas scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheCircleUpdatedQuantitiesViaCanvasScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCircleScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialCircleScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCircleScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricCircleScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the circle updated quantities via drawings page scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheCircleUpdatedQuantitiesViaDrawingsPageScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCircleScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialCircleScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCircleScaleChange.areaOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricCircleScaleChange.perimeterOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the circle calibrated scale quantities via Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheCircleCalibratedScaleQuantitiesViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialCircleScaleChange.areaCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialCircleScaleChange.perimeterCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricCircleScaleChange.areaCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricCircleScaleChange.perimeterCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}
