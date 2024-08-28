using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Typicals;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TypicalsSteps
{
  [Binding]
  public class TypicalsSteps
  {
    private AuditTrailPage _auditTrailPage;
    private TypicalsHelper _typicalsHelper;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private AssertHelper _assertHelper;
    private Spinners _spinner;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private List<EstimateLineItemData> typicalsDataList = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Typicals.json"));

    public TypicalsSteps(AuditTrailPage auditTrailPage,ScenarioContext scenarioContext, ContentSearchPage contentSearchPage, ProjectHelper projectHelper, AssertHelper assertHelper,Spinners spinner,TypicalsHelper typicalsHelper)
    { 
      _auditTrailPage = auditTrailPage;
      _typicalsHelper = typicalsHelper;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _assertHelper = assertHelper;
      _spinner = spinner;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator creates a typical")]
    public void WhenTheEstimatorCreatesATypical()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _typicalsHelper.CreateTypical(2, typicalsDataList[0]);
    }

    [Then(@"created typical should be displayed in audit trail grid")]
    public void ThenCreatedTypicalShouldBeDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, typicalsDataList[0], 0);
      _projectHelper.DeleteAllProjects();
    }
  }
}
