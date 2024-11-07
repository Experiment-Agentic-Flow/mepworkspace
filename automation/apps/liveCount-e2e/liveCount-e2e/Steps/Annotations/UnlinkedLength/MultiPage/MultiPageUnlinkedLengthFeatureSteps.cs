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

//namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.MultiPage
//{
//  [Binding]
//  internal class MultiPageUnlinkedLengthFeatureSteps
//  {
//    #region CoordinateData

//    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
//    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
//    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
//    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
//    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
//    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
//    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

//    #endregion CoordinateData

//    #region Common Annotation Data

//    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
//    private CommonAnnotationData customStyleLayer = common[16];
//    private CommonAnnotationData defaultStyleLayer = common[15];
//    private CommonAnnotationData type = common[17];
//    private CommonAnnotationData unLinked = common[14];
//    private CommonAnnotationData user = common[0];

//    #endregion Common Annotation Data

//    #region Length Data

//    private static List<LengthData> data = JsonConvert.DeserializeObject<List<LengthData>>(File.ReadAllText(@"TestData/LengthData/LengthData.json"));
//    private LengthData imperialLinkedMultiPage = data[24];
//    private LengthData metricLinkedMultiPage = data[25];

//    #endregion Length Data

//    #region Private Variables

//    private CanvasAnnotationHelper _canvasAnnotationHelper;
//    private CanvasContextMenuHelper _canvasContextMenuHelper;
//    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
//    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
//    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
//    private CanvasSetupHelper _canvasSetupHelper;
//    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
//    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
//    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
//    private WaitHelper _waitHelper;

//    #endregion Private Variables

//    #region Constructor

//    public MultiPageUnlinkedLengthFeatureSteps
//      (
//        CanvasAnnotationHelper canvasAnnotationHelper,
//        CanvasContextMenuHelper canvasContextMenuHelper,
//        CanvasDrawingDropdownPage canvasDrawingDropdownPage,
//        CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
//        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
//        CanvasSetupHelper canvasSetupHelper,
//        GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
//        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
//        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
//        WaitHelper waitHelper
//      )
//    {
//      _canvasAnnotationHelper = canvasAnnotationHelper;
//      _canvasContextMenuHelper = canvasContextMenuHelper;
//      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
//      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
//      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
//      _canvasSetupHelper = canvasSetupHelper;
//      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
//      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
//      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
//      _waitHelper = waitHelper;
//    }

//    #endregion Constructor

//    [Then(@"the estimator validates the unlinked multi page length created on Drawing 1 via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedMultiPageLengthCreatedOnDrawing1ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

//      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
//      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":

//          Assert.Equal(imperialLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(imperialLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(imperialLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(metricLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(metricLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(metricLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the unlinked multi page length created on Drawing 2 via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedMultiPageLengthCreatedOnDrawing2ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      int[] xyCoords = { xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord };

//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          Assert.Equal(imperialLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(imperialLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(imperialLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(metricLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(metricLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(metricLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the unlinked multi page length with custom Layer and Style created on Drawing 1 via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedMultiPageLengthWithCustomLayerAndStyleCreatedOnDrawing1ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

//      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
//      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":
//          Assert.Equal(imperialLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(imperialLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(imperialLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(metricLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(metricLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(metricLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [Then(@"the estimator validates the unlinked multi page length with custom Layer and Style created on Drawing 2 via Annotation Properties Side Panel for (.*)")]
//    public void ThenTheEstimatorValidatesTheUnlinkedMultiPageLengthWithCustomLayerAndStyleCreatedOnDrawing2ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
//    {
//      int[] xyCoords = { xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord };

//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

//      Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
//      Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
//      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
//      Assert.Equal(unLinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
//      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());

//      switch (unitOfMeasure)
//      {
//        case "Imperial (feet, inches)":

//          Assert.Equal(imperialLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(imperialLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(imperialLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        case "Metric (centimeters, meters)":
//          Assert.Equal(metricLinkedMultiPage.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
//          Assert.Equal(metricLinkedMultiPage.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
//          Assert.Equal(metricLinkedMultiPage.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
//          break;

//        default:
//          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
//          break;
//      }
//    }

//    [When(@"the estimator draws a multi page unlinked length annotation across two different drawings on custom layer with custom style")]
//    public void WhenTheEstimatorDrawsAMultiPageUnlinkedLengthAnnotationAcrossTwoDifferentDrawingsOnCustomLayerWithCustomStyle()
//    {
//      int[] xyCoordsDrawing1 = {
//        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
//        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
//      };

//      int[] xyCoordsDrawing2 = {
//        xy85CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord,
//        xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
//        xy300CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord
//      };

//      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
//      _waitHelper.PowerNap("medium");
//      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoordsDrawing1);
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "multiPage");
//      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
//      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsDrawing2);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//    }

//    [When(@"the estimator draws a multi page unlinked length annotation across two different drawings on default layer with default style")]
//    public void WhenTheEstimatorDrawsAMultiPageUnlinkedLengthAnnotationAcrossTwoDifferentDrawingsOnDefaultLayerWithDefaultStyle()
//    {
//      int[] xyCoordsDrawing1 = {
//        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
//        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
//      };

//      int[] xyCoordsDrawing2 = {
//        xy85CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord,
//        xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
//        xy300CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord
//      };

//      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
//      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoordsDrawing1);
//      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "multiPage");
//      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
//      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
//      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsDrawing2);
//      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
//    }
//  }
//}
