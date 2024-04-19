using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedManualCount.BasicDraw
{
  [Binding]
  internal class BasicDrawLinkedManualCountFeatureSteps
  {
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Manual Count Data

    private static ManualCountData _expectedTotalCount;
    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));

    #endregion Manual Count Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    #endregion Private Variables

    #region Constructor

    public BasicDrawLinkedManualCountFeatureSteps
    (
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      LC_AssertHelper assertHelper
    )
    {
      _assertHelper = assertHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _expectedLinkState = common[13];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[4];
      _expectedTotalCount = data[1];
    }

    #endregion Constructor

    [Then(@"the estimator validates the linked five point manual count group on custom layer and custom style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheLinkedFivePointManualCountGroupOnCustomLayerAndCustomStyleViaTheAnnotationPropertiesSidePanel()
    {
      LinkedManualCount5PointPropertiesValidation();
    }

    [Then(@"the estimator validates the linked five point manual count group on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheLinkedFivePointManualCountGroupOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      LinkedManualCount5PointPropertiesValidation();
    }

    [When(@"the estimator draws a five point linked manual count annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAFivePointLinkedManualCountAnnotationOnCustomLayerWithCustomStyle()
    {
      _expectedStyleData = _customStyleData;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      DrawBasicLinkedManualCountAnnotation();
    }

    [When(@"the estimator draws a five point linked manual count annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAFivePointLinkedManualCountAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _expectedStyleData = _defaultStyleData;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawBasicLinkedManualCountAnnotation();
    }

    [When(@"the estimator locks the linked manual count annotation via the context menu")]
    public void WhenTheEstimatorLocksTheLinkedManualCountAnnotationViaTheContextMenu()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    private void DrawBasicLinkedManualCountAnnotation()
    {
      int[] xyCoords =
      {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Count", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void LinkedManualCount5PointPropertiesValidation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _assertHelper.ManualCountTotalCountAssertHelper(_expectedTotalCount);
    }
  }
}
