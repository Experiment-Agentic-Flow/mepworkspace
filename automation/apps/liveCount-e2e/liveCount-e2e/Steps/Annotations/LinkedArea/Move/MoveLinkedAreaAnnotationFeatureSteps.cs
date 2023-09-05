using liveCount_e2e.TestData.LinkedArea;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.Collections;
using TechTalk.SpecFlow;
using System.IO;
using System.Linq;
using liveCount_e2e.Helper;

namespace liveCount_e2e.Steps.Annotations.LinkedArea.Move
{
  [Binding]
  internal class MoveLinkedAreaAnnotationFeatureSteps
  {
    #region Private Variables

    private static List<LinkedAreaData> _linkedAreaDataAll;
    private static LinkedAreaData _expectedLinkedAreaLengthData;
    private static LinkedAreaData _expectedLinkedAreaStyleData;
    private static LinkedAreaData _imperialLinkedAreaData;
    private static LinkedAreaData _metricLinkedAreaData;
    private static LinkedAreaData _defaultLinkedAreaStyleData;
    private static LinkedAreaData _customLinkedAreaStyleData;
    private LC_AssertHelper _assertHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

    #endregion Private Variables

    #region Constructor

    public MoveLinkedAreaAnnotationFeatureSteps
     (
      LC_AssertHelper assertHelper,
      ScenarioContext scenarioContext
     )
    {
      _assertHelper = assertHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _linkedAreaDataAll = JsonConvert.DeserializeObject<List<LinkedAreaData>>(File.ReadAllText(@"TestData/LinkedArea/LinkedAreaData.json"));
      _imperialLinkedAreaData = _linkedAreaDataAll[0];
      _metricLinkedAreaData = _linkedAreaDataAll[1];
      _defaultLinkedAreaStyleData = _linkedAreaDataAll[2];
      _customLinkedAreaStyleData = _linkedAreaDataAll[3];
    }

    #endregion Constructor

    [Then(@"the estimator validates moved annotation for linked area annotation drawn on default layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForLinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
    {

      _expectedLinkedAreaLengthData = _imperialLinkedAreaData;
      _expectedLinkedAreaStyleData = _defaultLinkedAreaStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedLinkedAreaLengthData = _metricLinkedAreaData;
        _expectedLinkedAreaStyleData = _defaultLinkedAreaStyleData;
      }
      _assertHelper.LinkedAreaAssertHelper(_expectedLinkedAreaStyleData, movedAnnotationArea: _expectedLinkedAreaLengthData.movedAnnotationArea, movedAnnotationPerimeter: _expectedLinkedAreaLengthData.movedAnnotationPerimeter);
    }

    [Then(@"the estimator validates moved annotation for linked area annotation drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForLinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
    {
      _expectedLinkedAreaLengthData = _imperialLinkedAreaData;
      _expectedLinkedAreaStyleData = _customLinkedAreaStyleData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        _expectedLinkedAreaLengthData = _metricLinkedAreaData;
        _expectedLinkedAreaStyleData = _customLinkedAreaStyleData;
      }
      _assertHelper.LinkedAreaAssertHelper(_expectedLinkedAreaStyleData, movedAnnotationArea: _expectedLinkedAreaLengthData.movedAnnotationArea, movedAnnotationPerimeter: _expectedLinkedAreaLengthData.movedAnnotationPerimeter);
    }
  }
}
