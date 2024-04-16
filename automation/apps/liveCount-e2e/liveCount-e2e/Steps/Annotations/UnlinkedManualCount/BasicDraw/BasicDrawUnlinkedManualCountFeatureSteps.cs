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

namespace liveCount_e2e.Steps.Annotations.UnlinkedManualCount.BasicDraw
{
  [Binding]
  internal class BasicDrawUnlinkedManualCountFeatureSteps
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
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    #endregion Private Variables

    #region Constructor

    public BasicDrawUnlinkedManualCountFeatureSteps
    (
      LC_AssertHelper assertHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage

    )
    {
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _expectedLinkState = common[14];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[4];
      _expectedTotalCount = data[1];
    }

    #endregion Constructor

    [Then(@"the estimator validates the unlinked five point manual count group on custom layer and custom style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheUnlinkedFivePointManualCountGroupOnCustomLayerAndCustomStyleViaTheAnnotationPropertiesSidePanel()
    {
      UnlinkedManualCount5PointPropertiesValidation();
    }

    [Then(@"the estimator validates the unlinked five point manual count group on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheUnlinkedFivePointManualCountGroupOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      UnlinkedManualCount5PointPropertiesValidation();
    }

    [When(@"the estimator draws a five point unlinked manual count annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAFivePointUnlinkedManualCountAnnotationOnCustomLayerWithCustomStyle()
    {
      _expectedStyleData = _customStyleData;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicUnlinkedManualCountAnnotation();
    }

    [When(@"the estimator draws a five point unlinked manual count annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAFivePointUnlinkedManualCountAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _expectedStyleData = _defaultStyleData;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawBasicUnlinkedManualCountAnnotation();
    }

    private void DrawBasicUnlinkedManualCountAnnotation()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedManualCount", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    private void UnlinkedManualCount5PointPropertiesValidation()
    {
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _assertHelper.ManualCountTotalCountAssertHelper(_expectedTotalCount);
    }
  }
}
