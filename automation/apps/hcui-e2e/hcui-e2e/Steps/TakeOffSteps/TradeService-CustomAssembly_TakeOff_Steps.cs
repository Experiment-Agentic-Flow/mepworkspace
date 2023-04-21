using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomAssembly;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.TestData.CustomItems;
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
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchHelper _contentSearchHelper;
    private CustomAssemblyHelper _customAssemblyHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

    private string quantity = "  10  ";
    CustomItemsData countAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[4];
    CustomItemsData cusLnCAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[5];
    CustomItemsData cusLengthOnlyAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[6];
    Content count_Assembly = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[0];
    Content length_Assembly = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[1];
    Content naElecAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    Content naElecContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    Content naElecTradeServiceItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    public TradeService_CustomAssembly_TakeOff_Steps(AuditTrailHelper auditTrailHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, CustomAssemblyHelper customAssemblyHelper, ProjectHelper projectHelper, ScenarioContext scenarioContext)
  {
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _customAssemblyHelper = customAssemblyHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the  estimator choose to Take off a count based trade service item")]
    public void WhenTheEstimatorChooseToTakeOffACountBasedTradeServiceItem()
    {

      _contentSearchHelper.CommonStepsToSearchForAssemblies(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecContent.Source, naElecContent.CatalogNumber);

      _contentSearchHelper.TakeoffCustomAssembly(naElecAssembliesContent, quantity, true);
     
    }

    [When(@"the  estimator choose to Take off a length based trade service item")]
    public void WhenTheEstimatorChooseToTakeOffALengthBasedTradeServiceItem()
    {
      _contentSearchHelper.CommonStepsToSearchForAssemblies(count_Assembly.Source, count_Assembly.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecTradeServiceItem.Source, naElecTradeServiceItem.CatalogNumber);

      _contentSearchHelper.TakeoffCustomAssembly(count_Assembly, quantity, true);
    }

    [When(@"the  estimator choose to Take off a Custom Length only assembly")]
    public void WhenTheEstimatorChooseToTakeOffACustomLengthOnlyAssembly()
    {
      _contentSearchHelper.CommonStepsToSearchForAssemblies(length_Assembly.Source, length_Assembly.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddTradeServiceItemToCustomAssembly(naElecTradeServiceItem.Source, naElecTradeServiceItem.CatalogNumber);

      _contentSearchHelper.TakeoffCustomAssembly(length_Assembly, quantity, true);
    }


    [Then(@"the Custom count only Assembly by adding a Count based Trade Service item is displayed in the audit trail")]
    public void ThenTheCustomCountOnlyAssemblyByAddingACountBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, countAssembly, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom LnC assembly by adding a Length based Trade Service item is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyByAddingALengthBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, cusLnCAssembly, 0);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom Length only assembly by adding a Length based Trade Service item is displayed in the audit trail")]
    public void ThenTheCustomLengthOnlyAssemblyByAddingALengthBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, cusLengthOnlyAssembly, 0);

      _projectHelper.DeleteAllProjects();
    }



  }
}
