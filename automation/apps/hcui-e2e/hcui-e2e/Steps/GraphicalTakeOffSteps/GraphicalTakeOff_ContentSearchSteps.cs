using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.TestData.CustomItems;
using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.Canvas;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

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
    private Content _countBasedAssemblyContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private CustomItemsData _countBasedTradeService = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/GraphicalTakeOff/ContentSearch.json"))[1];
    private Content _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private DrawingsHelper _drawingsHelper;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private CanvasDrawings canvasDrawing = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];
    private DrawingScale scale = JsonConvert.DeserializeObject<List<DrawingScale>>(File.ReadAllText(@"TestData/Canvas/DrawingScale.json"))[0];
    private int[] xyCoords = { 85, 85, 200, 200 };

    public GraphicalTakeOff_ContentSearchSteps(AuditTrailPage auditTrailPage, AssertHelper assertHelper, ContentSearchPage contentSearchPage, Spinners spinners, CanvasAnnotationHelper canvasAnnotationHelper, ContentSearchHelper contentSearchHelper, CanvasSetupHelper canvasSetupHelper, CommonHelper commonHelper, DrawingsHelper drawingsHelper, GraphicalTakeOffPage graphicalTakeOffPage, ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _contentsearchPage = contentSearchPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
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

    [When(@"the estimator take off a count based assembly")]
    public void WhenTheEstimatorTakeOffACountBasedAssembly()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForAssemblyInGraphicalTakeOff(_countBasedAssemblyContent.Source, _countBasedAssemblyContent.SearchString);
      _contentSearchHelper.TakeOffAssemblyContentInGraphicalTakeOff();

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      CommitADrawing();
    }

    [When(@"the estimator take off a count based Trade Service")]
    public void WhenTheEstimatorTakeOffACountBasedTradeService()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();

      _contentSearchHelper.SearchForLibraryInGraphicalTakeOff(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
      _contentSearchHelper.TakeOffLibraryContentInGraphicalTakeOff();

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      CommitADrawing();
    }

    private void CommitADrawing()
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordRightClick(100, 100);
      _graphicalTakeOffPage.ClickCommitContextMenu();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
