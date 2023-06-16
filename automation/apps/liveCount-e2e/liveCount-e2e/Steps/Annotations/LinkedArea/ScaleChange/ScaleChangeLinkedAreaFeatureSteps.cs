using liveCount_e2e.TestData.LinkedArea.ScaleChange;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedArea.ScaleChange
{
  [Binding]
  class ScaleChangeLinkedAreaFeatureSteps
  {
    Imperial imperialAreaScaleChange = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedArea/ScaleChange/Imperial.json"))[0];
    Metric metricAreaScaleChange = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedArea/ScaleChange/Metric.json"))[0];

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;


    public ScaleChangeLinkedAreaFeatureSteps
      (
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the area updated quantities via canvas scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheAreaUpdatedQuantitiesViaCanvasScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialAreaScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialAreaScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricAreaScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricAreaScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the area updated quantities via drawings page scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheAreaUpdatedQuantitiesViaDrawingsPageScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialAreaScaleChange.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialAreaScaleChange.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricAreaScaleChange.areaOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricAreaScaleChange.perimeterOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the area calibrated scale quantities via Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheAreaCalibratedScaleQuantitiesViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialAreaScaleChange.areaCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(imperialAreaScaleChange.perimeterCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricAreaScaleChange.areaCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
          Assert.Equal(metricAreaScaleChange.perimeterCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());

          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}
