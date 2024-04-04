using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ItemLibrarySteps
{
  [Binding]
  public sealed class ItemLibrarySteps
  {
    private ItemLibraryHelper _itemLibraryHelper;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));

    public ItemLibrarySteps(
          ItemLibraryHelper itemLibraryHelper

      )
    {
      _itemLibraryHelper = itemLibraryHelper;
    }

    [Given(@"the estimator creates a count based item and length based item")]
    public void GivenTheEstimatorCreatesACountBasedItemAndLengthBasedItem()
    {
      _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[4], itemlibraryData[3], false, true);
    }

    [Given(@"the estimator creates a length based item and count based item")]
    public void GivenTheEstimatorCreatesALengthBasedItemAndCountBasedItem()
    {
      _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[3], itemlibraryData[4], true, false);
    }

    [Given(@"the estimator creates multiple count based items")]
    public void GivenTheEstimatorCreatesMultipleCountBasedItems()
    {
      _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[2], itemlibraryData[4]);
    }

    [Given(@"the estimator creates multiple length based items")]
    public void GivenTheEstimatorCreatesMultipleLengthBasedItems()
    {
      _itemLibraryHelper.CreateMultipleItemLists(itemlibraryData[0].ItemListName, itemlibraryData[5].ItemListName, itemlibraryData[3], itemlibraryData[6], true, true);
    }
  }
}
