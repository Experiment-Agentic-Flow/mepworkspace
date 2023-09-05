using liveCount_e2e.Helper;
using liveCount_e2e.TestData.Dimension;
using MEP.automation.graphicalTakeoff.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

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
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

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
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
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
      int[] startXyCoords = { 87, 85, 150, 85 };

      int[] movedStartPoint = { 117, 142 };

      int[] endXyCoords = { 87, 200, 150, 200 };

      int[] movedEndPoint = { 117, 142 };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedStartPoint);
      
      switch (point)
      {
        case "start":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(startXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(startXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedStartPoint);
          break;

        case "end":
          _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(endXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(startXyCoords);
          _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedEndPoint);
          break;
        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the dimension drawn and moved on default layer and style")]
    public void ThenTheEstimatorValidatesTheDimensionDrawnAndMovedOnDefaultLayerAndStyle()
    {
      _expectedDimensionLengthData = _imperialDimensionData;
      _expectedDimensionStyleData = _defaultDimensionStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedDimensionLengthData = _metricDimensionData;
        _expectedDimensionStyleData = _defaultDimensionStyleData;
      }

      _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, moveTotalLength: _expectedDimensionLengthData.moveTotalLength);
    }

    [Then(@"the estimator validates the dimension drawn and moved on custom layer and style")]
    public void ThenTheEstimatorValidatesTheDimensionDrawnAndMovedOnCustomLayerAndStyle()
    {
      _expectedDimensionLengthData = _imperialDimensionData;
      _expectedDimensionStyleData = _customDimensionStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedDimensionLengthData = _metricDimensionData;
        _expectedDimensionStyleData = _customDimensionStyleData;
      }

      _assertHelper.DimensionAssertHelper(_expectedDimensionStyleData, moveTotalLength: _expectedDimensionLengthData.moveTotalLength);
    }
  }
}
