using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.LinkedArea;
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

      private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
      private CanvasSetupHelper _canvasSetupHelper;
      private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
      private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
      private LC_AssertHelper _assertHelper;
      private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
      private ScenarioContext _scenarioContext;
      private static LinkedAreaData _customLinkedAreaStyleData;
      private static LinkedAreaData _defaultLinkedAreaStyleData;
      private static LinkedAreaData _expectedLinkedAreaLengthData;
      private static LinkedAreaData _expectedLinkedAreaStyleData;
      private static LinkedAreaData _imperialLinkedAreaData;
      private static LinkedAreaData _metricLinkedAreaData;
      private static List<LinkedAreaData> _linkedAreaDataAll;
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
        _customLinkedAreaStyleData = _linkedAreaDataAll[3];
        _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
        _defaultLinkedAreaStyleData = _linkedAreaDataAll[2];
        _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
        _imperialLinkedAreaData = _linkedAreaDataAll[0];
        _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
        _linkedAreaDataAll = JsonConvert.DeserializeObject<List<LinkedAreaData>>(File.ReadAllText(@"TestData/LinkedArea/LinkedAreaData.json"));
        _metricLinkedAreaData = _linkedAreaDataAll[1];
        _scenarioContext = scenarioContext;
        _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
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

        if (_scenarioRegionIndustry != "LcSeleniumImperial")
        {
          _expectedLinkedAreaLengthData = _metricLinkedAreaData;
          _expectedLinkedAreaStyleData = _defaultLinkedAreaStyleData;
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

        if (_scenarioRegionIndustry != "LcSeleniumImperial")
        {
          _expectedLinkedAreaLengthData = _metricLinkedAreaData;
          _expectedLinkedAreaStyleData = _customLinkedAreaStyleData;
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
    }
  }
}


