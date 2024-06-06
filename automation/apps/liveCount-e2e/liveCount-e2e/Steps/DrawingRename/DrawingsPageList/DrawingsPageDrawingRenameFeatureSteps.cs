using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;

namespace liveCount_e2e.Steps.DrawingRename.DrawingsPageList
{
  [Binding]
  public class DrawingsPageDrawingRenameFeatureSteps
  {
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private DrawingRenameHelper _drawingRenameHelper;
    private WaitHelper _waitHelper;

    // Common Test Data
    private DrawingData drawingRenameCommon = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

    public DrawingsPageDrawingRenameFeatureSteps
     (
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     DrawingRenameHelper drawingRenameHelper,
     GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
     WaitHelper waitHelper
     )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _drawingRenameHelper = drawingRenameHelper;
      _waitHelper = waitHelper;
    }

    [Then(@"the estimator validates the drawing name in canvas drawing dropdown")]
    public void ThenTheEstimatorValidatesTheDrawingNameInCanvasDrawingDropdown()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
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
