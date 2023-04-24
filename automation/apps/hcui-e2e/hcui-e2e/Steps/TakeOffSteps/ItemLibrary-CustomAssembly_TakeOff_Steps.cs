using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomAssembly;
using hcui_e2e.Helpers.ItemLibrary;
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
  public class ItemLibrary_CustomAssembly_TakeOff_Steps
  {
    private AuditTrailPage _auditTrailPage;
    private AuditTrailHelper _auditTrailHelper;
    private ContentSearchHelper _contentSearchHelper;
    private CustomAssemblyHelper _customAssemblyHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private string quantity = "10";

    CustomItemsData _customCountOnlyAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[7];
    CustomItemsData customLnCAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[0];
    CustomItemsData customLengthOnlyAssembly = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[1];
    CustomItemsData customLnCAssembly_2 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[2];
    CustomItemsData customLnCAssembly_3 = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/customAssembly/customAssembly.json"))[3];

    Content countAssembly = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[0];
    Content lengthAssembly = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[1];
    Content lncAssembly = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[2];
    Content lncAssembly_2 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[3];
    Content lncAssembly_3 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[4];
    Content naElecAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    ItemLibrary countItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    ItemLibrary lengthItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    public ItemLibrary_CustomAssembly_TakeOff_Steps(ScenarioContext scenarioContext, AuditTrailHelper auditTrailHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, CustomAssemblyHelper customAssemblyHelper, ItemLibraryHelper itemLibraryHelper, ProjectHelper projectHelper)
    {
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _customAssemblyHelper = customAssemblyHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [When(@"the estimator choose to add and commit a count based item into the Assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitACountBasedItemIntoTheAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(countItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(naElecAssembliesContent, quantity, true);
    }

    [When(@"the estimator choose to add and commit a length based item into the Assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitALengthBasedItemIntoTheAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(lengthItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(countAssembly, quantity, true);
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

    [When(@"the estimator choose to add and commit a length based item into the Custom assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitALengthBasedItemIntoTheCustomAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(countItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(lncAssembly_3, quantity, true);
    }

    [When(@"the estimator choose to add and commit a count based item into the Custom LnC assembly")]
    public void WhenTheEstimatorChooseToAddAndCommitACountBasedItemIntoTheCustomLnCAssembly()
    {
      _customAssemblyHelper.AddItemLibraryToCustomAssembly(lengthItem.Source);
      _contentSearchHelper.TakeoffCustomAssembly(lncAssembly_2, quantity, true);
    }


    [Then(@"the Custom Count only assembly is displayed in the audit trail")]
    public void ThenTheCustomCountOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, _customCountOnlyAssembly, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the Custom LnC assembly is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, customLnCAssembly, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the custom length only Assembly is displayed in the audit trail")]
    public void ThenTheCustomLengthOnlyAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, customLengthOnlyAssembly, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the Custom LnC assembly that includes a count based item is displayed in the audit trail")]
    public void ThenTheCustomLnCAssemblyThatIncludesACountBasedItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, customLnCAssembly_2, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the audit trail is displayed with the Custom LnC assembly")]
    public void ThenTheAuditTrailIsDisplayedWithTheCustomLnCAssembly()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, customLnCAssembly_3, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the LnC assembly that converts to Custom LnC assembly is displayed in the audit trail")]
    public void ThenTheLnCAssemblyThatConvertsToCustomLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, customLnCAssembly_3, 0);

      _projectHelper.DeleteAllProjects();

      _itemLibraryHelper.DeleteAllItemLists();
    }
  }
}
