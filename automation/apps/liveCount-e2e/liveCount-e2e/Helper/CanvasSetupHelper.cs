using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.DefaultDrawingScales;
using liveCount_e2e.TestData.DrawingData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;

namespace liveCount_e2e.Helper
{
  public class CanvasSetupHelper
  {
    #region Data

    private static List<DrawingData> drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"));
    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private DefaultDrawingScales _imperialScales = scales[2];
    private DefaultDrawingScales _metricScales = scales[3];
    private DrawingData multiPageDrawings = drawings[0];

    #endregion Data

    #region Private Variables

    private readonly bool _isMetric;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private HeaderPage _headerPage;
    private JobsHelper _jobsHelper;
    private JobsPage _jobsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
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
      _isMetric = scenarioContext.IsMetric();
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

      if (_isMetric)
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

      if (_isMetric)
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
        (multiPageDrawings.multiPageDrawing1, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing2, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing3, FileExtension.Png),
        (multiPageDrawings.multiPageDrawing4, FileExtension.Png)
      });
      _drawingsHelper.SetSingleScaleMultipleDrawings(scale);
      LaunchCanvasSetActualSize();
    }

    public void CreateJobWithTrimbleConnect()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      if (_jobsPage.IsFirstJobDisplayed())
      {
        _jobsHelper.DeleteAllJobs();
      }

      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _jobsHelper.CreateJob("Imperial (feet, inches)");
      _jobsPage.IsFirstJobDisplayed();
      _jobsPage.ClickFirstJobDisplayed();
      _jobsPage.DoubleClickFirstJobDisplayed();
      _leftHandNavigationPanelPage.ClickDocumentManagerLink();
    }

    public void GoToDrawingsAndClickTakeoffLink()
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _waitHelper.PowerNap("large");
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
    }

    public void LaunchCanvasSetActualSize()
    {
      try
      {
        _drawingsPage.ClickFirstDrawingThumbnail();
      }
      catch (StaleElementReferenceException)
      {
        // retry once if stale element (TODO: HON-23591)
        _drawingsPage.ClickFirstDrawingThumbnail();
      }

      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }

    public void LaunchCanvasSetFitToWindow()
    {
      try
      {
        _drawingsPage.ClickFirstDrawingThumbnail();
      }
      catch (StaleElementReferenceException)
      {
        // retry once if stale element (TODO: HON-23591)
        _drawingsPage.ClickFirstDrawingThumbnail();
      }

      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
    }

    public void SetScale(string scale, string scaleLocation)
    {
      if (scaleLocation == "drawingsPage")
      {
        _waitHelper.PowerNap("large");
        _drawingsHelper.ClickScaleDropdownSelectScale(0, scale);
      }
      else if (scaleLocation == "canvas")
      {
        _canvasScaleDropdownPage.ClickCanvasScaleDropdown();
        _canvasScaleDropdownPage.ClickSpecificScaleInCanvasDropdown(scale);
        _waitHelper.PowerNap("medium");
      }
    }

    public void UploadDrawingsForAutoCountRepeatSearch()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      if (_jobsPage.IsFirstJobDisplayed())
      {
        _jobsHelper.DeleteAllJobs();
      }

      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _jobsHelper.CreateJob("Imperial (feet, inches)");
      _jobsPage.IsFirstJobDisplayed();
      _jobsPage.ClickFirstJobDisplayed();
      _jobsPage.DoubleClickFirstJobDisplayed();
      _drawingsHelper.UploadDrawingsAndWaitToBeUploaded(new List<(string fileName, FileExtension fileExtension)> {
        (multiPageDrawings.autoCountDrawing1, FileExtension.Png),
        (multiPageDrawings.autoCountDrawing2, FileExtension.Png),
        (multiPageDrawings.autoCountDrawing3, FileExtension.Png)
      });
      _drawingsHelper.SetSingleScaleMultipleDrawings(14);
      LaunchCanvasSetActualSize();
    }
  }
}
