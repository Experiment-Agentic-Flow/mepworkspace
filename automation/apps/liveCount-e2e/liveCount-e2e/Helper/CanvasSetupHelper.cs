using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Canvas;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Helper
{
  public class CanvasSetupHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private HeaderPage _headerPage;
    private JobsHelper _jobsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ScenarioContext _scenarioContext;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<CanvasDrawings> canvasDrawings = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"));
    private static List<DrawingScale> scales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"));

    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasDrawings _canvasDrawings = canvasDrawings[0];
    private DrawingScale _imperialScales = scales[0];
    private DrawingScale _metricScales = scales[1];
  

    public CanvasSetupHelper
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      JobsHelper jobsHelper,
      ScenarioContext scenarioContext,
      WebDriverManager webDriverManager)

    {
      _webDriverManager = webDriverManager;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLayerHelper = new CanvasLayerHelper(webDriverManager);
      _canvasLeftHandNavigationToolbarPage = new CanvasLeftHandNavigationToolbarPage(webDriverManager);
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _headerPage = new HeaderPage(webDriverManager);
      _jobsHelper = jobsHelper;
      _leftHandNavigationPanelPage = new LeftHandNavigationPanelPage(webDriverManager);
      _scenarioContext = scenarioContext;
      _settingsStyleHelper = new SettingsStyleHelper(webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
    }

    public void LaunchCanvasSetActualSize()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }


    public void LaunchCanvasSetFitToWindow()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
    }


    public void CreateCustomLayerWithStyleSetActiveOnCanvas()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _waitHelper.PowerNap();
    }

    public void LaunchCanvas()
    {
      //x create job
      // x upload drawing
      // x set scale
      // x launch canvas
      // draw circle
      // change the scale (canvas or drawings page)
      // select the circle
      var scaleToUse = _imperialScales.oneEighthToOne;
      var unitOfMeasure = "Imperial (feet, inches)";
      var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      int[] xyCoords1 = { 85, 88 };

      if (scenarioRegionIndustry != "LcSeleniumImperial")
      {
        unitOfMeasure = "Metric (centimeters, meters)";
        scaleToUse = _metricScales.oneTo500;
      }
      _jobsHelper.CreateJob(unitOfMeasure);
      _drawingsHelper.UploadAnyDrawing(_canvasDrawings.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForAllDrawingsToBeUploaded("SinglePage");
      _drawingsHelper.ClickScaleDropdownSelectScale(0, scaleToUse);
      LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);

      _canvasScaleDropdownPage.ClickCanvasScaleDropdown();
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(imperialScales.threeSixteenthToOne);
          global = _imperialScaleChange;
          break;
        case "Metric (centimeters, meters)":
          _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(metricScales.oneTo1000);
          global = _metricScaleChange;
          break;
      }
      _waitHelper.PowerNap("medium");


      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

    }




  }




  
}
