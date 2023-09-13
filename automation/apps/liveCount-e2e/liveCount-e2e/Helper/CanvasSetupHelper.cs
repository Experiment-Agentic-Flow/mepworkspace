using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Canvas;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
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
    #region Data
    private static List<CanvasDrawings> canvasDrawingsPages = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"));
    private static List<DrawingScale> scales = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"));
    private CanvasDrawings canvasDrawings = canvasDrawingsPages[0];
    private DrawingScale _imperialScales = scales[0];
    private DrawingScale _metricScales = scales[1];

    #endregion Data

    #region Private Variables

    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private HeaderPage _headerPage;
    private JobsHelper _jobsHelper;
    private JobsPage _jobsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private SettingsStyleHelper _settingsStyleHelper;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public CanvasSetupHelper
      (
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasScaleDropdownPage canvasScaleDropdownPage,
      DrawingsHelper drawingsHelper,
      DrawingsPage drawingsPage,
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
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasScaleDropdownPage = canvasScaleDropdownPage;
      _drawingsHelper = drawingsHelper;
      _drawingsPage = drawingsPage;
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

    #endregion Constructor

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

    public void CreateJobUploadDrawing(string drawingName)
    {
      var scale = _imperialScales.oneEighthToOne;
      var unitOfMeasure = "Imperial (feet, inches)";

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        scale = _metricScales.oneTo500;
        unitOfMeasure = "Metric (centimeters, meters)";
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
      _drawingsHelper.UploadAnyDrawing(drawingName, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(drawingName);
      SetScale(scale, "drawingsPage");
      LaunchCanvasSetActualSize();
    }

    public void CreateJobUploadMultipleDrawings()
    {
      int scale = 14;
      var unitOfMeasure = "Imperial (feet, inches)";

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      if (_scenarioRegionIndustry != "LcSeleniumImperial")
      {
        scale = 13;
        unitOfMeasure = "Metric (centimeters, meters)";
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
      _drawingsHelper.UploadDrawingsAndWaitToBeUploaded(new List<(string fileName, FileExtension fileExtension)> {
        (canvasDrawings.multiPageDrawing1, FileExtension.Png),
        (canvasDrawings.multiPageDrawing2, FileExtension.Png),
        (canvasDrawings.multiPageDrawing3, FileExtension.Png),
        (canvasDrawings.multiPageDrawing4, FileExtension.Png)
      });
      _drawingsHelper.SetSingleScaleMultipleDrawings(scale);
      LaunchCanvasSetActualSize();
    }

    public void LaunchCanvasSetActualSize()
    {
      _drawingsPage.MoveToDrawingThumbnail(0);
      _waitHelper.PowerNap();
      _drawingsPage.ClickDrawingThumbnailByIndex(0);
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }

    public void GoToDrawingsAndClickTakeoffLink()
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
    }

    public void LaunchCanvasSetFitToWindow()
    {
      _drawingsPage.MoveToDrawingThumbnail(0);
      _waitHelper.PowerNap();
      _drawingsPage.ClickDrawingThumbnailByIndex(0);
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
    }

    public void SetScale(string scale, string scaleLocation)
    {
      if (scaleLocation == "drawingsPage")
      {
        _drawingsHelper.ClickScaleDropdownSelectScale(0, scale);
      }
      else if (scaleLocation == "canvas")
      {
        _canvasScaleDropdownPage.ClickCanvasScaleDropdown();
        _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(scale);
        _waitHelper.PowerNap("medium");
      }
    }
  }
}
