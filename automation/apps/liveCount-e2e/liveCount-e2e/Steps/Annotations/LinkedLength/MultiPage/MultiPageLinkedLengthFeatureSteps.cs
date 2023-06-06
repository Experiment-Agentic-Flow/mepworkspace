using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using liveCount_e2e.TestData;
using Newtonsoft.Json;
using System.IO;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit;
using liveCount_e2e.TestData.GeneralDrawData;
using liveCount_e2e.TestData.LinkedLength.MultiPage;
using MEP.automation.drawingUpload.Pages;
using System.Threading;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.MultiPage
{
  [Binding]
  class MultiPageLinkedLengthFeatureSteps
  {
    //Drawing Data
    CanvasDrawings canvasDrawingPages = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];

    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    public MultiPageLinkedLengthFeatureSteps
      (
        CanvasAnnotationHelper canvasAnnotationHelper,
        CanvasContextMenuHelper canvasContextMenuHelper,
        CanvasDrawingDropdownPage canvasDrawingDropdownPage,
        CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
        CanvasLayerHelper canvasLayerHelper,
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        CanvasSetupHelper canvasSetupHelper,
        DebugToolsSidePanelHelper debugToolsSidePanelHelper,
        DrawingsHelper drawingsHelper,
        GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
        GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
        HeaderPage headerpage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        SettingsStyleHelper settingsStyleHelper,
        WaitHelper waitHelper
      )
      {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
  }

    [Given(@"the estimator uploads a multi page drawing and sets (.*) scale")]
    public void GivenTheEstimatorUploadsAMultiPageDrawingAndSetsScale(string unitOfMeasure)
    {
      _drawingsHelper.UploadAnyDrawings(new List<(string fileName, FileExtension)>
      {
        (canvasDrawingPages.multiPageDrawing1, FileExtension.Png),
        (canvasDrawingPages.multiPageDrawing2, FileExtension.Png),
        (canvasDrawingPages.multiPageDrawing3, FileExtension.Png),
        (canvasDrawingPages.multiPageDrawing4, FileExtension.Png),
      });
      _drawingsHelper.WaitForAllDrawingsToBeUploaded("MultiPageDrawings");

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _drawingsHelper.SetSingleScaleMultipleDrawings(14);
          break;
        case "Metric (centimeters, meters)":
          _drawingsHelper.SetSingleScaleMultipleDrawings(13);
          break;
        default:
          break;
      }
    }

    [When(@"the estimator draws a multi page linked length annotation across two different drawings on default layer with default style")]
    public void WhenTheEstimatorDrawsAMultiPageLinkedLengthAnnotationAcrossTwoDifferentDrawingsOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoordsDrawing1 = {

        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      int[] xyCoordsDrawing2 = {

        xy85CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord
      };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoordsDrawing1);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsDrawing2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a multi page linked length annotation across two different drawings on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAMultiPageLinkedLengthAnnotationAcrossTwoDifferentDrawingsOnCustomLayerWithCustomStyle()
    {
      int[] xyCoordsDrawing1 = {

        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      int[] xyCoordsDrawing2 = {

        xy85CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord,
        xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord, xy100CanvasCoordinates.yCoord
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoordsDrawing1);
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy250CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "multiPage");
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsDrawing2);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the multi page length created on Drawing 2 via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheMultiPageLengthCreatedOnDrawing2ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord };
    
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      MultiPageLinkedLengthData expectedMultiPageLinkedData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedBasicLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedBasicLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultMultiPageLinkedData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultMultiPageLinkedData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedMultiPageLinkedData.TotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }

    [Then(@"the estimator validates the multi page length created on Drawing 1 via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheMultiPageLengthCreatedOnDrawing1ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord};

      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      MultiPageLinkedLengthData expectedMultiPageLinkedData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedBasicLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedBasicLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultMultiPageLinkedData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultMultiPageLinkedData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedMultiPageLinkedData.TotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }

    [Then(@"the estimator validates the multi page length with custom Layer and Style created on Drawing 2 via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheMultiPageLengthWithCustomLayerAndStyleCreatedOnDrawing2ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy150CanvasCoordinates.xCoord, xy150CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedCustomData = GeneralDrawData.GetAnnotationPropertiesCustom();

      MultiPageLinkedLengthData expectedMultiPageLinkedData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedCustomData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedCustomData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedBasicLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedCustomData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedCustomData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedCustomData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedCustomData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedCustomData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedCustomData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedCustomData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedBasicLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultMultiPageLinkedData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultMultiPageLinkedData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedMultiPageLinkedData.TotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }

    [Then(@"the estimator validates the multi page length with custom Layer and Style created on Drawing 1 via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheMultiPageLengthWithCustomLayerAndStyleCreatedOnDrawing1ViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedCustomData = GeneralDrawData.GetAnnotationPropertiesCustom();

      MultiPageLinkedLengthData expectedMultiPageLinkedData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedMultiPageLinkedData = MultiPageLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedCustomData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedCustomData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedBasicLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedCustomData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedCustomData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedCustomData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedCustomData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedCustomData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedCustomData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedCustomData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedBasicLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultMultiPageLinkedData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultMultiPageLinkedData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedMultiPageLinkedData.TotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }
  }
}
