using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Canvas;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Helper
{
  public class CanvasSetupHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private CanvasScaleHelper _canvasScaleHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private HeaderPage _headerPage;
    private JobsPage _jobsPage; 
    private JobsHelper _jobsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private SettingsStyleHelper _settingsStyleHelper;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<CanvasDrawings> canvasDrawings = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"));
    private static List<DrawingScale> scales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"));

    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
    private CanvasCoordinates xy700CanvasCoordinates = coordinates[16];
    private CanvasCoordinates xy900CanvasCoordinates = coordinates[17];
    private CanvasDrawings _canvasDrawings = canvasDrawings[0];
    private DrawingScale _imperialScales = scales[0];
    private DrawingScale _metricScales = scales[1];
  

    public CanvasSetupHelper
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasScaleDropdownPage canvasScaleDropdownPage,
      CanvasScaleHelper canvasScaleHelper,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      HeaderPage headerPage,
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      ScenarioContext scenarioContext,
      SettingsStyleHelper settingsStyleHelper,
      Spinners spinner,
      WaitHelper waitHelper
      )

    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasScaleDropdownPage = canvasScaleDropdownPage;
      _canvasScaleHelper = canvasScaleHelper;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _headerPage = headerPage;
      _jobsPage = jobsPage;
      _jobsHelper = jobsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _settingsStyleHelper = settingsStyleHelper;
      _spinner = spinner;
      _waitHelper = waitHelper;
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

    //public void LaunchCanvas()
    //{
    //  var scaleToUse = _imperialScales.oneEighthToOne;
    //  var updatedScaleToUSe = _imperialScales.threeSixteenthToOne;
    //  var unitOfMeasure = "Imperial (feet, inches)";
    //  var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

    //  int[] xyCoords = {
    //    xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
    //    xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
    //  };
    //  int[] xyCoords1 = { 85, 88 };

    //  if (scenarioRegionIndustry != "LcSeleniumImperial")
    //  {
    //    unitOfMeasure = "Metric (centimeters, meters)";
    //    scaleToUse = _metricScales.oneTo500;
    //    updatedScaleToUSe = _metricScales.oneTo1000;
    //  }
    //  _spinner.WaitForBigBlueSpinnerToBeInvisible();
    //  if (_jobsPage.IsFirstJobDisplayed())
    //  {
    //    _jobsHelper.DeleteAllJobs();
    //  }
    //  _spinner.WaitForBigBlueSpinnerToBeInvisible();
    //  _jobsHelper.CreateJob(unitOfMeasure);
    //  _jobsPage.IsFirstJobDisplayed();
    //  _jobsPage.ClickFirstJobDisplayed();
    //  _jobsPage.DoubleClickFirstJobDisplayed();
    //  _drawingsHelper.UploadAnyDrawing(_canvasDrawings.singlePageDrawing, FileExtension.Png);
    //  _drawingsHelper.WaitForAllDrawingsToBeUploaded("SinglePage");
    //  _drawingsHelper.ClickScaleDropdownSelectScale(0, scaleToUse);
    //  LaunchCanvasSetActualSize();
    //  _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
    //  _canvasScaleDropdownPage.ClickCanvasScaleDropdown();
    //  _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(updatedScaleToUSe);
    //  _waitHelper.PowerNap("medium");
    //  _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
    //}

    public void LaunchCanvasDrawCircle()
    {
      var scaleToUse = _imperialScales.oneEighthToOne;
      var unitOfMeasure = "Imperial (feet, inches)";

      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        unitOfMeasure = "Metric (centimeters, meters)";
        scaleToUse = _metricScales.oneTo500;
      }
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      if (_jobsPage.IsFirstJobDisplayed())
      {
        _jobsHelper.DeleteAllJobs();
      }
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _jobsHelper.CreateJob(unitOfMeasure);
      _jobsPage.IsFirstJobDisplayed();
      _jobsPage.ClickFirstJobDisplayed();
      _jobsPage.DoubleClickFirstJobDisplayed();
      _drawingsHelper.UploadAnyDrawing(_canvasDrawings.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForAllDrawingsToBeUploaded("SinglePage");
      _drawingsHelper.ClickScaleDropdownSelectScale(0, scaleToUse);
      LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Circle", "ClickAndDrag", xyCoords);
    }

    public void UpdateDrawingScale()
    {
      String[] tags = _scenarioContext.ScenarioInfo.Tags.ToArray();
      String canvas = "ScaleChangeCanvas";
      String drawingsPage = "ScaleChangeDrawingsPage";

      var updatedScaleToUSe = _imperialScales.threeSixteenthToOne;

      int[] xyCoords = { 85, 88 };
      int[] xyCoords1 = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      
      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        updatedScaleToUSe = _metricScales.oneTo1000;
      }
   
      if (tags.Any(tag => tag == canvas))
      {
        _canvasScaleDropdownPage.ClickCanvasScaleDropdown();
        _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(updatedScaleToUSe);
        _waitHelper.PowerNap("medium");
      }

      else if (tags.Any(tag => tag == drawingsPage))
      {
        _leftHandNavigationPanelPage.ClickDrawingsLink();
        _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
        _drawingsHelper.ClickScaleDropdownUpdateScale(0, updatedScaleToUSe);
        LaunchCanvasSetActualSize();
      }
      else
      { 
        _canvasScaleHelper.CalibrateDrawingScale(xyCoords1, "100");
      }

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

    }
  }
}
