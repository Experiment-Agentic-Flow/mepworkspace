using liveCount_e2e.Helper;
using liveCount_e2e.TestData.UnlinkedArea;
using MEP.automation.graphicalTakeoff.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.UnlinkedArea.Move
{
  [Binding]

  internal class MoveUnlinkedAreaAnnotationFeatureSteps
  {
    #region Private Variables

    private static List<UnlinkedAreaData> _unlinkedAreaDataAll;
    private static UnlinkedAreaData _imperialUnlinkedAreaData;
    private static UnlinkedAreaData _metricUnlinkedAreaData;
    private static UnlinkedAreaData _customUnlinkedAreaStyleData;
    private static UnlinkedAreaData _defaultUnlinkedAreaStyleData;
    private static UnlinkedAreaData _expectedUnlinkedAreaLengthData;
    private static UnlinkedAreaData _expectedUnlinkedAreaStyleData;
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

    #endregion Private Variables

    #region Constructor

    public MoveUnlinkedAreaAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      LC_AssertHelper assertHelper,
      ScenarioContext scenarioContext
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _unlinkedAreaDataAll = JsonConvert.DeserializeObject<List<UnlinkedAreaData>>(File.ReadAllText(@"TestData/UnlinkedArea/UnlinkedAreaData.json"));
      _imperialUnlinkedAreaData = _unlinkedAreaDataAll[0];
      _metricUnlinkedAreaData = _unlinkedAreaDataAll[1];
      _defaultUnlinkedAreaStyleData = _unlinkedAreaDataAll[2];
      _customUnlinkedAreaStyleData = _unlinkedAreaDataAll[3];
    }

    #endregion Constructor

    [When(@"the estimator moves a point from the area annotation to a new location")]
    public void WhenTheEstimatorMovesAPointFromTheAreaAnnotationToANewLocation()
    {
      int[] centerXyCoords = { 100, 100 };

      int[] pointXyCoords = { 85, 85, 50, 85 };

      int[] movedPointPoint = { 50, 85 };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(centerXyCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(pointXyCoords);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedPointPoint);
    }

    [Then(@"the estimator validates moved annotation for unlinked area annotation drawn on default layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForUnlinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
    {
      _expectedUnlinkedAreaLengthData = _imperialUnlinkedAreaData;
      _expectedUnlinkedAreaStyleData = _defaultUnlinkedAreaStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedUnlinkedAreaLengthData = _metricUnlinkedAreaData;
        _expectedUnlinkedAreaStyleData = _defaultUnlinkedAreaStyleData;
      }
      _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, movedAnnotationArea: _expectedUnlinkedAreaLengthData.movedAnnotationArea, movedAnnotationPerimeter: _expectedUnlinkedAreaLengthData.movedAnnotationPerimeter);
    }

    [Then(@"the estimator validates moved annotation for unlinked area annotation drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForUnlinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
    {
      _expectedUnlinkedAreaLengthData = _imperialUnlinkedAreaData;
      _expectedUnlinkedAreaStyleData = _customUnlinkedAreaStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedUnlinkedAreaLengthData = _metricUnlinkedAreaData;
        _expectedUnlinkedAreaStyleData = _customUnlinkedAreaStyleData;
      }
      _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, movedAnnotationArea: _expectedUnlinkedAreaLengthData.movedAnnotationArea, movedAnnotationPerimeter: _expectedUnlinkedAreaLengthData.movedAnnotationPerimeter);
    }
  }
}
