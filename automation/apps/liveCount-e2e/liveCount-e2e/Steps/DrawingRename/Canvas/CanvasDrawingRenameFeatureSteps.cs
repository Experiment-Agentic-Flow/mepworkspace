using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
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

    private static DrawingData _autoRenamedDrawings;
    private static List<DrawingData> _drawingsRenamedAll;
    private static DrawingData _manualRenamedDrawing;
    private LC_AssertHelper _assertHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private DrawingsHelper _drawingsHelper;
    private string[] _expectedDrawingsNames;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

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
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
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
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _waitHelper = waitHelper;
      _drawingsRenamedAll = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"));
      _manualRenamedDrawing = _drawingsRenamedAll[0];
      _autoRenamedDrawings = _drawingsRenamedAll[1];
      _expectedDrawingsNames = new string[] { _autoRenamedDrawings.autoRenamedDrawing1, _autoRenamedDrawings.autoRenamedDrawing2, _autoRenamedDrawings.autoRenamedDrawing3, _autoRenamedDrawings.autoRenamedDrawing4 };
    }

    #endregion Constructor

    [Then(@"the estimator validates auto renamed drawings in drawings page list")]
    public void ThenTheEstimatorValidatesAutoRenamedDrawingsInDrawingsPageList()
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _assertHelper.AutoRenamedDrawingsFromDrawingsPageAssertHelper(_expectedDrawingsNames);
    }

    [Then(@"the estimator validates left hand drawing panel auto renamed drawings name")]
    public void ThenTheEstimatorValidatesLeftHandDrawingPanelAutoRenamedDrawingsName()
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      _assertHelper.AutoRenamedDrawingsCanvasDrawingListAssertHelper(_expectedDrawingsNames);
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

    [Then(@"the estimator validates the auto renamed drawings name in dropdown")]
    public void ThenTheEstimatorValidatesTheAutoRenamedDrawingsNameInDropdown()
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _assertHelper.AutoRenamedDrawingsDropdownDrawingListAssertHelper(_expectedDrawingsNames);
    }

    [Then(@"the estimator validates the drawing name in dropdown")]
    public void ThenTheEstimatorValidatesTheDrawingNameInDropdown()
    {
      Assert.Equal(_manualRenamedDrawing.renamedDrawing, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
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

    [When(@"the estimator create job and uploads a multi page drawing")]
    public void WhenTheEstimatorCreateJobAndUploadsAMultiPageDrawing()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
    }

    [When(@"the estimator renames the active drawing on canvas")]
    public void WhenTheEstimatorRenamesTheActiveDrawingOnCanvas()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _drawingRenameHelper.ManualRenameActiveDrawingCanvas(_manualRenamedDrawing.renamedDrawing);
    }
  }
}
