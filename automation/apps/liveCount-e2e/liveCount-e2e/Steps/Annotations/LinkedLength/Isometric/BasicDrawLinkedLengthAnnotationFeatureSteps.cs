using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.LengthData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.Isometric
{
  [Binding]
  public class BasicDrawLinkedLengthAnnotationFeatureSteps
  {
    #region Drawing Data

    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

    #endregion Drawing Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedLinkState;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Length Data

    private static LengthData _expectedImperialData;
    private static LengthData _expectedIsometricData;
    private static LengthData _expectedMetricData;
    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));

    #endregion Length Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private JobsHelper _jobsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private LengthHelper _lengthHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawLinkedLengthAnnotationFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DebugToolsSidePanelHelper debugToolsSidePanelHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     JobsHelper jobsHelper,
     LC_AssertHelper assertHelper,
     LengthHelper lengthHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage
     )
    {
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _jobsHelper = jobsHelper;
      _lengthHelper = lengthHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _expectedLinkState = common[13];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[17];
      _expectedImperialData = data[10];
      _expectedMetricData = data[11];
    }

    #endregion Constructor

    [Then(@"the estimator validates the isometric linked three segment length via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheIsometricLinkedThreeSegmentLengthViaTheAnnotationPropertiesSidePanel()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedIsometricData);
    }

    [When(@"the estimator draws isometric three segment linked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      _expectedStyleData = _customStyleData;
      _expectedIsometricData = _expectedMetricData;

      _canvasSetupHelper.CreateIsometricJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();

      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicLinkedIsometricLength();
    }

    [When(@"the estimator draws isometric three segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _expectedStyleData = _defaultStyleData;
      _expectedIsometricData = _expectedImperialData;

      _canvasSetupHelper.CreateIsometricJobUploadDrawing("SinglePage");
      DrawBasicLinkedIsometricLength();
    }

    private void DrawBasicLinkedIsometricLength()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(100, 85),
        new(200, 85),
        new(250, 85),
      };

      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _lengthHelper.SetIsometricLengthAnnotationQuantity("500");
    }
  }
}
