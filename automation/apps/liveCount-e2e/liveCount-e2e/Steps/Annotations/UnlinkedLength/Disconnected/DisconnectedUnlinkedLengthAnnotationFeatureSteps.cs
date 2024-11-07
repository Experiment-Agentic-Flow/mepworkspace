//using liveCount_e2e.Helper;
//using liveCount_e2e.TestData.CommonAnnotationData;
//using liveCount_e2e.TestData.LengthData;
//using MEP.automation.core.Helpers;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using TechTalk.SpecFlow;
//using Xunit;

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Disconnected
//{
//  [Binding]
//  internal class DisconnectedUnlinkedLengthAnnotationFeatureSteps
//  {
//    #region Canvas Coordinates Data

//    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
//    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
//    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
//    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
//    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

//    #endregion Canvas Coordinates Data

//    #region Common Annotation Data

//    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
//    private CommonAnnotationData defaultStyleLayer = common[15];
//    private CommonAnnotationData type = common[17];
//    private CommonAnnotationData unLinked = common[14];
//    private CommonAnnotationData user = common[0];

//    #endregion Common Annotation Data

//    #region Length Data

//    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
//    private LengthData disconnectedCommon = data[51];
//    private LengthData disconnectedImperial = data[52];
//    private LengthData disconnectedMetric = data[53];

//    #endregion Length Data

//    #region Private Variables

//    private CanvasSetupHelper _canvasSetupHelper;
//    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
//    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
//    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    #region Constructor

//    public DisconnectedUnlinkedLengthAnnotationFeatureSteps
//    (
//      CanvasSetupHelper canvasSetupHelper,
//      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
//      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
//      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
//      WaitHelper waitHelper
//    )
//    {
//      _canvasSetupHelper = canvasSetupHelper;
//      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
//      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
//      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
//      _waitHelper = waitHelper;
//    }

//    #endregion Constructor

//    [Then(@"the estimator validates the disconnected unlinked length Annotation Properties Side Panel for '([^']*)'")]
//    public void ThenTheEstimatorValidatesTheDisconnectedUnlinkedLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          Assert.Equal(disconnectedImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(disconnectedCommon.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(disconnectedCommon.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(disconnectedMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(disconnectedCommon.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(disconnectedCommon.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [When(@"the estimator draws a disconnected two segment unlinked length annotation on default layer with default style")]
//    public void WhenTheEstimatorDrawsADisconnectedTwoSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
//    {
//      int[] xyCoords1 = {
//        //start xy
//        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
//        xy150CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
//      };

//      int[] xyCoords2 = {
//        xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
//        xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
//      };
//      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
//      _graphicalTakeoffAnnotationDrawHelper.DrawBasicDisconnectedUnlinkedLength(xyCoords1, xyCoords2);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//      // wait to be saved annotations on canvas
//      _waitHelper.PowerNap("large");
//    }
//  }
//}
