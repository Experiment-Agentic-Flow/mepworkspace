using liveCount_e2e.TestData.Circle;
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
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private static List<ScaleChangeCircleData> _circleScaleChangeDataAll;
    private ScaleChangeCircleData _imperialScaleChange;
    private ScaleChangeCircleData _imperialCalibratedScale;
    private ScaleChangeCircleData _metricScaleChange;
    private ScaleChangeCircleData _metricOneTo1000;
    private ScaleChangeCircleData _metricCalibratedScale;

    public ScaleChangeCircleFeatureSteps
      (
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _circleScaleChangeDataAll = JsonConvert.DeserializeObject<List<ScaleChangeCircleData>>(File.ReadAllText(@"TestData/Circle/ScaleChangeCircleData.json"));
      _imperialScaleChange = _circleScaleChangeDataAll[0];
      _imperialCalibratedScale = _circleScaleChangeDataAll[1];
      _metricScaleChange = _circleScaleChangeDataAll[2];
      _metricCalibratedScale = _circleScaleChangeDataAll[3];
    }

    [Then(@"the estimator validates the circle updated quantities via scale change for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheCircleUpdatedQuantitiesViaScaleChangeFor(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        CircleChangeScaleAssertHelper(_imperialScaleChange);
      }
      else
      {
        CircleChangeScaleAssertHelper(_metricScaleChange);
      }
    }

    [Then(@"the estimator validates the circle calibrated scale quantities via Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheCircleCalibratedScaleQuantitiesViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        CircleChangeScaleAssertHelper(_imperialCalibratedScale);
      }
      else
      {
        CircleChangeScaleAssertHelper(_metricCalibratedScale);
      }
    }

    private void CircleChangeScaleAssertHelper(ScaleChangeCircleData scaleChangeData)
    {
        Assert.Equal(scaleChangeData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
        Assert.Equal(scaleChangeData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }
  }
}
