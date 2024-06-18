using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.LinkedArea.BasicDraw
{
  internal class BasicDrawLinkedAreaAnnotationFeatureSteps
  {
    [Binding]
    internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
    {
      #region Canvas Coordinates Data

      private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
      private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
      private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
      private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

      #endregion Canvas Coordinates Data

      #region Common Annotation Data

      private static CommonAnnotationData _customStyleData;
      private static CommonAnnotationData _defaultStyleData;
      private static CommonAnnotationData _expectedAnnotationType;
      private static CommonAnnotationData _expectedLinkState;
      private static CommonAnnotationData _expectedStyleData;
      private static CommonAnnotationData _expectedUnlinkState;
      private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

      #endregion Common Annotation Data

      #region Area Annotation Data

      private static AreaAnnotationData _expectedAreaData;
      private static AreaAnnotationData _imperialAreaData;
      private static AreaAnnotationData _metricAreaData;
      private static List<AreaAnnotationData> areaAnnotationData = JsonConvert.DeserializeObject<List<AreaAnnotationData>>(File.ReadAllText(@"TestData/AreaAnnotationData/AreaAnnotationData.json"));

      #endregion Area Annotation Data

      #region Private Variables

      private LC_AssertHelper _assertHelper;
      private CanvasContextMenuHelper _canvasContextMenuHelper;
      private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
      private CanvasSetupHelper _canvasSetupHelper;
      private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
      private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
      private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
      private bool _isMetric;
      private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

      #endregion Private Variables

      #region Constructor

      public BasicDrawUnlinkedAreaAnnotationFeatureSteps
       (
       ScenarioContext scenarioContext,
       LeftHandNavigationPanelPage leftHandNavigationPanelPage,
       LC_AssertHelper assertHelper,
       GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
       GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
       DebugToolsSidePanelHelper debugToolsSidePanelHelper,
       CanvasSetupHelper canvasSetupHelper,
       CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
       CanvasContextMenuHelper canvasContextMenuHelper
       )
      {
        _imperialAreaData = areaAnnotationData[0];
        _metricAreaData = areaAnnotationData[1];
        _defaultStyleData = common[15];
        _customStyleData = common[16];
        _expectedAnnotationType = common[1];
        _expectedLinkState = common[13];
        _expectedUnlinkState = common[14];
        _assertHelper = assertHelper;
        _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
        _canvasSetupHelper = canvasSetupHelper;
        _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
        _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
        _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
        _isMetric = scenarioContext.IsMetric();
        _canvasContextMenuHelper = canvasContextMenuHelper;
        _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      }

      #endregion Constructor

      [Then(@"the estimator validates the linked area annotation drawn")]
      public void ThenTheEstimatorValidatesTheLinkedAreaAnnotationDrawn()
      {
        _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
        _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
        _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
        _assertHelper.AreaAssertHelper(_expectedAreaData);
      }

      [Then(@"the estimator validates the unlinked area annotation pasted")]
      public void ThenTheEstimatorValidatesTheUnlinkedAreaAnnotationPasted()
      {
        _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
        _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
        _assertHelper.CanvasAnnotationLinkStateHelper(_expectedUnlinkState);
        _assertHelper.AreaAssertHelper(_expectedAreaData);
      }

      [When(@"the estimator draws a linked area annotation on custom layer with custom style")]
      public void WhenTheEstimatorDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
      {
        DrawCustomLinkedArea();
      }

      [When(@"the estimator draws a linked area annotation on default layer with default style")]
      public void WhenTheEstimatorDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
      {
        DrawDefaultLinkedArea();
      }

      [When(@"the estimator locks the linked area annotation via the context menu")]
      public void WhenTheEstimatorLocksTheLinkedAreaAnnotationViaTheContextMenu()
      {
        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
        DrawDefaultLinkedArea();
        _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
      }

      [When(@"the estimator upload a single page drawing and draws a linked area annotation on custom layer with custom style")]
      public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
      {
        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
        DrawCustomLinkedArea();
      }

      [When(@"the estimator upload a single page drawing and draws a linked area annotation on default layer with default style")]
      public void WhenTheEstimatorUploadASinglePageDrawingAndDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
      {
        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
        DrawDefaultLinkedArea();
      }

      [When(@"the estimator uploads a multi page drawing and draws a linked area annotation on custom layer with custom style")]
      public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
      {
        _canvasSetupHelper.CreateJobUploadMultipleDrawings();
        DrawCustomLinkedArea();
      }

      [When(@"the estimator uploads a multi page drawing and draws a linked area annotation on default layer with default style")]
      public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
      {
        _canvasSetupHelper.CreateJobUploadMultipleDrawings();
        DrawDefaultLinkedArea();
      }

      private void DrawCustomLinkedArea()
      {
        int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };
        _expectedAreaData = _imperialAreaData;
        _expectedStyleData = _customStyleData;

        if (_isMetric)
        {
          _expectedAreaData = _metricAreaData;
          _expectedStyleData = _customStyleData;
        }
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
        _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }

      private void DrawDefaultLinkedArea()
      {
        int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,  xy250CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord,
      };

        _expectedAreaData = _imperialAreaData;
        _expectedStyleData = _defaultStyleData;

        if (_isMetric)
        {
          _expectedAreaData = _metricAreaData;
          _expectedStyleData = _defaultStyleData;
        }
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }
    }
  }
}
