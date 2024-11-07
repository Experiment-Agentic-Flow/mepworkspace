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

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.Undo
//{
//  [Binding]
//  internal class UndoUnlinkedLengthAnnotationFeatureSteps
//  {
//    #region Canvas Coordinates Data

//    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
//    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
//    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
//    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
//    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
//    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

//    #endregion Canvas Coordinates Data

//    #region Common Annotation Data

//    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
//    private CommonAnnotationData customStyleLayer = common[16];
//    private CommonAnnotationData defaultStyleLayer = common[15];
//    private CommonAnnotationData type = common[17];
//    private CommonAnnotationData unLinked = common[14];
//    private CommonAnnotationData user = common[0]; //6

//    #endregion Common Annotation Data

//    #region Length Data

//    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
//    private LengthData annotationPropertiesImperial1Undo = data[6];
//    private LengthData annotationPropertiesMetric1Undo = data[7];

//    #endregion Length Data

//    #region Private Variables

//    private LC_AssertHelper _assertHelper;
//    private CanvasAnnotationHelper _canvasAnnotationHelper;
//    private CanvasContextMenuHelper _canvasContextMenuHelper;
//    private CanvasKeyboardShortcutsHelper _canvasKeyboardShortcutsHelper;
//    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
//    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
//    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    #region Constructor

//    public UndoUnlinkedLengthAnnotationFeatureSteps
//      (
//      CanvasAnnotationHelper canvasAnnotationHelper,
//      CanvasContextMenuHelper canvasContextMenuHelper,
//      CanvasKeyboardShortcutsHelper canvasKeyboardShortcutsHelper,
//      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
//      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
//      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
//      WaitHelper waitHelper,
//      LC_AssertHelper assertHelper
//      )
//    {
//      _canvasAnnotationHelper = canvasAnnotationHelper;
//      _canvasContextMenuHelper = canvasContextMenuHelper;
//      _canvasKeyboardShortcutsHelper = canvasKeyboardShortcutsHelper;
//      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
//      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
//      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
//      _waitHelper = waitHelper;
//      _assertHelper = assertHelper;
//    }

//    #endregion Constructor

//    [Then(@"the estimator validates the unlinked length with undo performed by undo via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithUndoPerformedByUndoViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":

//          Assert.Equal(annotationPropertiesImperial1Undo.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesImperial1Undo.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperial1Undo.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(annotationPropertiesMetric1Undo.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(annotationPropertiesMetric1Undo.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(annotationPropertiesImperial1Undo.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style and remains in active draw")]
//    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleAndRemainsInActiveDraw()
//    {
//      int[] xyCoords = {
//        //start xy
//        xy85CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        //interior point 1 xy
//        xy100CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        //interior point 2 xy
//        xy200CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//        //end xy
//        xy250CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };

//      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
//      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
//    }

//    [When(@"the estimator performs undo of last placed point by context menu")]
//    public void WhenTheEstimatorPerformsUndoOfLastPlacedPointByContextMenu()
//    {
//      int[] xyCoords = {
//        xy85CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy300CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "undo");
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
//    }

//    [When(@"the estimator performs undo of last placed point by shortcut key")]
//    public void WhenTheEstimatorPerformsUndoOfLastPlacedPointByShortcutKey()
//    {
//      int[] xyCoords = {
//        xy85CanvasCoordinates.xCoord,
//        xy85CanvasCoordinates.yCoord,
//      };

//      _graphicalTakeoffAnnotationSidePanelPage.WaitForFlyoutText("Total Count: 5 of 5");
//      _canvasKeyboardShortcutsHelper.UndoDefaultKeyboardShortcut();
//      _graphicalTakeoffAnnotationSidePanelPage.WaitForFlyoutText("Total Count: 4 of 4");
//      _waitHelper.PowerNap("medium");
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//      _waitHelper.PowerNap("medium");
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
//    }
//  }
//}
