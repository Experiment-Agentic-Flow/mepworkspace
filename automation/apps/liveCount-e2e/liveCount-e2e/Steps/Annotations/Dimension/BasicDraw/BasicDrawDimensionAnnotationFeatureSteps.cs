using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using System.Threading;
using liveCount_e2e.Helper;
using liveCount_e2e.TestData.GeneralDrawData;
using liveCount_e2e.TestData.Dimension;
using liveCount_e2e.TestData.Canvas;
using System.Collections;
using System.Linq;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Dimension.BasicDraw
{
  [Binding]
  class BasicDrawDimensionAnnotationFeatureSteps
  {

    #region Data
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<DrawingScale> scales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"));
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private DrawingScale _imperialScales = scales[0];
    private DrawingScale _metricScales = scales[1];
    #endregion Data

    #region Private Variables
    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private static DimensionLength _imperialDimensionLength;
    private static DimensionLength _metricDimensionLength;
    private static DimensionCommon _imperialDimensionCommon;
    private static DimensionCommon _metricDimensionCommon;
    private static CustomCommonData _imperialCustomCommonData;
    private static CustomCommonData _metricCustomCommonData;
    private static DefaultCommonData _imperialDefaultCommonData;
    private static DefaultCommonData _metricDefaultCommonData;
    private static List<DimensionLength> _dimensionLength;
    private static List<DimensionCommon> _dimensionCommon;
    private static List<DefaultCommonData> _defaultCommonData;
    private static List<CustomCommonData> _customCommonData;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private WaitHelper _waitHelper;
    private static DimensionLength _expectedDimensionLength;
    private static DimensionCommon _expectedDimensionCommon;
    private static CustomCommonData _expectedCustomCommonData;
    private static DefaultCommonData _expectedDefaultCommonData;
    private UserSettingsPage _userSettingsPage;
    #endregion Private Variables

    #region Constructor
    public BasicDrawDimensionAnnotationFeatureSteps
     (
     LC_AssertHelper assertHelper,
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     HeaderPage headerpage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     UserSettingsPage userSettingsPage,
     ScenarioContext scenarioContext,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _dimensionLength = JsonConvert.DeserializeObject<List<DimensionLength>>(File.ReadAllText(@"TestData/Dimension/DimensionLength.json"));
      _dimensionCommon = JsonConvert.DeserializeObject<List<DimensionCommon>>(File.ReadAllText(@"TestData/Dimension/DimensionCommon.json"));
      _defaultCommonData = JsonConvert.DeserializeObject<List<DefaultCommonData>>(File.ReadAllText(@"TestData/GeneralDrawData/DefaultCommonData.json"));
      _customCommonData = JsonConvert.DeserializeObject<List<CustomCommonData>>(File.ReadAllText(@"TestData/GeneralDrawData/CustomCommonData.json"));
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _imperialDimensionLength = _dimensionLength[0];
      _metricDimensionLength = _dimensionLength[1];
      _imperialDimensionCommon = _dimensionCommon[0];
      _metricDimensionCommon = _dimensionCommon[0];
      _imperialDefaultCommonData = _defaultCommonData[0];
      _metricDefaultCommonData = _defaultCommonData[0];
      _imperialCustomCommonData = _customCommonData[0];
      _metricCustomCommonData = _customCommonData[0];
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsPage = userSettingsPage;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _waitHelper = waitHelper;
    }
    #endregion Constructor

    [When(@"the estimator setup region, drawing, scale for job and draws a dimension annotation on default layer with default style")]
    public string WhenTheEstimatorSetupRegionDrawingScaleForJobAndDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };

        var updatedScale = _imperialScales.threeSixteenthToOne;
        _expectedDimensionLength = _imperialDimensionLength;
        _expectedDimensionCommon = _imperialDimensionCommon;
        _expectedDefaultCommonData = _imperialDefaultCommonData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        updatedScale = _metricScales.oneTo1000;
        _expectedDimensionLength = _metricDimensionLength;
        _expectedDimensionCommon = _metricDimensionCommon;
        _expectedDefaultCommonData = _metricDefaultCommonData;
      }

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords);
      return updatedScale;
    }

    [When(@"the estimator draws a dimension annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords);
    }

    [Then(@"the estimator validates the dimension annotation drawn on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedDefaultDimensionData = DimensionDrawData.GetAnnotationPropertiesGeneralImperialMetricDimension();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      DimensionDrawData expectedDimensionDrawData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesImperialDimension();
          break;

        case "Metric (centimeters, meters)":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesMetriclDimension();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultDimensionData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDimensionDrawData.DefaultTotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator draws a dimension annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsADimensionAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords);
    }

    [Then(@"the estimator validates the dimension annotation drawn on custom layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedDefaultDimensionData = DimensionDrawData.GetAnnotationPropertiesGeneralImperialMetricDimension();
      var expectedCustomData = GeneralDrawData.GetAnnotationPropertiesCustom();
      DimensionDrawData expectedDimensionDrawData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesImperialDimension();
          break;

        case "Metric (centimeters, meters)":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesMetriclDimension();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }
      Assert.Equal(expectedCustomData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedCustomData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultDimensionData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedCustomData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedCustomData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedCustomData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDimensionDrawData.DefaultTotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [Then(@"the estimator validates the dimension annotation drawn on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      _assertHelper.DimensionCommonDataAssertHelper(_expectedDimensionCommon);
      _assertHelper.DimensionLengthDataAssertHelper(defaultTotalLength: _expectedDimensionLength.defaultTotalLength );
      _assertHelper.GeneralDefaultDataAssertHelper(_expectedDefaultCommonData);
    }

    [When(@"the estimator setup region, drawing, scale for job and draws a dimension annotation custom layer with custom style")]
    public string WhenTheEstimatorSetupRegionDrawingScaleForJobAndDrawsADimensionAnnotationCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };

      var updatedScale = _imperialScales.threeSixteenthToOne;
      _expectedDimensionLength = _imperialDimensionLength;
      _expectedDimensionCommon = _imperialDimensionCommon;
      _expectedCustomCommonData = _imperialCustomCommonData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        updatedScale = _metricScales.oneTo1000;
        _expectedDimensionLength = _metricDimensionLength;
        _expectedDimensionCommon = _metricDimensionCommon;
        _expectedCustomCommonData = _metricCustomCommonData;
      }

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords);
      return updatedScale;
    }

    [Then(@"the estimator validates the dimension annotation drawn on custom layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      _assertHelper.DimensionCommonDataAssertHelper(_expectedDimensionCommon);
      _assertHelper.DimensionLengthDataAssertHelper(defaultTotalLength: _expectedDimensionLength.defaultTotalLength);
      _assertHelper.GeneralCustomDataAssertHelper(_expectedCustomCommonData);
    }

    [When(@"the estimator setup region, drawing, scale for job, activates polar mode then draws a dimension annotation on default layer with default style")]
    public string WhenTheEstimatorSetupRegionDrawingScaleForJobActivatesPolarModeThenDrawsADimensionAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };

      var updatedScale = _imperialScales.threeSixteenthToOne;
      _expectedDimensionLength = _imperialDimensionLength;
      _expectedDimensionCommon = _imperialDimensionCommon;
      _expectedDefaultCommonData = _imperialDefaultCommonData;

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        updatedScale = _metricScales.oneTo1000;
        _expectedDimensionLength = _metricDimensionLength;
        _expectedDimensionCommon = _metricDimensionCommon;
        _expectedDefaultCommonData = _metricDefaultCommonData;
      }

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
      Thread.Sleep(5000);
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords);
      return updatedScale;
    }

    [When(@"the estimator selects the dimension annotation drawn with polar active")]
    public void WhenTheEstimatorSelectsTheDimensionAnnotationDrawnWithPolarActive()
    {
      int[] xyCoords = {100, 85};
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator validates the dimension annotation drawn with polar mode on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnWithPolarModeOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      _assertHelper.DimensionCommonDataAssertHelper(_expectedDimensionCommon);
      _assertHelper.DimensionLengthDataAssertHelper(polarModeTotalLength: _expectedDimensionLength.polarModeTotalLength);
      _assertHelper.GeneralDefaultDataAssertHelper(_expectedDefaultCommonData);
    }

    [Then(@"the estimator validates the dimension annotation drawn with polar mode on default layer and style via the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationDrawnWithPolarModeOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedDefaultDimensionData = DimensionDrawData.GetAnnotationPropertiesGeneralImperialMetricDimension();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      DimensionDrawData expectedDimensionDrawData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesImperialDimension();
          break;

        case "Metric (centimeters, meters)":
          expectedDimensionDrawData = DimensionDrawData.GetAnnotationPropertiesMetriclDimension();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultDimensionData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDimensionDrawData.PolarModeTotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }
  }
}
