using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomAssembly;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.EstimateAssemblies;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class TradeService_CustomAssembly_TakeOff_Steps
  {
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchHelper _contentSearchHelper;
    private CustomAssemblyHelper _customAssemblyHelper;
    private TakeoffAssembliesHelper _takeoffAssembliesHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private TakeoffEstimateAssembliesHelper _takeoffEstimateAssembliesHelper;

    private EstimateLineItemData count_Assembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[5];
    private EstimateLineItemData countAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[3];
    private EstimateLineItemData cusLengthOnlyAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[5];
    private EstimateLineItemData cusLnCAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[4];
    private EstimateLineItemData cusLnCAssembly_02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[6];
    private EstimateLineItemData cusLnCAssembly_03 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[2];
    private EstimateLineItemData cusLnCAssembly_04 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[7];
    private EstimateLineItemData cusLnCAssembly_05 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[8];
    private EstimateLineItemData cusLengthOnlyAssembly_02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[9];
    private EstimateLineItemData cusLnCAssembly_06 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[10];
    private EstimateLineItemData _lengthAndCountAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[12];
    private EstimateLineItemData _lengthAndCountAssembly02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[13];
    private EstimateLineItemData length_Assembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[1];
    private EstimateLineItemData length_Assembly_02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[2];
    private EstimateLineItemData lncAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[4];
    private EstimateLineItemData naElecAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData naElecContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private EstimateLineItemData naElecTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private string quantity = "  10  ";

    public TradeService_CustomAssembly_TakeOff_Steps(AssertHelper assertHelper,
      TakeoffAssembliesHelper takeoffAssembliesHelper,
      AuditTrailPage auditTrailPage, TakeoffEstimateAssembliesHelper takeoffEstimateAssembliesHelper, ContentSearchHelper contentSearchHelper, CustomAssemblyHelper customAssemblyHelper, ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _customAssemblyHelper = customAssemblyHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _takeoffEstimateAssembliesHelper = takeoffEstimateAssembliesHelper;
      _takeoffAssembliesHelper = takeoffAssembliesHelper;
    }

    [Then(@"the Custom count only Assembly by adding a Count based Trade Service item is displayed in the audit trail")]
    public void ThenTheCustomCountOnlyAssemblyByAddingACountBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, countAssembly, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom LnC Assembly by adding a length based Favorites item is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyByAddingALengthBasedFavoritesItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, cusLnCAssembly, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom Length only assembly by adding a Length based Favorites item is displayed in the audit trail")]
    public void ThenTheCustomLengthOnlyAssemblyByAddingALengthBasedFavoritesItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, cusLengthOnlyAssembly, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit trail is displayed with the custom length only Assembly")]
    public void ThenTheCustomLengthOnlyAssemblyByAddingALengthBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, cusLengthOnlyAssembly_02, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom LnC assembly by adding a Count based Favorites item is displayed in the audit trail")]
    [Then(@"the Custom LnC assembly by adding a Count based Trade Service is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyByAddingACountBasedTradeServiceIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, cusLnCAssembly_02, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom LnC assembly by adding a length based Trade Service is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyByAddingALengthBasedTradeServiceIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, cusLnCAssembly_06, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom LnC assembly by adding a Length based Trade Service item is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyByAddingALengthBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, cusLnCAssembly_05, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom LnC assembly with a count based Favorites item is displayed in the audit trail")]
    [Then(@"the Custom LnC assembly from a LnC assembly is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyFromALnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, cusLnCAssembly_03, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the length and count Assembly")]
    public void ThenTheAuditTrailGridContainsTheLengthAndCountAssembly()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthAndCountAssembly, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the custom length and count Assembly")]
    public void ThenTheAuditTrailGridContainsTheCustomLengthAndCountAssembly()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthAndCountAssembly02, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom LnC assembly with a length based Favorites item is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyWithALengthBasedFavoritesItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, cusLnCAssembly_04, 0);

      _projectHelper.DeleteAllProjects();
    }

    [When(@"the  estimator choose to Take off a Custom count only Assembly")]
    public void WhenTheEstimatorChooseToTakeOffACustomCountOnlyAssembly()
    {
      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecContent.Source, naElecContent.CatalogNumber);

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(naElecAssembliesContent, quantity, true);
    }

    [When(@"the  estimator choose to Take off a Custom Length only assembly")]
    public void WhenTheEstimatorChooseToTakeOffACustomLengthOnlyAssembly()
    {
      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(length_Assembly.Source, length_Assembly.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecTradeServiceItem.Source, naElecTradeServiceItem.CatalogNumber);

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(length_Assembly, quantity, true);
    }

    [When(@"the  estimator choose to Take off a Custom LnC assembly")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssembly()
    {
      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(count_Assembly.Source, count_Assembly.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecTradeServiceItem.Source, naElecTradeServiceItem.CatalogNumber);

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(count_Assembly, quantity, true);
    }

    [When(@"the  estimator choose to Take off a Custom LnC assembly by adding a Count based Trade Service")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyByAddingACountBasedTradeService()
    {
      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(length_Assembly_02.Source, length_Assembly_02.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecContent.Source, naElecContent.CatalogNumber);

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(length_Assembly_02, quantity, true);
    }

    [When(@"the  estimator choose to Take off a Custom LnC assembly by adding a length based Trade Service")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyByAddingALengthBasedTradeService()
    {
      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(lncAssembly.Source, lncAssembly.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecTradeServiceItem.Source, naElecTradeServiceItem.CatalogNumber);

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(lncAssembly, quantity, true);
    }

    [When(@"the  estimator choose to Take off a Custom LnC assembly from a LnC assembly")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyFromALnCAssembly()
    {
      _takeoffAssembliesHelper.CommonStepsToSearchForAssemblies(lncAssembly.Source, lncAssembly.SearchString);

      _takeoffAssembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecContent.Source, naElecContent.CatalogNumber);

      _takeoffEstimateAssembliesHelper.TakeoffCustomAssembly(lncAssembly, quantity, true);
    }
  }
}
