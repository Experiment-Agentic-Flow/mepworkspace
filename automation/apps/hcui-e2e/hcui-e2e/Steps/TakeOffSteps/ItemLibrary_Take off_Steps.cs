using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.Estimates;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.Estimates;
using hcui_e2e.Pages.ItemLibrary;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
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
    private CreateItemPage _createItemPage;
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemHelper _itemHelper;
    private ProjectHelper _projectHelper;

    private int index = 0;

    private ItemLibrary _itemLibrary = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[0];

    ItemLibrary naElecItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];

    public ItemLibrary_Take_off_Steps(AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, CreateItemPage createItemPage, EstimateHelper estimateHelper, EstimatesPage estimatesPage, ItemHelper itemHelper, ItemLibraryHelper itemLibraryHelper, ProjectHelper projectHelper)
    {
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _createItemPage = createItemPage;
      _itemLibraryHelper = itemLibraryHelper;
      _itemHelper = itemHelper;
      _projectHelper = projectHelper;
    }

    [Given(@"the estimator creates an item list after login")]
    public void GivenTheEstimatorCreatesAnItemListAfterLogin()
    {
      _itemLibraryHelper.DeleteAllFolders();
      _itemLibraryHelper.DeleteAllItemLists();
      _itemLibraryHelper.CreateItemList(_itemLibrary.ItemListName);
      _createItemPage.DoubleClickItemListDisplayed();
      _createItemPage.ClickCreateItemButton();
    }

    [Given(@"the estimator adds an item to the item list")]
    public void GivenTheEstimatorAddsAnItemToTheItemList()
    {
      _itemHelper.CreateItem(naElecItem);

    }

    [Given(@"the item is added to the item list")]
    public void GivenTheItemIsAddedToTheItemList()
    {
      _createItemPage.ClickAddNewCustomItemButton();
      _projectHelper.NavigateToProjects();
    }

    [When(@"the estimator selects for Item Library")]
    public void WhenTheEstimatorSelectsForItemLibrary()
    {

      _contentSearchHelper.SearchForItemLibrary(naElecItem.Source);
    }

    [Then(@"the item is displayed in the audit trail")]
    public void ThenTheItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      Assertions(naElecItem);

      _projectHelper.DeleteAllProjects();
    }


    #region private method
    private void Assertions(ItemLibrary region)
    {
      Assert.Equal(region.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));
      Assert.Equal(region.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
      Assert.Equal(region.Size, _auditTrailPage.ReturnTextForSize(index));
      Assert.Equal(region.CountQuantity, _auditTrailPage.ReturnTextForCount(index));
      Assert.Equal(region.Price, _auditTrailPage.ReturnTextForPrice(index));
      Assert.Equal(region.Labor, _auditTrailPage.ReturnTextForLaborHrs(index));
      Assert.Equal(region.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(index));
      Assert.Equal(region.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(index));
      Assert.Equal(region.Origin, _auditTrailPage.ReturnTextForOrigin(index));
      Assert.Equal(region.Source, _auditTrailPage.ReturnTextForSource(index));
      Assert.Equal(region.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(index));
      Assert.Equal(region.Drawing, _auditTrailPage.ReturnTextForDrawing(index));
      Assert.Equal(region.NetPrice, _auditTrailPage.ReturnTextForNetPrice(index));
      Assert.Equal(region.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
      Assert.Equal(region.TotalLaborHrs, _auditTrailPage.ReturnTextForTotalLaborHrs(index));

    }
    #endregion

  }
}


