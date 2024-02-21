//using liveCount_e2e.Helper;
//using liveCount_e2e.Pages.LeftHandNavigationPanel;
//using liveCount_e2e.TestData.LinkedArea;
//using liveCount_e2e.TestData.AreaAnnotationData;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using TechTalk.SpecFlow;

//namespace liveCount_e2e.Steps.Annotations.LinkedArea.BasicDraw
//{
//  internal class BasicDrawLinkedAreaAnnotationFeatureSteps
//  {
//    [Binding]
//    internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
//    {
//      #region Data

//      private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
//      private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
//      private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
//      private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

//      #endregion Data

//      #region Private Variables

//      private static LinkedAreaData _customLinkedAreaStyleData;
//      private static UnlinkedAreaData _customUnlinkedAreaStyleData;
//      private static LinkedAreaData _defaultLinkedAreaStyleData;
//      private static UnlinkedAreaData _defaultUnlinkedAreaStyleData;
//      private static LinkedAreaData _expectedLinkedAreaLengthData;
//      private static LinkedAreaData _expectedLinkedAreaStyleData;
//      private static UnlinkedAreaData _expectedUnlinkedAreaLengthData;
//      private static UnlinkedAreaData _expectedUnlinkedAreaStyleData;
//      private static LinkedAreaData _imperialLinkedAreaData;
//      private static UnlinkedAreaData _imperialUnlinkedAreaData;
//      private static List<LinkedAreaData> _linkedAreaDataAll;
//      private static LinkedAreaData _metricLinkedAreaData;
//      private static UnlinkedAreaData _metricUnlinkedAreaData;
//      private static List<UnlinkedAreaData> _unlinkedAreaDataAll;
//      private LC_AssertHelper _assertHelper;
//      private CanvasContextMenuHelper _canvasContextMenuHelper;
//      private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
//      private CanvasSetupHelper _canvasSetupHelper;
//      private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
//      private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
//      private bool _isMetric;
//      private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

//      #endregion Private Variables

//      #region Constructor

//      public BasicDrawUnlinkedAreaAnnotationFeatureSteps
//       (
//       ScenarioContext scenarioContext,
//       LeftHandNavigationPanelPage leftHandNavigationPanelPage,
//       LC_AssertHelper assertHelper,
//       GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
//       DebugToolsSidePanelHelper debugToolsSidePanelHelper,
//       CanvasSetupHelper canvasSetupHelper,
//       CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
//       CanvasContextMenuHelper canvasContextMenuHelper
//       )
//      {
//        _assertHelper = assertHelper;
//        _canvasContextMenuHelper = canvasContextMenuHelper;
//        _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
//        _canvasSetupHelper = canvasSetupHelper;
//        _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
//        _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
//        _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
//        _isMetric = scenarioContext.IsMetric();
//        _linkedAreaDataAll = JsonConvert.DeserializeObject<List<LinkedAreaData>>(File.ReadAllText(@"TestData/LinkedArea/LinkedAreaData.json"));
//        _unlinkedAreaDataAll = JsonConvert.DeserializeObject<List<UnlinkedAreaData>>(File.ReadAllText(@"TestData/UnlinkedArea/UnlinkedAreaData.json"));
//        _imperialLinkedAreaData = _linkedAreaDataAll[0];
//        _metricLinkedAreaData = _linkedAreaDataAll[1];
//        _defaultLinkedAreaStyleData = _linkedAreaDataAll[2];
//        _customLinkedAreaStyleData = _linkedAreaDataAll[3];
//        _imperialUnlinkedAreaData = _unlinkedAreaDataAll[0];
//        _metricUnlinkedAreaData = _unlinkedAreaDataAll[1];
//        _defaultUnlinkedAreaStyleData = _unlinkedAreaDataAll[2];
//        _customUnlinkedAreaStyleData = _unlinkedAreaDataAll[3];
//      }

//      #endregion Constructor

//      [Then(@"the estimator validates the linked area annotation copy drawn on custom layer and style")]
//      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationCopyDrawnOnCustomLayerAndStyle()
//      {
//        _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, area: _expectedUnlinkedAreaLengthData.area, perimeter: _expectedUnlinkedAreaLengthData.perimeter);
//      }

//      [Then(@"the estimator validates the linked area annotation copy drawn on default layer and style")]
//      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationCopyDrawnOnDefaultLayerAndStyle()
//      {
//        _assertHelper.UnlinkedAreaAssertHelper(_expectedUnlinkedAreaStyleData, area: _expectedUnlinkedAreaLengthData.area, perimeter: _expectedUnlinkedAreaLengthData.perimeter);
//      }

//      [Then(@"the estimator validates the linked area annotation drawn on custom layer and style")]
//      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawnOnCustomLayerAndStyle()
//      {
//        _assertHelper.LinkedAreaAssertHelper(_expectedLinkedAreaStyleData, area: _expectedLinkedAreaLengthData.area, perimeter: _expectedLinkedAreaLengthData.perimeter);
//      }

//      [Then(@"the estimator validates the linked area annotation drawn on default layer and style")]
//      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawnOnDefaultLayerAndStyle()
//      {
//        _assertHelper.LinkedAreaAssertHelper(_expectedLinkedAreaStyleData, area: _expectedLinkedAreaLengthData.area, perimeter: _expectedLinkedAreaLengthData.perimeter);
//      }

//      [When(@"the estimator locks the linked area annotation via the context menu")]
//      public void WhenTheEstimatorLocksTheLinkedAreaAnnotationViaTheContextMenu()
//      {
//        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//        DrawDefaultLinkedArea();
//        _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
//      }

//      [When(@"the estimator upload a single page drawing and draws a linked area annotation on custom layer with custom style")]
//      public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
//      {
//        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//        DrawCustomLinkedArea();
//      }

//      [When(@"the estimator upload a single page drawing and draws a linked area annotation on default layer with default style")]
//      public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
//      {
//        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
//        DrawDefaultLinkedArea();
//      }

//      [When(@"the estimator uploads a multi page drawing and draws a linked area annotation on custom layer with custom style")]
//      public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
//      {
//        _canvasSetupHelper.CreateJobUploadMultipleDrawings();
//        DrawCustomLinkedArea();
//      }

//      [When(@"the estimator uploads a multi page drawing and draws a linked area annotation on default layer with default style")]
//      public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
//      {
//        _canvasSetupHelper.CreateJobUploadMultipleDrawings();
//        DrawDefaultLinkedArea();
//      }

//      private void DrawCustomLinkedArea()
//      {
//        int[] xyCoords = {
//        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
//        xy200CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
//        xy200CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
//        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
//      };

//        _expectedLinkedAreaLengthData = _imperialLinkedAreaData;
//        _expectedLinkedAreaStyleData = _customLinkedAreaStyleData;
//        _expectedUnlinkedAreaLengthData = _imperialUnlinkedAreaData;
//        _expectedUnlinkedAreaStyleData = _customUnlinkedAreaStyleData;

//        if (_isMetric)
//        {
//          _expectedLinkedAreaLengthData = _metricLinkedAreaData;
//          _expectedLinkedAreaStyleData = _customLinkedAreaStyleData;
//          _expectedUnlinkedAreaLengthData = _metricUnlinkedAreaData;
//          _expectedUnlinkedAreaStyleData = _customUnlinkedAreaStyleData;
//        }
//        _leftHandNavigationPanelPage.ClickDrawingsLink();
//        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
//        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
//        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//      }

//      private void DrawDefaultLinkedArea()
//      {
//        int[] xyCoords = {
//        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
//        xy200CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
//        xy200CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
//        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
//      };

//        _expectedLinkedAreaLengthData = _imperialLinkedAreaData;
//        _expectedLinkedAreaStyleData = _defaultLinkedAreaStyleData;
//        _expectedUnlinkedAreaLengthData = _imperialUnlinkedAreaData;
//        _expectedUnlinkedAreaStyleData = _defaultUnlinkedAreaStyleData;

//        if (_isMetric)
//        {
//          _expectedLinkedAreaLengthData = _metricLinkedAreaData;
//          _expectedLinkedAreaStyleData = _defaultLinkedAreaStyleData;
//          _expectedUnlinkedAreaLengthData = _metricUnlinkedAreaData;
//          _expectedUnlinkedAreaStyleData = _defaultUnlinkedAreaStyleData;
//        }
//        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
//        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//      }
//    }
//  }
//}
