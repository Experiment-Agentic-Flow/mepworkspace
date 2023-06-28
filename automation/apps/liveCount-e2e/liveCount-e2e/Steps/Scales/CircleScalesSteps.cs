using liveCount_e2e.Helper;
using liveCount_e2e.TestData.Circle;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Scales
{
  [Binding]
  public class CircleScalesSteps
  {
    private AssertHelper _assertHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private static ScaleChangeCircleData _imperialScaleChange;
    private static ScaleChangeCircleData _imperialScaleCalibrated;
    private static ScaleChangeCircleData _metricScaleChange;
    private static ScaleChangeCircleData _metricScaleCalibrated;
    private static List<ScaleChangeCircleData> _circleScaleChangeDataAll;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

    public CircleScalesSteps(AssertHelper assertHelper, CanvasSetupHelper canvasSetupHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = assertHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _circleScaleChangeDataAll = JsonConvert.DeserializeObject<List<ScaleChangeCircleData>>(File.ReadAllText(@"TestData/Circle/ScaleChangeCircleData.json"));
      _imperialScaleChange = _circleScaleChangeDataAll[0];
      _imperialScaleCalibrated = _circleScaleChangeDataAll[1];
      _metricScaleChange = _circleScaleChangeDataAll[2];
      _metricScaleCalibrated = _circleScaleChangeDataAll[3];
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator updates circle scale")]
    public void WhenTheEstimatorUpdatesCircleScale()
    {
      //_canvasSetupHelper.LaunchCanvas();
      _canvasSetupHelper.LaunchCanvasDrawCircle();
      _canvasSetupHelper.UpdateDrawingScale();
    }

    [Then(@"the estimator validates the circle quantities updated")]
    public void ThenTheEstimatorValidatesTheCircleQuantitiesUpdated()
    {
      //var scaleChangeCircleData = _imperialScaleChange;

      //if (_scenarioRegionIndustry != "LcSeleniumImperial")
      //{
      //  scaleChangeCircleData = _metricScaleChange;
      //}
      //_assertHelper.CircleAssertHelper(scaleChangeCircleData);


      var scaleChangeCircleData = _imperialScaleChange;

      String[] tags = _scenarioContext.ScenarioInfo.Tags.ToArray(); //ScaleChangeCalibrate
      String calibrate = "ScaleChangeCalibrate";

      if (tags.Any(tag => tag == calibrate))
      {
        if (_scenarioRegionIndustry == "LcSeleniumImperial")
        {
          scaleChangeCircleData = _imperialScaleCalibrated;
        }
        else
        {
          scaleChangeCircleData = _metricScaleCalibrated;
        }
      }
      else
      {
        if (_scenarioRegionIndustry != "LcSeleniumImperial")
        {
          scaleChangeCircleData = _metricScaleChange;
        }
      }
      _assertHelper.CircleAssertHelper(scaleChangeCircleData);
    }

  }
}
