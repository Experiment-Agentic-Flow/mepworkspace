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

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Isometric
{
  [Binding]
  public class BasicDrawIsometricUnlinkedLengthAnnotationFeatureSteps
  {
    #region Drawing Data

    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

    #endregion Drawing Data

    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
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
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffIsometricHelper _graphicalTakeoffIsometricHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private JobsHelper _jobsHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawIsometricUnlinkedLengthAnnotationFeatureSteps
     (
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffIsometricHelper graphicalTakeoffIsometricHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     JobsHelper jobsHelper,
     LC_AssertHelper assertHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffIsometricHelper = graphicalTakeoffIsometricHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _jobsHelper = jobsHelper;
      _expectedLinkState = common[14];
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[17];
      _expectedImperialData = data[10];
      _expectedMetricData = data[11];
    }

    #endregion Constructor

    [Then(@"the estimator validates the isometric unlinked three segment length via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheIsometricUnlinkedThreeSegmentLengthViaTheAnnotationPropertiesSidePanel()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
      _assertHelper.CanvasAnnotationLinkStateHelper(_expectedLinkState);
      _assertHelper.LengthAnnotationAssertHelper(_expectedIsometricData);
    }

    [When(@"the estimator draws isometric three segment unlinked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentUnlinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      _expectedStyleData = _customStyleData;
      _expectedIsometricData = _expectedMetricData;

      _jobsHelper.CreateIsometricJob();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawBasicUnlinkedIsometricLength();
    }

    [When(@"the estimator draws isometric three segment unlinked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsIsometricThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _expectedStyleData = _defaultStyleData;
      _expectedIsometricData = _expectedImperialData;

      _jobsHelper.CreateIsometricJob();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      DrawBasicUnlinkedIsometricLength();
    }

    private void DrawBasicUnlinkedIsometricLength()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy100CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy250CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
      };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffIsometricHelper.SetIsometricLengthAnnotationQuantity("500");
    }
  }
}
