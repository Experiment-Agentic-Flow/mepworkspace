using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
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
    #region Data

    private static DrawingData _renamedDrawings;
    private static List<DrawingData> data = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"));
    private string[] _expectedDrawingsNames;

    #endregion Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public CanvasDrawingRenameFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DrawingsHelper drawingsHelper,
     DrawingRenameHelper drawingRenameHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     LC_AssertHelper assertHelper,
     Spinners spinner,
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
      _spinner = spinner;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _renamedDrawings = data[0];
      _expectedDrawingsNames = new string[] { _renamedDrawings.autoRenamedDrawing1, _renamedDrawings.autoRenamedDrawing2, _renamedDrawings.autoRenamedDrawing3, _renamedDrawings.autoRenamedDrawing4 };
    }

    #endregion Constructor

    #region Manual Rename Active Drawing on Canvas

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Upload a single page drawing and rename it manually on the canvas.
    /// 2. Expand the canvas drawing list and validate the renamed drawing name.
    /// 3. Expand the side panel and validate the updated drawing name in the list.
    /// 4. Navigate to the drawings page and validate the renamed drawing name.
    /// </summary>

    [Then(@"the estimator validates left hand drawing panel drawing name")]
    public void ThenTheEstimatorValidatesLeftHandDrawingPanelDrawingName()
    {
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      Assert.Equal(_renamedDrawings.renamedDrawing, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingName(0));
    }

    [Then(@"the estimator validates renamed drawing in drawings page list")]
    public void ThenTheEstimatorValidatesRenamedDrawingInDrawingsPageList()
    {
      string[] ExpectedDrawingNames = { _renamedDrawings.renamedDrawing };

      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      Assert.Equal(ExpectedDrawingNames, _drawingsHelper.ReturnTextActualDrawingNames());
    }

    [Then(@"the estimator validates the drawing name in dropdown")]
    public void ThenTheEstimatorValidatesTheDrawingNameInDropdown()
    {
      Assert.Equal(_renamedDrawings.renamedDrawing, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
    }

    [When(@"the estimator manually renames the active drawing on canvas")]
    public void WhenTheEstimatorManuallyRenamesTheActiveDrawingOnCanvas()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _drawingRenameHelper.ManualRenameActiveDrawingCanvas(_renamedDrawings.renamedDrawing);
    }

    #endregion Manual Rename Active Drawing on Canvas

    #region Scenario: Auto Rename Multiple Drawings from Canvas

    /// <summary>
    /// This scenario test the following functionality:
    /// 1. Upload a multi page drawing and auto rename all drawings.
    /// 2. Expand the canvas drawing list and validate the renamed drawing name.
    /// 3. Expand the side panel and validate the updated drawing name in the list.
    /// 4. Navigate to the drawings page and validate the renamed drawing name.
    /// </summary>

    [Then(@"the estimator validates auto renamed drawings in drawings page list")]
    public void ThenTheEstimatorValidatesAutoRenamedDrawingsInDrawingsPageList()
    {
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings");
      // the code for validating the automatic renaming of drawings after solving the task HON-32800 will be uncommented  
      //_assertHelper.AutoRenamedDrawingsFromDrawingsPageAssertHelper(_expectedDrawingsNames);
    }

    [Then(@"the estimator validates left hand drawing panel auto renamed drawings name")]
    public void ThenTheEstimatorValidatesLeftHandDrawingPanelAutoRenamedDrawingsName()
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      // the code for validating the automatic renaming of drawings after solving the task HON-32800 will be uncommented  
      //_assertHelper.AutoRenamedDrawingsCanvasDrawingListAssertHelper(_expectedDrawingsNames);
    }

    [Then(@"the estimator validates the auto renamed drawings name in dropdown")]
    public void ThenTheEstimatorValidatesTheAutoRenamedDrawingsNameInDropdown()
    {
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
      // the code for validating the automatic renaming of drawings after solving the task HON-32800 will be uncommented  
      //_assertHelper.AutoRenamedDrawingsDropdownDrawingListAssertHelper(_expectedDrawingsNames);
    }

    [When(@"the estimator auto renames multiple drawings")]
    public void WhenTheEstimatorAutoRenamesMultipleDrawings()
    {
      RectangleCoords panCoords = new(650, 810, 595, 15);
      RectangleCoords panCoords1 = new(650, 600, 650, 250);
      RectangleCoords xyCoordsDrawingName = new(90, 330, 690, 425);
      RectangleCoords xyCoordsSheetNumber = new(1070, 365, 1155, 450);

      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _canvasSetupHelper.PanCanvasToLocation(panCoords);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(panCoords1);
      _canvasLeftHandNavigationToolbarPage.ClickCanvasSelectButton();
      _drawingRenameHelper.AutoRenameActiveDrawingCanvas(xyCoordsDrawingName, xyCoordsSheetNumber);
    }

    #endregion Scenario: Auto Rename Multiple Drawings from Canvas
  }
}
