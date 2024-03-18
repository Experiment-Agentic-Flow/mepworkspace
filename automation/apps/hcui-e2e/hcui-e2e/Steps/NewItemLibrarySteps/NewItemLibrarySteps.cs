using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.Pages.NewFavoritesLists;
using hcui_e2e.Pages.NewItemLibrary;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.NewItemLibrarySteps
{
  [Binding]
  public class NewItemLibrarySteps
  {
    private CommonHelper _commonHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemLibraryPage _itemLibraryPage;
    private NewItemsPage _newItemsPage;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));

    public NewItemLibrarySteps(
      CommonHelper commonHelper, NewItemsPage newItemsPage, ItemLibraryHelper itemLibraryHelper,
      ItemLibraryPage itemLibraryPage
      )
    {
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
      _newItemsPage = newItemsPage;
    }

    [When(@"the estimator choose to create an item")]
    public void WhenTheEstimatorChooseToCreateAnItem()
    {
      _newItemsPage.ClickItemDisplayed(0);
      _newItemsPage.IsCreateItemButtonVisible();
      _newItemsPage.ClickCreateItemButton();
    }

    [Then(@"the item is created")]
    public void ThenTheItemIsCreated()
    {
      throw new PendingStepException();
    }
  }
}
