using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingDownload
{
  [Binding]
  public class DrawingDownloadFeatureSteps
  {
    #region Data

    private CanvasToasterMessages downloadDrawing = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[4];

    #endregion Data

    #region Private Variables

    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private JobsPage _jobsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public DrawingDownloadFeatureSteps
     (
     CanvasSetupHelper canvasSetupHelper,
     CanvasToasterPage canvasToasterPage,
     DrawingsPage drawingsPage,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
     JobsPage jobsPage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _drawingsPage = drawingsPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _jobsPage = jobsPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    #region Scenario: Download Active Drawing on Canvas

    [Then(@"the estimator validates the drawing is downloaded from the canvas")]
    public void ThenTheEstimatorValidatesTheDrawingIsDownloadedFromTheCanvas()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(downloadDrawing.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
      _waitHelper.PowerNap("large");
      bool result = DownloadHelper.CheckFileExistence("SinglePage", 60, ".pdf");
      Assert.True(result, "The file should exist with the exact size and extension.");
    }

    [When(@"the estimator downloads the active drawing with annotations from the canvas")]
    public void WhenTheEstimatorDownloadsTheActiveDrawingWithAnnotationsFromTheCanvas()
    {
      PointCoords[] xyCoordsLength = { new(85, 85), new(100, 85), new(100, 200), new(250, 200) };
      PointCoords[] xyCoordsCount = { new(300, 85), new(350, 85), new(400, 200), new(450, 200) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", xyCoordsLength);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedManualCount", xyCoordsCount);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickDrawingDownloadButton();
    }

    #endregion Scenario: Download Active Drawing on Canvas

    #region Scenario: Download Multiple Drawings from the Drawings Page

    [Then(@"the estimator validates the drawings are downloaded from the drawings page")]
    public void ThenTheEstimatorValidatesTheDrawingsAreDownloadedFromTheDrawingsPage()
    {
      bool result = DownloadHelper.CheckFileExistence(_jobsPage.ReturnJobNameTextHeader(), 1980, ".zip");
      Assert.True(result, "The file should exist with the exact size and extension.");
    }

    [When(@"the estimator downloads multiple drawings from the drawings page")]
    public void WhenTheEstimatorDownloadsMultipleDrawingsFromTheDrawingsPage()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      _waitHelper.PowerNap("large");
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickDownloadDrawingsButton();
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
    }

    #endregion Scenario: Download Multiple Drawings from the Drawings Page
  }
}
