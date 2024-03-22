using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.NewItemLibrary;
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
    private AssertHelper _assertHelper;
    private int rowIndex = 0;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));
    private NewItemLibraryHelper _newItemLibraryHelper;

    public NewItemLibrarySteps(
      AssertHelper assertHelper,
     NewItemLibraryHelper newItemLibraryHelper
      )
    {
      _assertHelper = assertHelper;
      _newItemLibraryHelper = newItemLibraryHelper;
    }

    [Then(@"the item is created")]
    public void ThenTheItemIsCreated()
    {
      _assertHelper.AssertItemsGrid(itemlibraryData[9], rowIndex);
    }

    [When(@"the estimator choose to create an item in the list")]
    public void WhenTheEstimatorChooseToCreateAnItem()
    {
      _newItemLibraryHelper.CreateAnItem(itemlibraryData[9], rowIndex, toastMessageDataList[10]);
    }

    [When(@"the estimator choose to delete an item in the list")]
    public void WhenTheEstimatorChooseToDeleteAnItemInTheList()
    {
      WhenTheEstimatorChooseToCreateAnItem();
      _newItemLibraryHelper.DeleteAnItem("0", toastMessageDataList[11]);
    }
  }
}
