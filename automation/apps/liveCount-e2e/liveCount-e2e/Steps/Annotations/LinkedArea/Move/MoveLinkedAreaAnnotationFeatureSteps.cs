using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CommonAnnotationData;
using Newtonsoft.Json;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using System.IO;
using liveCount_e2e.Helper;

namespace liveCount_e2e.Steps.Annotations.LinkedArea.Move
{
  [Binding]
  internal class MoveLinkedAreaAnnotationFeatureSteps
  {
    #region Area Annotation Data

    private static AreaAnnotationData _expectedAreaData;
    private static AreaAnnotationData _imperialAreaData;
    private static AreaAnnotationData _metricAreaData;
    private static List<AreaAnnotationData> areaAnnotationData = JsonConvert.DeserializeObject<List<AreaAnnotationData>>(File.ReadAllText(@"TestData/AreaAnnotationData/AreaAnnotationData.json"));

    #endregion Area Annotation Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private bool _isMetric;

    #endregion Private Variables

    #region Constructor

    public MoveLinkedAreaAnnotationFeatureSteps
     (
      LC_AssertHelper assertHelper,
      ScenarioContext scenarioContext
     )
    {
      _assertHelper = assertHelper;
      _isMetric = scenarioContext.IsMetric();
      _imperialAreaData = areaAnnotationData[2];
      _metricAreaData = areaAnnotationData[3];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedLinkState = common[13];
      _expectedAnnotationType = common[1];
    }

    #endregion Constructor

    [Then(@"the estimator validates moved annotation for linked area annotation drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForLinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
    {
      _expectedAreaData = _imperialAreaData;
      _expectedStyleData = _customStyleData;

      if (_isMetric)
      {
        _expectedAreaData = _metricAreaData;
        _expectedStyleData = _customStyleData;
      }
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.AreaAssertHelper(_expectedAreaData);
    }

    [Then(@"the estimator validates moved annotation for linked area annotation drawn on default layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForLinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
    {
      _expectedAreaData = _imperialAreaData;
      _expectedStyleData = _defaultStyleData;

      if (_isMetric)
      {
        _expectedAreaData = _metricAreaData;
        _expectedStyleData = _defaultStyleData;
      }
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.AreaAssertHelper(_expectedAreaData);
    }
  }
}
