//using liveCount_e2e.TestData.LengthData;
//using MEP.automation.core.Helpers;
//using MEP.automation.core.Values;
//using MEP.automation.drawingUpload.Helper;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using TechTalk.SpecFlow;
//using Xunit;

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.ScaleChange
//{
//  [Binding]
//  internal class ScaleChangeUnlinkedLengthFeatureSteps
//  {
//    #region Canvas Coordinates Data

//    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
//    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
//    private CanvasCoordinates xy700CanvasCoordinates = coordinates[16];
//    private CanvasCoordinates xy900CanvasCoordinates = coordinates[17];

//    #endregion Canvas Coordinates Data

//    #region Drawing Scales Data

//    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
//    private DefaultDrawingScales imperialScales = scales[2];
//    private DefaultDrawingScales metricScales = scales[3];

//    #endregion Drawing Scales Data

//    #region Length Data

//    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
//    private LengthData imperialLengthScaleChange = data[26];
//    private LengthData metricLengthScaleChange = data[27];

//    #endregion Length Data

//    #region Private Variables

//    private CanvasScaleHelper _canvasScaleHelper;
//    private DrawingsHelper _drawingsHelper;
//    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
//    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
//    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    #region Constructor

//    public ScaleChangeUnlinkedLengthFeatureSteps
//      (
//        CanvasScaleHelper canvasScaleHelper,
//        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
//        DrawingsHelper drawingsHelper,
//        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
//        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
//        WaitHelper waitHelper
//      )
//    {
//      _canvasScaleHelper = canvasScaleHelper;
//      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
//      _drawingsHelper = drawingsHelper;
//      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
//      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
//      _waitHelper = waitHelper;
//    }

//    #endregion Constructor

//    [Then(@"the estimator validates the three segment length calibrated scale quantities via Annotation Properties Side Panel for '([^']*)'")]
//    public void ThenTheEstimatorValidatesTheThreeSegmentLengthCalibratedScaleQuantitiesViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          Assert.Equal(imperialLengthScaleChange.totalLengthCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(imperialLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(imperialLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(metricLengthScaleChange.totalLengthCalibrated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(metricLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(metricLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the three segment length updated quantities via canvas scale change for '([^']*)'")]
//    public void ThenTheEstimatorValidatesTheThreeSegmentLengthUpdatedQuantitiesViaCanvasScaleChangeFor(string unitOfMeasure)
//    {
//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          _graphicalTakeoffAnnotationSidePanelPage.WaitForTotalLengthText(imperialLengthScaleChange.totalLength);
//          Assert.Equal(imperialLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(imperialLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          _graphicalTakeoffAnnotationSidePanelPage.WaitForTotalLengthText(metricLengthScaleChange.totalLengthOneTo1000);
//          Assert.Equal(metricLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(metricLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the three segment length updated quantities via drawings page scale change for '([^']*)'")]
//    public void ThenTheEstimatorValidatesTheThreeSegmentLengthUpdatedQuantitiesViaDrawingsPageScaleChangeFor(string unitOfMeasure)
//    {
//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          Assert.Equal(imperialLengthScaleChange.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(imperialLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(imperialLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(metricLengthScaleChange.totalLengthOneTo1000, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(metricLengthScaleChange.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(metricLengthScaleChange.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [When(@"the estimator modifies the drawing scale via canvas scale calibration")]
//    public void WhenTheEstimatorModifiesTheDrawingScaleViaCanvasScaleCalibration()
//    {
//      PointCoords[] xyCoords = { new(700, 450), new(900, 450) };

//      _canvasScaleHelper.CalibrateDrawingScale(xyCoords, "100");
//    }

//    [When(@"the estimator modifies the drawing scale via the drawings page for '([^']*)'")]
//    public void WhenTheEstimatorModifiesTheDrawingScaleViaTheDrawingsPageFor(string unitOfMeasure)
//    {
//      _leftHandNavigationPanelPage.ClickDrawingsLink();
//      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          _drawingsHelper.ClickScaleDropdownUpdateScale(0, imperialScales.threeSixteenthToOne);
//          break;

//        case "Metric (centimeters, meters)":
//          _drawingsHelper.ClickScaleDropdownUpdateScale(0, metricScales.oneTo1000);
//          break;

//        default:
//          break;
//      }
//      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
//    }
//  }
//}
