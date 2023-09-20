using liveCount_e2e.Helper;
using liveCount_e2e.TestData.Dimension;
using MEP.automation.graphicalTakeoff.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.Dimension.Move
{
  [Binding]

    #region Private Variables

  internal class MoveDimensionAnnotationsFeatureSteps
  {
    private static List<DimensionData> _dimensionDataAll;
    private static DimensionData _expectedDimensionLengthData;
    private static DimensionData _expectedDimensionStyleData;
    private static DimensionData _imperialDimensionData;
    private static DimensionData _metricDimensionData;
    private static DimensionData _defaultDimensionStyleData;
    private static DimensionData _customDimensionStyleData;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private bool _isMetric;

    #endregion Private Variables

    #region Constructor

    public MoveDimensionAnnotationsFeatureSteps
     (
      LC_AssertHelper assertHelper,
      CanvasAnnotationHelper canvasAnnotationHelper,
      ScenarioContext scenarioContext
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _isMetric = scenarioContext.IsMetric();
      _dimensionDataAll = JsonConvert.DeserializeObject<List<DimensionData>>(File.ReadAllText(@"TestData/Dimension/DimensionData.json"));
      _imperialDimensionData = _dimensionDataAll[0];
      _metricDimensionData = _dimensionDataAll[1];
      _defaultDimensionStyleData = _dimensionDataAll[2];
      _customDimensionStyleData = _dimensionDataAll[3];
    }

     #endregion Constructor

    [When(@"the estimator moves the dimension annotation to a new location by its (.*)")]
    public void WhenTheEstimatorMovesTheDimensionAnnotationToANewLocationByItsPoint(string point)
    {
      // click on empty space
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(new[] { 113, 143 });

      int[] movePoints;
      int[] pointOnLineAfterMove;
      switch (point)
      {
        case "start":
          movePoints = new[] { 90, 85, 150, 85 };
          pointOnLineAfterMove = new[] { 129, 115 };
          break;
        case "end":
          movePoints = new[] { 90, 200, 150, 200 };
          pointOnLineAfterMove = new[] { 99, 111 };
          break;
        default:
          throw new Exception($"point ({point}) is not valid; expected \"start\" or \"end\"");
      }

      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(movePoints);

      // click on line so that we see stroke width in the annotation panel
      // (the point on the line should not be exactly in the middle, because there it will select the dimension text label)
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(pointOnLineAfterMove);
    }

    [Then(@"the estimator validates the dimension drawn and moved on default layer and style")]
    public void ThenTheEstimatorValidatesTheDimensionDrawnAndMovedOnDefaultLayerAndStyle()
    {
      _expectedDimensionLengthData = _imperialDimensionData;
      _expectedDimensionStyleData = _defaultDimensionStyleData;

      if (_isMetric)
      {
        _expectedDimensionLengthData = _metricDimensionData;
        _expectedDimensionStyleData = _defaultDimensionStyleData;
      }

      _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, _expectedDimensionLengthData.moveTotalLength);
    }

    [Then(@"the estimator validates the dimension drawn and moved on custom layer and style")]
    public void ThenTheEstimatorValidatesTheDimensionDrawnAndMovedOnCustomLayerAndStyle()
    {
      _expectedDimensionLengthData = _imperialDimensionData;
      _expectedDimensionStyleData = _customDimensionStyleData;

      if (_isMetric)
      {
        _expectedDimensionLengthData = _metricDimensionData;
        _expectedDimensionStyleData = _customDimensionStyleData;
      }

      _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, _expectedDimensionLengthData.moveTotalLength);
    }
  }
}
