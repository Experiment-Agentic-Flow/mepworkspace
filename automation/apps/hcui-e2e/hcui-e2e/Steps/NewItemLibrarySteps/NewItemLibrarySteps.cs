using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.NewItemLibrary;
using hcui_e2e.Pages.NewItemLibrary;
using hcui_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.NewItemLibrarySteps
{
  [Binding]
  public class NewItemLibrarySteps
  {
    private AssertHelper _assertHelper;
    private NewItemLibraryHelper _newItemLibraryHelper;
    private NewItemsPage _newItemsPage;
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private int rowIndex = 0;
    private string rowIndexOfItem = "1";
    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    public NewItemLibrarySteps(
      AssertHelper assertHelper,
     NewItemLibraryHelper newItemLibraryHelper, NewItemsPage newItemsPage
      )
    {
      _assertHelper = assertHelper;
      _newItemLibraryHelper = newItemLibraryHelper;
      _newItemsPage = newItemsPage;
    }

    [Then(@"the item is created")]
    public void ThenTheItemIsCreated()
    {
      _assertHelper.AssertItemsGrid(itemlibraryData[9], rowIndex);
    }

    [Then(@"the item is deleted")]
    public void ThenTheItemIsDeleted()
    {
      Assert.Equal(itemlibraryData[10].NoData, _newItemsPage.NoItemsMessageValue());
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
      _newItemLibraryHelper.DeleteAnItem(rowIndexOfItem, toastMessageDataList[11]);
    }
  }
}
