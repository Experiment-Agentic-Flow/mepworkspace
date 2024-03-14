using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.ItemLibrary;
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
    private ItemsPage _itemsPage;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));

    public NewItemLibrarySteps(
      CommonHelper commonHelper, ItemsPage itemsPage, ItemLibraryHelper itemLibraryHelper,
      ItemLibraryPage itemLibraryPage
      )
    {
      _commonHelper = commonHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _itemLibraryPage = itemLibraryPage;
      _itemsPage = itemsPage;
    }

    [When(@"the estimator choose to create an item")]
    public void WhenTheEstimatorChooseToCreateAnItem()
    {
      throw new PendingStepException();
    }

    [Then(@"the item is created")]
    public void ThenTheItemIsCreated()
    {
      throw new PendingStepException();
    }
  }
}
