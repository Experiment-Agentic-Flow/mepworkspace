using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.TestData.CustomItems;
using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Canvas;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit.Sdk;

namespace hcui_e2e.Steps.GraphicalTakeOffSteps
{
  [Binding]
  public sealed class GraphicalTakeOff_ContentSearchSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CommonHelper _commonHelper;
    private ContentSearchHelper _contentSearchHelper;
    private ContentSearchPage _contentsearchPage;
    private CustomItemsData _countBasedAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[0];
    private CustomItemsData _countBasedAssemblyAfterUndo = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[3];
    private Content _countBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private CustomItemsData _countBasedTradeService = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[1];
    private CustomItemsData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[4];
    private CustomItemsData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[5];
    private CustomItemsData _countBasedTradeServiceAfterUndo = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[2];
    private Content _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private Content _lengthBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private Content _lengthBasedTradeServiceContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private Content _lengthAndCountBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private CustomItemsData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[6];
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeOffHelper _graphicalTakeOffHelper;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private CanvasDrawings canvasDrawing = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];
    private DrawingScale scale = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    private CanvasCoordinates canvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    private int[] xyCoords = { 85, 85, 200, 200 };

    public GraphicalTakeOff_ContentSearchSteps(AssertHelper assertHelper, ContentSearchPage contentSearchPage,
      AuditTrailPage auditTrailPage, CommonHelper commonHelper, DrawingsHelper drawingsHelper,
      GraphicalTakeOffPage graphicalTakeOffPage, ContentSearchHelper contentSearchHelper,
      CanvasSetupHelper canvasSetupHelper, GraphicalTakeOffHelper graphicalTakeOffHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      ProjectHelper projectHelper, ScenarioContext scenarioContext,
      Spinners spinners, CanvasAnnotationHelper canvasAnnotationHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _contentsearchPage = contentSearchPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeOffHelper = graphicalTakeOffHelper;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _waitHelper = waitHelper;
    }

    [Given(@"the estimator creates a project, estimate and uploads a drawing")]
    public void GivenTheEstimatorCreatesAProjectEstimateAndUploadsADrawing()
    {
      _commonHelper.CommonStepsTillTakeOffWithDrawings();
      _drawingsHelper.UploadAnyDrawing(canvasDrawing.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(canvasDrawing.singlePageDrawing);
      _drawingsHelper.ClickScaleDropdownSelectScale(0, scale.oneEighthToOne);
    }

    [Then(@"the Audit Trail contains the count based assembly")]
    public void ThenTheAuditTrailContainsTheCountBasedAssembly()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedAssembly, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail contains the count based Trade Service")]
    public void ThenTheAuditTrailContainsTheCountBasedTradeService()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedTradeService, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail contains the length based Trade Service")]
    public void ThenTheAuditTrailContainsTheLengthBasedTradeService()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthBasedTradeService, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail contains the length based assembly")]
    public void ThenTheAuditTrailContainsTheLengthBasedAssembly()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthBasedAssembly, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail contains the length and count based assembly")]
    public void ThenTheAuditTrailContainsTheLengthAndCountBasedAssembly()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthAndCountBasedAssembly, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the updated values for the count based Assembly item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheCountBasedAssemblyItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedAssemblyAfterUndo, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the updated values for the count based Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheUpdatedValuesForTheCountBasedTradeServiceItem()
    {
      _contentsearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _countBasedTradeServiceAfterUndo, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator cancels takeoff for a count based Assembly")]
    public void WhenTheEstimatorCancelsTakeOffForACountBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();

      SelectCountAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a count based Trade Service")]
    public void WhenTheEstimatorCancelsTakeOffForACountBasedTradeService()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();

      SelectCountAndCancelInCanvas();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator takeoff a count based assembly")]
    public void WhenTheEstimatorTakeOffACountBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();

      SelectCountAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a length based assembly")]
    public void WhenTheEstimatorTakeoffALengthBasedAssembly()
    {
      int[] xyCoords = { 85, 85, 200, 200 };
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();

      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      /*
      _contentsearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();*/

      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    [When(@"the estimator takeoff a length and count based assembly")]
    public void WhenTheEstimatorTakeoffALengthAndCountBasedAssembly()
    {
      int[] xyCoords = { 85, 85, 200, 200 };
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();

      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      /*
      _contentsearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();*/

      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    [When(@"the estimator cancels takeoff for a length and count based assembly")]
    public void WhenTheEstimatorCancelsTakeoffForALengthAndCountBasedAssembly()
    {
      int[] xyCoords = { 85, 85, 200, 200 };
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthAndCountBasedAssemblyContent.Source, _lengthAndCountBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();

      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");

      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "cancel");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a length based Trade Service")]
    public void WhenTheEstimatorCancelsTakeoffForALengthBasedTradeService()
    {
      int[] xyCoords = { 85, 85, 200, 200 };
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();

      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");

      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "cancel");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator cancels takeoff for a length based assembly")]
    public void WhenTheEstimatorCancelsTakeoffForALengthBasedAssembly()
    {
      int[] xyCoords = { 85, 85, 200, 200 };
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_lengthBasedAssemblyContent.Source, _lengthBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();

      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");

      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "cancel");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentsearchPage.ClickAuditTrailLink();
    }

    [When(@"the estimator takeoff a count based Trade Service")]
    public void WhenTheEstimatorTakeOffACountBasedTradeService()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();

      SelectCountAndCommitInCanvas();
    }

    [When(@"the estimator takeoff a length based Trade Service")]
    public void WhenTheEstimatorTakeoffALengthBasedTradeService()
    {
      int[] xyCoords = { 85, 85, 200, 200 };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      //_waitHelper.PowerNap("large");
      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_lengthBasedTradeServiceContent.Source, _lengthBasedTradeServiceContent.CatalogNumber);
      //_waitHelper.PowerNap("large");
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      /*_contentsearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();*/
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    [When(@"the estimator selects the count for a count based Assembly, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheCountForACountBasedAssemblyUndoOnceAndThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();

      SelectCountAndUndoThenCommitInCanvas();
    }

    [When(@"the estimator selects the count for a count based Trade Service, undo once and then takeoff")]
    public void WhenTheEstimatorSelectsTheCountForACountBasedTradeServiceUndoOnceAndThenTakeoff()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();

      SelectCountAndUndoThenCommitInCanvas();
    }

    private void SelectCountAndCancelInCanvas()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "cancel");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void SelectCountAndCommitInCanvas()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void SelectCountAndUndoThenCommitInCanvas()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "undo");
      _graphicalTakeOffHelper.RightClickMenuOptionsInTheCanvas(canvasCoordinates.xCoord, canvasCoordinates.yCoord, "commit");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
