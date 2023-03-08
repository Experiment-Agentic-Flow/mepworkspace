using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.ItemLibrary;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class ItemLibrary_Take_off_Steps
  {
    private AuditTrailPage _auditTrailPage;
    private ContentSearchHelper _contentSearchHelper;
    private EstimateHelper _estimateHelper;
    private EstimateHelper _estimateSetUp;
    private EstimatesPage _estimatesPage;
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemLibraryPage _itemLibraryPage;
    private ProjectHelper _projectHelper;

    private ItemLibrary _itemLibrary = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];

    Content naElecContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[5];

    private int index = 0;
    private string quantity = "  10  ";

    public string createEstimateName = "CreateEstimateName" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public string estimateId = "estimateId" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");

    public ItemLibrary_Take_off_Steps(AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, EstimateHelper estimateHelper, EstimatesPage estimatesPage, ItemLibraryHelper itemLibraryHelper, ItemLibraryPage itemLibraryPage, ProjectHelper projectHelper)
    {
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _estimateHelper = estimateHelper;
      _estimateSetUp = estimateHelper;
      _estimatesPage = estimatesPage;
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
      _projectHelper = projectHelper;
      _projectHelper = projectHelper;
    }

    [When(@"the estimator creates an item list after login")]
    public void WhenTheEstimatorCreatesAnItemListAfterLogin()
    {
      _itemLibraryHelper.DeleteAllItemListsAfterLogin();
      _itemLibraryHelper.CreateItemListAfterLogin(_itemLibrary.ItemListName);
    }

    [When(@"the estimator adds an item to the item list")]
    public void WhenTheEstimatorAddsAnItemToTheItemList()
    {
      _itemLibraryPage.DoubleClickItemListDisplayed();
      _itemLibraryPage.ClickCreateItemButton();
      _itemLibraryPage.EnterItemDescription(naElecContent.ItemDescription);
      _itemLibraryPage.EnterCatalogueNumber(naElecContent.CatalogNumber);
    }

    [When(@"the item is added to the item list")]
    public void WhenTheItemIsAddedToTheItemList()
    {
      _itemLibraryPage.ClickAddNewCustomItemButton();
      _projectHelper.NavigateToProjects();
    }

    [When(@"the estimator has created an estimate in a project")]
    public void WhenTheEstimatorHasCreatedAnEstimateInAProject()
    {
      _projectHelper.CreateProject("ProjectTest");
      _estimatesPage.IsEstimatesPageVisible();
      _estimateHelper.CreateEstimate(_estimateSetUp.ScenarioRegionIndustry, createEstimateName, estimateId, _estimateSetUp.Estimate.Status["draft"],
      _estimateSetUp.Estimate.BidDateTime, _estimateSetUp.Estimate.ContentLanguage["french"], _estimateSetUp.Estimate.LaborUnits["TrimbleLabor"],
      _estimateSetUp.Estimate.MeasurementUnits["ImperialUnit"]);
    }

    [When(@"the estimator selects for Item Library")]
    public void WhenTheEstimatorSelectsForItemLibrary()
    {
      // considered only for NA electric , for all regions - switch statements are required
      _contentSearchHelper.SearchForItemLibrary(naElecContent.Source, naElecContent.CatalogNumber);
    }

    [When(@"the estimator take off the item list")]
    public void WhenTheEstimatorTakeOffTheItemList()
    {
      _contentSearchHelper.TakeoffItemList(quantity);
    }

    [Then(@"the item list is displayed in the audit trail")]
    public void ThenTheItemListIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      Assert.Equal(naElecContent.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));

      Assert.Equal(naElecContent.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));

      _projectHelper.DeleteAllProjects();
    }


  }
}

