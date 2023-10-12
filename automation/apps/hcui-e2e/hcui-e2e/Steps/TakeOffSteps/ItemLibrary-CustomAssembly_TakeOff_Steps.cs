using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomAssembly;
using hcui_e2e.Helpers.ItemLibrary;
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
  public class ItemLibrary_CustomAssembly_TakeOff_Steps
  {
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private EstimateLineItemData countAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[0];
    private EstimateLineItemData lengthAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[1];
    private EstimateLineItemData lncAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[2];
    private EstimateLineItemData lncAssembly_2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[3];
    private EstimateLineItemData lncAssembly_3 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[4];
    private EstimateLineItemData naElecAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private ContentSearchHelper _contentSearchHelper;
    private CustomAssemblyHelper _customAssemblyHelper;
    private EstimateLineItemData _customCountOnlyAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[14];
    private EstimateLineItemData _customCountOnlyAssembly02 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[3];
    private EstimateLineItemData _lengthOnlyAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[11];
    private EstimateLineItemData customLnCAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[0];
    private EstimateLineItemData customLnCAssembly_2 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[1];
    private EstimateLineItemData customLnCAssembly_3 = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[2];
    private EstimateLineItemData countItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private EstimateLineItemData lengthItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private string quantity = "10";

    public ItemLibrary_CustomAssembly_TakeOff_Steps(AssertHelper assertHelper, ScenarioContext scenarioContext, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, CustomAssemblyHelper customAssemblyHelper, ItemLibraryHelper itemLibraryHelper, ProjectHelper projectHelper)
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _customAssemblyHelper = customAssemblyHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Then(@"the Custom Count only assembly is displayed in the audit trail")]
    public void ThenTheCustomCountOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _customCountOnlyAssembly, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the custom length only Assembly is displayed in the audit trail")]
    public void ThenTheCustomLengthOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _lengthOnlyAssembly, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the Custom count only Assembly by adding a Count based Favorites item is displayed in the audit trail")]
    public void ThenTheCustomCountOnlyAssemblyByAddingACountBasedFavoritesItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _customCountOnlyAssembly02, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the Custom LnC assembly is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, customLnCAssembly, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the Custom LnC assembly that includes a count based item is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyThatIncludesACountBasedItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, customLnCAssembly_2, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the LnC assembly that converts to Custom LnC assembly is displayed in the audit trail")]
    [Then(@"the audit trail is displayed with the Custom LnC assembly")]
    public void ThenTheAuditTrailIsDisplayedWithTheCustomLnCAssembly()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, customLnCAssembly_3, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator choose to add and commit a count based item into the Assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitACountBasedItemIntoTheAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(countItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(naElecAssembliesContent, quantity, true);
    }

    [When(@"the estimator choose to add and commit a count based item into the Custom LnC assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitACountBasedItemIntoTheCustomLnCAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(lengthItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(lncAssembly_2, quantity, true);
    }

    [When(@"the estimator choose to add and commit a length based item into the Assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitALengthBasedItemIntoTheAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(lengthItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(countAssembly, quantity, true);
    }

    [When(@"the estimator choose to add and commit a length based item into the Custom assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitALengthBasedItemIntoTheCustomAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(countItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(lncAssembly_3, quantity, true);
    }

    [When(@"the estimator choose to add and commit a length based item into the custom length only Assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitALengthBasedItemIntoTheCustomLengthOnlyAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(countItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(lengthAssembly, quantity, true);
    }

    [When(@"the estimator choose to add and commit a length based item into the Custom LnC assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitALengthBasedItemIntoTheCustomLnCAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(lengthItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(lncAssembly, quantity, true);
    }
  }
}
