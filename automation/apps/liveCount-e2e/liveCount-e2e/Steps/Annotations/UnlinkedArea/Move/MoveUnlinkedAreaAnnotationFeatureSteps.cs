using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.UnlinkedArea.Move
{
  [Binding]
  internal class MoveUnlinkedAreaAnnotationFeatureSteps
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
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private bool _isMetric;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public MoveUnlinkedAreaAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      LC_AssertHelper assertHelper,
      ScenarioContext scenarioContext,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _isMetric = scenarioContext.IsMetric();
      _imperialAreaData = areaAnnotationData[2];
      _metricAreaData = areaAnnotationData[3];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedLinkState = common[14];
      _expectedAnnotationType = common[1];
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates moved annotation for unlinked area annotation drawn on custom layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForUnlinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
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

    [Then(@"the estimator validates moved annotation for unlinked area annotation drawn on default layer and style")]
    public void ThenTheEstimatorValidatesMovedAnnotationForUnlinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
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

    [When(@"the estimator moves a point from the area annotation to a new location")]
    public void WhenTheEstimatorMovesAPointFromTheAreaAnnotationToANewLocation()
    {
      int[] centerXyCoords = { 100, 100 };

      int[] pointXyCoords = { 85, 85, 50, 85 };

      int[] movedPointPoint = { 50, 85 };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(centerXyCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(pointXyCoords);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(movedPointPoint);
      _waitHelper.PowerNap("large");
    }
  }
}
