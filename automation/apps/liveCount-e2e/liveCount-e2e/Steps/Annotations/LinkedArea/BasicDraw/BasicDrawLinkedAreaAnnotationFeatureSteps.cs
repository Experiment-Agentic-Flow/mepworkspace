using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.LinkedArea;
using liveCount_e2e.TestData.UnlinkedArea;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.LinkedArea.BasicDraw
{
  internal class BasicDrawLinkedAreaAnnotationFeatureSteps
  {
    [Binding]
    internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
    {
      #region Data

      private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
      private static CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
      private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
      private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];

      #endregion Data

      #region Private Variables

      private static List<LinkedAreaData> _linkedAreaDataAll;
      private static List<UnlinkedAreaData> _unlinkedAreaDataAll;
      private static LinkedAreaData _imperialLinkedAreaData;
      private static LinkedAreaData _metricLinkedAreaData;
      private static UnlinkedAreaData _imperialUnlinkedAreaData;
      private static UnlinkedAreaData _metricUnlinkedAreaData;
      private static LinkedAreaData _customLinkedAreaStyleData;
      private static LinkedAreaData _defaultLinkedAreaStyleData;
      private static UnlinkedAreaData _customUnlinkedAreaStyleData;
      private static UnlinkedAreaData _defaultUnlinkedAreaStyleData;
      private static LinkedAreaData _expectedLinkedAreaLengthData;
      private static LinkedAreaData _expectedLinkedAreaStyleData;
      private static UnlinkedAreaData _expectedUnlinkedAreaLengthData;
      private static UnlinkedAreaData _expectedUnlinkedAreaStyleData;
      private LC_AssertHelper _assertHelper;
      private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
      private CanvasSetupHelper _canvasSetupHelper;
      private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
      private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
      private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
      private ScenarioContext _scenarioContext;
      private string _scenarioRegionIndustry;

      #endregion Private Variables

      #region Constructor

      public BasicDrawUnlinkedAreaAnnotationFeatureSteps
       (
       ScenarioContext scenarioContext,
       LeftHandNavigationPanelPage leftHandNavigationPanelPage,
       LC_AssertHelper assertHelper,
       GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
       DebugToolsSidePanelHelper debugToolsSidePanelHelper,
       CanvasSetupHelper canvasSetupHelper,
       CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage
       )
      {
        _assertHelper = assertHelper;
        _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
        _canvasSetupHelper = canvasSetupHelper;
        _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
        _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
        _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
        _scenarioContext = scenarioContext;
        _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
        _linkedAreaDataAll = JsonConvert.DeserializeObject<List<LinkedAreaData>>(File.ReadAllText(@"TestData/LinkedArea/LinkedAreaData.json"));
        _unlinkedAreaDataAll = JsonConvert.DeserializeObject<List<UnlinkedAreaData>>(File.ReadAllText(@"TestData/UnlinkedArea/UnlinkedAreaData.json"));
        _imperialLinkedAreaData = _linkedAreaDataAll[0];
        _metricLinkedAreaData = _linkedAreaDataAll[1];
        _defaultLinkedAreaStyleData = _linkedAreaDataAll[2];
        _customLinkedAreaStyleData = _linkedAreaDataAll[3];
        _imperialUnlinkedAreaData = _unlinkedAreaDataAll[0];
        _metricUnlinkedAreaData = _unlinkedAreaDataAll[1];
        _defaultUnlinkedAreaStyleData = _unlinkedAreaDataAll[2];
        _customUnlinkedAreaStyleData = _unlinkedAreaDataAll[3];
      }

      #endregion Constructor

      [When(@"the estimator upload a single page drawing and draws a linked area annotation on default layer with default style")]
      public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
      {
        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
        DrawDefaultLinkedArea();
      }

      private void DrawDefaultLinkedArea()
      {
        int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };

        _expectedLinkedAreaLengthData = _imperialLinkedAreaData;
        _expectedLinkedAreaStyleData = _defaultLinkedAreaStyleData;
        _expectedUnlinkedAreaLengthData = _imperialUnlinkedAreaData;
        _expectedUnlinkedAreaStyleData = _defaultUnlinkedAreaStyleData;

        if (_scenarioRegionIndustry != "LcSeleniumImperial")
        {
          _expectedLinkedAreaLengthData = _metricLinkedAreaData;
          _expectedLinkedAreaStyleData = _defaultLinkedAreaStyleData;
          _expectedUnlinkedAreaLengthData = _metricUnlinkedAreaData;
          _expectedUnlinkedAreaStyleData = _defaultUnlinkedAreaStyleData;
        }
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }

      [When(@"the estimator uploads a multi page drawing and draws a linked area annotation on default layer with default style")]
      public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
      {
        _canvasSetupHelper.CreateJobUploadMultipleDrawings();
        DrawDefaultLinkedArea();
      }

      [Then(@"the estimator validates the linked area annotation drawn on default layer and style")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
      {
        _assertHelper.LinkedAreaAssertHelper(_expectedLinkedAreaStyleData, area: _expectedLinkedAreaLengthData.area, perimeter: _expectedLinkedAreaLengthData.perimeter);
      }

      [Then(@"the estimator validates the linked area annotation copy drawn on default layer and style")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationCopyDrawnOnDefaultLayerAndStyle()
      {
        _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, area: _expectedUnlinkedAreaLengthData.area, perimeter: _expectedUnlinkedAreaLengthData.perimeter);
      }

      [When(@"the estimator upload a single page drawing and draws a linked area annotation on custom layer with custom style")]
      public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
      {
        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
        DrawCustomLinkedArea();
      }

      private void DrawCustomLinkedArea()
      {
        int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };

        _expectedLinkedAreaLengthData = _imperialLinkedAreaData;
        _expectedLinkedAreaStyleData = _customLinkedAreaStyleData;
        _expectedUnlinkedAreaLengthData = _imperialUnlinkedAreaData;
        _expectedUnlinkedAreaStyleData = _customUnlinkedAreaStyleData;

        if (_scenarioRegionIndustry != "LcSeleniumImperial")
        {
          _expectedLinkedAreaLengthData = _metricLinkedAreaData;
          _expectedLinkedAreaStyleData = _customLinkedAreaStyleData;
          _expectedUnlinkedAreaLengthData = _metricUnlinkedAreaData;
          _expectedUnlinkedAreaStyleData = _customUnlinkedAreaStyleData;
        }
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }

      [When(@"the estimator uploads a multi page drawing and draws a linked area annotation on custom layer with custom style")]
      public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
      {
        _canvasSetupHelper.CreateJobUploadMultipleDrawings();
        DrawCustomLinkedArea();
      }

      [Then(@"the estimator validates the linked area annotation drawn on custom layer and style")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
      {
        _assertHelper.LinkedAreaAssertHelper(_expectedLinkedAreaStyleData, area: _expectedLinkedAreaLengthData.area, perimeter: _expectedLinkedAreaLengthData.perimeter);
      }

      [Then(@"the estimator validates the linked area annotation copy drawn on custom layer and style")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationCopyDrawnOnCustomLayerAndStyle()
      {
        _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, area: _expectedUnlinkedAreaLengthData.area, perimeter: _expectedUnlinkedAreaLengthData.perimeter);
      }
    }
  }
}


