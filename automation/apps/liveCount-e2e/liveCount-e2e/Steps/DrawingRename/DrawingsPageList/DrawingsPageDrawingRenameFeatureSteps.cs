using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.DrawingData;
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
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    private CanvasSetupHelper _canvasSetupHelper;

    private DrawingRenameHelper _drawingRenameHelper;

    private DrawingsHelper _drawingsHelper;

    private DrawingsPage _drawingsPage;

    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    private WaitHelper _waitHelper;

    // Common Test Data
    private DrawingData drawingRenameCommon = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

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

    [Then(@"the estimator validates the drawing name in canvas drawing dropdown")]
    public void ThenTheEstimatorValidatesTheDrawingNameInCanvasDrawingDropdown()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      Assert.Equal(drawingRenameCommon.renamedDrawing, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
    }

    [When(@"the estimator renames the drawing on the drawings page")]
    public void WhenTheEstimatorRenamesTheDrawingOnTheDrawingsPage()
    {
      _waitHelper.PowerNap("medium");
      _drawingRenameHelper.RenameDrawingOnDrawingsPage(drawingRenameCommon.renamedDrawing);
    }
  }
}
