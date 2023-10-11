using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.DrawingRename;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingRename.DrawingsPageList
{
  [Binding]
  public class DrawingsPageDrawingRenameFeatureSteps
  {
    // Common Test Data
    DrawingRenameData drawingRenameCommon = JsonConvert.DeserializeObject<List<DrawingRenameData>>(File.ReadAllText(@"TestData/DrawingRename/DrawingRenameData.json"))[0];

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingsPage _drawingsPage;
    private DrawingsHelper _drawingsHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    public DrawingsPageDrawingRenameFeatureSteps
     (
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     DrawingsPage drawingsPage,
     DrawingsHelper drawingsHelper,
     DrawingRenameHelper drawingRenameHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator renames the drawing on the drawings page")]
    public void WhenTheEstimatorRenamesTheDrawingOnTheDrawingsPage()
    {
      _waitHelper.PowerNap("medium");
      _drawingRenameHelper.RenameDrawingOnDrawingsPage(drawingRenameCommon.renamedDrawing);
    }

    [Then(@"the estimator validates the drawing name in canvas drawing dropdown")]
    public void ThenTheEstimatorValidatesTheDrawingNameInCanvasDrawingDropdown()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      Assert.Equal(drawingRenameCommon.renamedDrawing, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
    }



  }
}
