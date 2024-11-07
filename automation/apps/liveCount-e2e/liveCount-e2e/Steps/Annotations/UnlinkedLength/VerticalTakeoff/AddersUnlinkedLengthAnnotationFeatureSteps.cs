//using liveCount_e2e.Helper;
//using liveCount_e2e.Pages.Header;
//using liveCount_e2e.TestData.CommonAnnotationData;
//using liveCount_e2e.TestData.LengthData;
//using MEP.automation.core.Helpers;
//using MEP.automation.core.Values;
//using MEP.automation.graphicalTakeoff.Helper;
//using MEP.automation.graphicalTakeoff.Pages;
//using MEP.automation.graphicalTakeoff.TestData;
//using MEP.automation.settings.Helper;
//using Newtonsoft.Json;
//using System.Collections.Generic;
//using System.IO;
//using TechTalk.SpecFlow;
//using Xunit;

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.VerticalTakeoff
//{
//  [Binding]
//  internal class AddersUnlinkedLengthAnnotationFeatureSteps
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
//    private LengthData addersImperial = data[43];
//    private LengthData addersMetric = data[45];
//    private LengthData updatedAdderImperial = data[44];
//    private LengthData updatedAdderMetric = data[46];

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

//    public AddersUnlinkedLengthAnnotationFeatureSteps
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

//    [Then(@"the estimator validates the unlinked length with adders via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithAddersViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      int[] xyCoords = {
//        xy85CanvasCoordinates.xCoord,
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

//          Assert.Equal(addersImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(addersImperial.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(addersImperial.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(addersMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(addersMetric.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(addersMetric.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }

//      int[] xyCoords1 = {
//        xy200CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
//          Assert.Equal(addersImperial.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
//          break;

//        case "Metric (centimeters, meters)":
//          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
//          Assert.Equal(addersMetric.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }

//      int[] xyCoords2 = {
//        xy300CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
//          Assert.Equal(addersImperial.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
//          break;

//        case "Metric (centimeters, meters)":
//          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
//          Assert.Equal(addersMetric.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the unlinked length with updated adder via the Annotation Properties Side Panel for '([^']*)'")]
//    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithUpdatedAdderViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
//          Assert.Equal(updatedAdderImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(addersImperial.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(addersImperial.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
//          Assert.Equal(updatedAdderMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(addersMetric.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(addersMetric.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by context menu")]
//    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByContextMenu(string adderValue)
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
//      _userSettingsHelper.UserSettingsSelectVerticalLength("adders");
//      _headerPage.ClickGoBackLink();
//      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
//      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
//      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithAddersContextMenu(adderValue, xyCoords, xyCoords1);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//    }

//    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by shortcut key")]
//    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByShortcutKey(string adderValue)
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
//      _userSettingsHelper.UserSettingsSelectVerticalLength("adders");
//      _headerPage.ClickGoBackLink();
//      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
//      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
//      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithVerticalShortCutKey(adderValue, xyCoords, xyCoords1);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//    }
//  }
//}
