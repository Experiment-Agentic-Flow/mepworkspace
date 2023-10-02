using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.DrawingRename;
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

    #region Private Variables

    private static List<DrawingRenameData> _drawingsRenamedAll;
    private static DrawingRenameData _manualRenamedDrawing;
    private static DrawingRenameData _autoRenamedDrawings;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;
    private LC_AssertHelper _assertHelper;
    private string[] _expectedDrawingsNames;

    #endregion Private Variables

    #region Constructor

    public CanvasDrawingRenameFeatureSteps
     (
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DrawingsHelper drawingsHelper,
     DrawingRenameHelper drawingRenameHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     LC_AssertHelper assertHelper,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsHelper = drawingsHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _drawingsRenamedAll = JsonConvert.DeserializeObject<List<DrawingRenameData>>(File.ReadAllText(@"TestData/DrawingRename/DrawingRenameData.json"));
      _manualRenamedDrawing = _drawingsRenamedAll[0];
      _autoRenamedDrawings = _drawingsRenamedAll[1];
      _expectedDrawingsNames = new string[] { _autoRenamedDrawings.autoRenamedDrawing1, _autoRenamedDrawings.autoRenamedDrawing2, _autoRenamedDrawings.autoRenamedDrawing3, _autoRenamedDrawings.autoRenamedDrawing4 };
    }

    #endregion Constructor

    [When(@"the estimator renames the active drawing on canvas")]
    public void WhenTheEstimatorRenamesTheActiveDrawingOnCanvas()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _drawingRenameHelper.ManualRenameActiveDrawingCanvas(_manualRenamedDrawing.renamedDrawing);
    }

    [Then(@"the estimator validates the drawing name in dropdown")]
    public void ThenTheEstimatorValidatesTheDrawingNameInDropdown()
    {
      Assert.Equal(_manualRenamedDrawing.renamedDrawing, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
    }

    [Then(@"the estimator validates left hand drawing panel drawing name")]
    public void ThenTheEstimatorValidatesLeftHandDrawingPanelDrawingName()
    {
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();

      Assert.Equal(_manualRenamedDrawing.renamedDrawing, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingName(0));
    }

    [Then(@"the estimator validates renamed drawing in drawings page list")]
    public void ThenTheEstimatorValidatesRenamedDrawingInDrawingsPageList()
    {
      string[] ExpectedDrawingNames = { _manualRenamedDrawing.renamedDrawing };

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

    [Then(@"the estimator validates the auto renamed drawings name in dropdown")]
    public void ThenTheEstimatorValidatesTheAutoRenamedDrawingsNameInDropdown()
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _assertHelper.AutoRenamedDrawingsDropdownDrawingListAssertHelper(_expectedDrawingsNames);
    }

    [Then(@"the estimator validates left hand drawing panel auto renamed drawings name")]
    public void ThenTheEstimatorValidatesLeftHandDrawingPanelAutoRenamedDrawingsName()
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      _assertHelper.AutoRenamedDrawingsCanvasDrawingListAssertHelper(_expectedDrawingsNames);
    }

    [Then(@"the estimator validates auto renamed drawings in drawings page list")]
    public void ThenTheEstimatorValidatesAutoRenamedDrawingsInDrawingsPageList()
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _assertHelper.AutoRenamedDrawingsFromDrawingsPageAssertHelper(_expectedDrawingsNames);
    }
  }
}
