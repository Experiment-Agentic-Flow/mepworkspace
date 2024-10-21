using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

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
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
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
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasScaleDropdownPage canvasScaleDropdownPage,
      DrawingsHelper drawingsHelper,
      HeaderPage headerPage,
      JobsPage jobsPage,
      JobsHelper jobsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      ScenarioContext scenarioContext,
      SettingsStyleHelper settingsStyleHelper,
      Spinners spinner,
      WaitHelper waitHelper,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasScaleDropdownPage = canvasScaleDropdownPage;
      _drawingsHelper = drawingsHelper;
      _headerPage = headerPage;
      _jobsPage = jobsPage;
      _jobsHelper = jobsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _isMetric = scenarioContext.IsMetric();
      _settingsStyleHelper = settingsStyleHelper;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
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

    public void CreateIsometricJobUploadDrawing(string drawingName)
    {
      var scale = _imperialScales.oneEighthToOne;
      var unitOfMeasure = "Imperial (feet, inches)";

      _spinner.WaitForBigBlueSpinnerToBeInvisible();

      if (_isMetric)
      {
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
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _drawingsHelper.UploadAnyDrawing(drawingName, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(drawingName);
      SetScale("Not To Scale / Isometric", "drawingsPage");
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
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
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _drawingsHelper.UploadAnyDrawing(drawingName, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(drawingName);
      SetScale(scale, "drawingsPage");
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    }

    public void CreateJobUploadMultipleDrawings()
    {
      int scale = 26;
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

    public void PanCanvasToLocation(RectangleCoords xyPanCoords)
    {
      _canvasLeftHandNavigationToolbarPage.ClickCanvasPanButton();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyPanCoords);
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
      _drawingsHelper.SetSingleScaleMultipleDrawings(26);
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    }
  }
}
