using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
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
  public class Favorites_TradeSevice_CustomAssembly_Steps
  {
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchHelper _contentSearchHelper;
    private CommonHelper _commonHelper;
    private CustomAssemblyHelper _customAssemblyHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;

    private string quantity = "  10  ";

    CustomItemsData countAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[4];
    Content count_Assembly = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[0];
    Content length_Assembly = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[1];
    Content length_Assembly_02 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[2];
    Content lncAssembly = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[4];
    Content naElecAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    public Favorites_TradeSevice_CustomAssembly_Steps(AuditTrailHelper auditTrailHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, CommonHelper commonHelper, CustomAssemblyHelper customAssemblyHelper, ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _commonHelper = commonHelper;
      _customAssemblyHelper = customAssemblyHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator choose to take off a count only Assembly and count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACountOnlyAssemblyAndCountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _contentSearchHelper.CommonStepsToSearchForAssemblies(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _contentSearchHelper.TakeoffCustomAssembly(naElecAssembliesContent, quantity, true);
    }

    [When(@"the estimator choose to take off a count only Assembly and length based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACountOnlyAssemblyAndLengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _contentSearchHelper.CommonStepsToSearchForAssemblies(count_Assembly.Source, count_Assembly.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _contentSearchHelper.TakeoffCustomAssembly(count_Assembly, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom Length only assembly and length based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLengthOnlyAssemblyAndLengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _contentSearchHelper.CommonStepsToSearchForAssemblies(length_Assembly.Source, length_Assembly.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _contentSearchHelper.TakeoffCustomAssembly(length_Assembly, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly and count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyAndCountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _contentSearchHelper.CommonStepsToSearchForAssemblies(length_Assembly_02.Source, length_Assembly_02.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _contentSearchHelper.TakeoffCustomAssembly(length_Assembly_02, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly with a count based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyWithACountBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _contentSearchHelper.CommonStepsToSearchForAssemblies(lncAssembly.Source, lncAssembly.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _contentSearchHelper.TakeoffCustomAssembly(lncAssembly, quantity, true);
    }

    [When(@"the estimator choose to take off a Custom LnC assembly with a length based Favorites item")]
    public void WhenTheEstimatorChooseToTakeOffACustomLnCAssemblyWithALengthBasedFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();

      _contentSearchHelper.CommonStepsToSearchForAssemblies(lncAssembly.Source, lncAssembly.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddFavoriteToCustomAssembly();

      _contentSearchHelper.TakeoffCustomAssembly(lncAssembly, quantity, true);
    }


    [Then(@"the Custom count only Assembly by adding a Count based Favorites item is displayed in the audit trail")]
    public void ThenTheCustomCountOnlyAssemblyByAddingACountBasedFavoritesItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, countAssembly, 0);

      _projectHelper.DeleteAllProjects();
    }

  }
}
