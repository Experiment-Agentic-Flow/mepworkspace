using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.TestData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.AutomaticFittingsSteps
{
  [Binding]
  public class AutomaticFittingsSteps
  {
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private CommonHelper _commonHelper;
    private AssertHelper _assertHelper;
    private GraphicalTakeOffPage _graphicalTakeOffPage;
    private ProjectHelper _projectHelper;
    private EstimateLineItemData _lengthBasedTradeService2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[75];
    private string _scenarioRegionIndustry;
    private List<EstimateLineItemData> automaticFittingsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/AutomaticFittings.json"));
    private ContentSearchPage _contentSearchPage;
    private AuditTrailPage _auditTrailPage;
    private int[] xyCoords = { 0, 0, 348, 0 };

    public AutomaticFittingsSteps(ProjectHelper projectHelper, AssertHelper assertHelper, CommonHelper commonHelper, GraphicalTakeOffPage graphicalTakeOffPage, EstimateItemsHelper estimateItemsHelper, GraphicalTakeOffHelper graphicalTakeOffHelper, GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, ContentSearchPage contentSearchPage, AuditTrailPage auditTrailPage)
    {
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _contentSearchPage = contentSearchPage;
      _auditTrailPage = auditTrailPage;
    }
    [When("the estimator takeoff length item with bends")]
    public void GivenTheEstimatorTakeoffLengthItemWithBends()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemWithBends(_lengthBasedTradeService2.Source, _lengthBasedTradeService2.CatalogNumber);
    }

    [Then("the length item and bends should be displayed in the audit trail")]
    public void ThenTheLengthItemAndBendsShouldBeDisplayedInTheAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _graphicalTakeOffPage.MoveSplitGutterIcon();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, automaticFittingsDataList[0], 0, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, automaticFittingsDataList[1], 1, typicalGraphical: true);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, automaticFittingsDataList[2], 2, typicalGraphical: true);
      _graphicalTakeOffPage.MoveSplitGutterIconDown();
      _projectHelper.DeleteAllProjects();
    }

  }
}
