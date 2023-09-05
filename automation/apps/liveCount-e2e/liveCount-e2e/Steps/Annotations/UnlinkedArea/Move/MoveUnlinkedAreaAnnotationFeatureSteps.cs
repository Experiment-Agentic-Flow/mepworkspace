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

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private LC_AssertHelper _assertHelper;
    private ScenarioContext _scenarioContext;
    private static List<UnlinkedAreaData> _unlinkedAreaDataAll;
    private static UnlinkedAreaData _customUnlinkedAreaStyleData;
    private static UnlinkedAreaData _defaultUnlinkedAreaStyleData;
    private static UnlinkedAreaData _expectedUnlinkedAreaData;
    private static UnlinkedAreaData _imperialUnlinkedAreaData;
    private static UnlinkedAreaData _metricUnlinkedAreaData;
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
      _customUnlinkedAreaStyleData = _unlinkedAreaDataAll[3];
      _defaultUnlinkedAreaStyleData = _unlinkedAreaDataAll[2];
      _imperialUnlinkedAreaData = _unlinkedAreaDataAll[0];
      _metricUnlinkedAreaData = _unlinkedAreaDataAll[1];
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _unlinkedAreaDataAll = JsonConvert.DeserializeObject<List<UnlinkedAreaData>>(File.ReadAllText(@"TestData/UnlinkedArea/UnlinkedAreaData.json"));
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
      _expectedUnlinkedAreaData = _imperialUnlinkedAreaData;
      _expectedUnlinkedAreaData = _defaultUnlinkedAreaStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedUnlinkedAreaData = _metricUnlinkedAreaData;
        _expectedUnlinkedAreaData = _defaultUnlinkedAreaStyleData;
      }
      _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaData, movedAnnotationArea: _expectedUnlinkedAreaData.movedAnnotationArea, movedAnnotationPerimeter: _expectedUnlinkedAreaData.movedAnnotationPerimeter);
    }

    [Then(@"the estimator validates moved annotation for unlinked area annotation drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForUnlinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
    {
      _expectedUnlinkedAreaData = _imperialUnlinkedAreaData;
      _expectedUnlinkedAreaData = _customUnlinkedAreaStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedUnlinkedAreaData = _metricUnlinkedAreaData;
        _expectedUnlinkedAreaData = _customUnlinkedAreaStyleData;
      }
      _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaData, movedAnnotationArea: _expectedUnlinkedAreaData.movedAnnotationArea, movedAnnotationPerimeter: _expectedUnlinkedAreaData.movedAnnotationPerimeter);
    }
  }
}
