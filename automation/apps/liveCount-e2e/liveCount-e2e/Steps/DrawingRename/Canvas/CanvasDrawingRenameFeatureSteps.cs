using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.DrawingRename.Common;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingRename.Canvas
{
  [Binding]
  public class CanvasDrawingRenameFeatureSteps
  {
    // Common Test Data
    Common drawingRenameCommon = JsonConvert.DeserializeObject<List<Common>>(File.ReadAllText(@"TestData/DrawingRename/Common/Common.json"))[0];

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public CanvasDrawingRenameFeatureSteps
     (
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DrawingsHelper drawingsHelper,
     DrawingRenameHelper drawingRenameHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsHelper = drawingsHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator renames the active drawing on canvas")]
    public void WhenTheEstimatorRenamesTheActiveDrawingOnCanvas()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _drawingRenameHelper.ManualRenameActiveDrawingCanvas(drawingRenameCommon.renamedDrawing);
    }

    [Then(@"the estimator validates the drawing name in dropdown")]
    public void ThenTheEstimatorValidatesTheDrawingNameInDropdown()
    {
      Assert.Equal(drawingRenameCommon.renamedDrawing, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
    }

    [Then(@"the estimator validates left hand drawing panel drawing name")]
    public void ThenTheEstimatorValidatesLeftHandDrawingPanelDrawingName()
    {
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();

      Assert.Equal(drawingRenameCommon.renamedDrawing, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingName());
    }

    [Then(@"the estimator validates renamed drawing in drawings page list")]
    public void ThenTheEstimatorValidatesRenamedDrawingInDrawingsPageList()
    {
      string[] ExpectedDrawingNames = { drawingRenameCommon.renamedDrawing };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);

      Assert.Equal(ExpectedDrawingNames, _drawingsHelper.ReturnTextActualDrawingNames());
    }

    [When(@"the estimator create job and uploads a multi page drawing")]
    public void WhenTheEstimatorCreateJobAndUploadsAMultiPageDrawing()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
    }

    [When(@"the estimator auto renames the active drawing on canvas")]
    public void WhenTheEstimatorAutoRenamesTheActiveDrawingOnCanvas()
    {
      int[] xyCoordsDrawingName = { 514, 60, 1141, 179 };

      int[] xyCoordsSheetNumber = { 62, 59, 149, 134 };

      _canvasLeftHandNavigationToolbarPage.ClickLeftDrawingRotationButton();
      _canvasLeftHandNavigationToolbarPage.ClickLeftDrawingRotationButton();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _drawingRenameHelper.AutoRenameActiveDrawingCanvas(xyCoordsDrawingName, xyCoordsSheetNumber);
    }
  }
}
