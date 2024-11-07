//using liveCount_e2e.Helper;
//using liveCount_e2e.Pages.Header;
//using MEP.automation.core.Helpers;
//using MEP.automation.core.Values;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using liveCount_e2e.TestData.CommonAnnotationData;
//using MEP.automation.settings.Helper;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using TechTalk.SpecFlow;
//using Xunit;
//using liveCount_e2e.TestData.LengthData;

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.VerticalTakeoff
//{
//  [Binding]
//  internal class ElevationUnlinkedLengthAnnotationFeatureSteps
//  {
//    #region Canvas Coordinates Data

//    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
//    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
//    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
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
//    private LengthData elevationImperial = data[47];
//    private LengthData elevationMetric = data[49];
//    private LengthData updatedElevationImperial = data[48];
//    private LengthData updatedElevationMetric = data[50];

//    #endregion Length Data

//    #region Private Variables

//    private CanvasAnnotationHelper _canvasAnnotationHelper;
//    private CanvasSetupHelper _canvasSetupHelper;
//    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
//    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
//    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
//    private HeaderPage _headerPage;
//    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
//    private UserSettingsHelper _userSettingsHelper;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    #region Constructor

//    public ElevationUnlinkedLengthAnnotationFeatureSteps
//      (
//      CanvasAnnotationHelper canvasAnnotationHelper,
//      CanvasSetupHelper canvasSetupHelper,
//      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
//      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
//      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
//      HeaderPage headerpage,
//      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
//      UserSettingsHelper userSettingsHelper,
//      WaitHelper waitHelper
//      )
//    {
//      _canvasAnnotationHelper = canvasAnnotationHelper;
//      _canvasSetupHelper = canvasSetupHelper;
//      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
//      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
//      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
//      _headerPage = headerpage;
//      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
//      _userSettingsHelper = userSettingsHelper;
//      _waitHelper = waitHelper;
//    }

//    #endregion Constructor

//    [Then(@"the estimator validates the unlinked length with elevation via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithElevationViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      int[] xyCoords = {
//        xy200CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":

//          Assert.Equal(elevationImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(elevationImperial.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(elevationImperial.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
//          Assert.Equal(elevationImperial.elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(elevationMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(elevationMetric.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(elevationMetric.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
//          Assert.Equal(elevationMetric.elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the unlinked length with updated elevation via the Annotation Properties Side Panel for '([^']*)'")]
//    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithUpdatedElevationViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          Assert.Equal(updatedElevationImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(elevationImperial.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(elevationImperial.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(updatedElevationMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(elevationMetric.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(elevationMetric.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by the context menu")]
//    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByTheContextMenu(string elevationValue)
//    {
//      int[] xyCoords = {
//        //start xy
//        xy85CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        //interior point 1 xy
//        xy150CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      int[] xyCoords1 = {
//        //interior point 2 xy with Adder
//        xy200CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        //end xy with Adder
//        xy300CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };

//      _leftHandNavigationPanelPage.ClickSettingsLink();
//      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
//      _userSettingsHelper.UserSettingsSelectVerticalLength("elevation");
//      _headerPage.ClickGoBackLink();
//      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
//      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
//      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithElevationContextMenu(elevationValue, xyCoords, xyCoords1);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//    }

//    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by the shortcut key")]
//    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByTheShortcutKey(string elevationValue)
//    {
//      int[] xyCoords = {
//        //start xy
//        xy85CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        //interior point 1 xy
//        xy150CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      int[] xyCoords1 = {
//        //interior point 2 xy with Adder
//        xy200CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        //end xy with Adder
//        xy300CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };

//      _leftHandNavigationPanelPage.ClickSettingsLink();
//      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
//      _userSettingsHelper.UserSettingsSelectVerticalLength("elevation");
//      _headerPage.ClickGoBackLink();
//      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
//      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
//      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithVerticalShortCutKey(elevationValue, xyCoords, xyCoords1);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//    }
//  }
//}
