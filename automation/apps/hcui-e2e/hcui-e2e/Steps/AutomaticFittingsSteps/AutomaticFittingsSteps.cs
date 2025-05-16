using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Closeout;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.GraphicalTakeOffHelper;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Helpers.Takeoff.EstimateItems;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Helpers.Typicals;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.GraphicalTakeOff;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Typicals;
using hcui_e2e.Pages.WBS;
using hcui_e2e.Steps.CloseoutSteps;
using hcui_e2e.Steps.TakeOffSteps;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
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
    public AutomaticFittingsSteps(ProjectHelper projectHelper, AssertHelper assertHelper, CommonHelper commonHelper, GraphicalTakeOffPage graphicalTakeOffPage, EstimateItemsHelper estimateItemsHelper, GraphicalTakeOffHelper graphicalTakeOffHelper, GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper)
    {
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _graphicalTakeOffPage = graphicalTakeOffPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
    }
    [Given("the estimator takeoff length item with bends")]
    public void GivenTheEstimatorTakeoffLengthItemWithBends()
    {
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemWithBends(_lengthBasedTradeService2.Source, _lengthBasedTradeService2.CatalogNumber);
    }

    [Then("the length item and bends should be displayed in the audit trail")]
    public void ThenTheLengthItemAndBendsShouldBeDisplayedInTheAuditTrail()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, automaticFittingsDataList[0], 0);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, automaticFittingsDataList[1], 1);
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, automaticFittingsDataList[2], 2);
      _graphicalTakeOffPage.MoveSplitGutterIconDown();
      _projectHelper.DeleteAllProjects();
    }

  }
}
