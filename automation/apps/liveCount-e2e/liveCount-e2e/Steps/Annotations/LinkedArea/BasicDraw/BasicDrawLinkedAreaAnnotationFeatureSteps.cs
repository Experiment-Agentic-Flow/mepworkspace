using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AreaAnnotationData;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedArea.BasicDraw
{
  internal class BasicDrawLinkedAreaAnnotationFeatureSteps
  {
    [Binding]
    internal class BasicDrawUnlinkedAreaAnnotationFeatureSteps
    {
      #region Canvas Coordinates Data

      private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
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
      private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

      #endregion Area Annotation Data

      #region Default Drawing Data

      private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
      private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
      private DefaultDrawingScales imperialScales = scales[2];
      private DefaultDrawingScales metricScales = scales[3];

      #endregion Default Drawing Data

      #region Private Variables

      private LC_AssertHelper _assertHelper;
      private CanvasAnnotationHelper _canvasAnnotationHelper;
      private CanvasContextMenuHelper _canvasContextMenuHelper;
      private CanvasContextMenuPage _canvasContextMenuPage;
      private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
      private CanvasSetupHelper _canvasSetupHelper;
      private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
      private DrawingsHelper _drawingsHelper;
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
       CanvasAnnotationHelper canvasAnnotationHelper,
       DrawingsHelper drawingsHelper,
       GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
       GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
       DebugToolsSidePanelHelper debugToolsSidePanelHelper,
       CanvasContextMenuPage canvasContextMenuPage,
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
        _canvasContextMenuPage = canvasContextMenuPage;
        _canvasAnnotationHelper = canvasAnnotationHelper;
        _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
        _canvasSetupHelper = canvasSetupHelper;
        _drawingsHelper = drawingsHelper;
        _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
        _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
        _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
        _isMetric = scenarioContext.IsMetric();
        _canvasContextMenuHelper = canvasContextMenuHelper;
        _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      }

      #endregion Constructor

      [Given(@"the estimator uploads the drawing and set (.*) scale")]
      public void GivenIUploadTheDrawingAndSetScale(string unitOfMeasure)
      {
        _drawingsHelper.UploadAnyDrawing(drawings.singlePageDrawing, FileExtension.Png);
        _drawingsHelper.WaitForDrawingToBeUploaded(drawings.singlePageDrawing);

        switch (unitOfMeasure)
        {
          case "Imperial (feet, inches)":
            _drawingsHelper.ClickScaleDropdownSelectScale(0, imperialScales.oneEighthToOne);
            break;

          case "Metric (centimeters, meters)":
            _drawingsHelper.ClickScaleDropdownSelectScale(0, metricScales.oneTo500);
            break;

          default:
            break;
        }
      }

      [Then(@"the estimator validates the annotation is locked via the context menu")]
      public void ThenTheEstimatorValidatesTheAnnotationIsLockedViaTheContextMenu()
      {
        _canvasContextMenuHelper.LaunchContextMenu(85, 85);
        Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
      }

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

      [When(@"the estimator selects the annotation")]
      [Then(@"the estimator selects the annotation")]
      public void WhenISelectTheAnnotation()
      {
        PointCoords[] xyPointCoords = { new(85, 87) };
        _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      }

      [When(@"the estimator draws a linked area annotation on custom layer with custom style")]
      public void WhenTheEstimatorDrawsALinkedAreaAnnotationOnCustomLayerWithCustomStyle()
      {
        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
        DrawCustomLinkedArea();
      }

      [When(@"the estimator draws a linked area annotation on default layer with default style")]
      public void WhenTheEstimatorDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
      {
        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
        DrawDefaultLinkedArea();
      }

      [When(@"the estimator locks the linked area annotation via the context menu")]
      public void WhenTheEstimatorLocksTheLinkedAreaAnnotationViaTheContextMenu()
      {
        _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
        DrawDefaultLinkedArea();
        _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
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
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
        DrawCustomLinkedArea();
      }

      [When(@"the estimator uploads a multi page drawing and draws a linked area annotation on default layer with default style")]
      public void WhenTheEstimatorUploadsAMultiPageDrawingAndDrawsALinkedAreaAnnotationOnDefaultLayerWithDefaultStyle()
      {
        _canvasSetupHelper.CreateJobUploadMultipleDrawings();
        _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
        DrawDefaultLinkedArea();
      }

      private void DrawCustomLinkedArea()
      {
        PointCoords[] xyPointCoords = {
        new(85, 85),
        new(200, 85),
        new(200, 250),
        new(85, 250)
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
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyPointCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }

      private void DrawDefaultLinkedArea()
      {
        PointCoords[] xyPointCoords = {
        new(85, 85),
        new(200, 85),
        new(200, 250),
        new(85, 250)
      };

        _expectedAreaData = _imperialAreaData;
        _expectedStyleData = _defaultStyleData;

        if (_isMetric)
        {
          _expectedAreaData = _metricAreaData;
          _expectedStyleData = _defaultStyleData;
        }
        _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Area", xyPointCoords);
        _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      }
    }
  }
}
