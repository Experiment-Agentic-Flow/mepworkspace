using liveCount_e2e.TestData.Dimension.ScaleChange;
using liveCount_e2e.TestData.UnlinkedLength.ScaleChange;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;


namespace liveCount_e2e.Steps.Annotations.Dimension.ScaleChange
{
  [Binding]
  class ScaleChangeDimensionFeatureSteps
  {
    Imperial imperialDimensionScaleChange = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/Dimension/ScaleChange/Imperial.json"))[0];
    Metric metricDimensionScaleChange = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/Dimension/ScaleChange/Metric.json"))[0];

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;


    public ScaleChangeDimensionFeatureSteps
      (
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the dimension quantities via canvas scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheDimensionQuantitiesViaCanvasScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialDimensionScaleChange.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDimensionScaleChange.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the dimension updated quantities via drawings page scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheDimensionUpdatedQuantitiesViaDrawingsPageScaleChangeFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialDimensionScaleChange.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDimensionScaleChange.totalLengthOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the dimension calibrated scale quantities via Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheDimensionCalibratedScaleQuantitiesViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialDimensionScaleChange.totalLengthCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDimensionScaleChange.totalLengthCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }


  }
}
