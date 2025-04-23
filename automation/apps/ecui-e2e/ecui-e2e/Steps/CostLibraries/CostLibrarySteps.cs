using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.CostLibraries;
using ecui_e2e.TestData.Common;
using MEP.automation.core.Helpers;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using Xunit;


namespace ecui_e2e.Steps.CostLibraries
{
  [Binding]
  public class CostLibrarySteps
  {
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private CostLibrariesHelper _costLibrariesHelper;
    private Item _item;
    private Item _itemExpected;
    private ItemsPage _itemsPage;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private static List<CostLibraryItem> costLibraryItems = JsonConvert.DeserializeObject<List<CostLibraryItem>>(File.ReadAllText(@"TestData/Common/CostLibraryItem.json"));


    public CostLibrarySteps(CostLibrariesHelper costLibrariesHelper, CostLibrariesPage costLibrariesPage,
      CostLibraryCreationWizardPage costLibraryCreationWizardPage, Item item,
      Item itemExpected, ItemsPage itemsPage,
      ScenarioContext scenarioContext, WaitHelper waitHelper)
    {
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _costLibrariesHelper = costLibrariesHelper;
      _itemsPage = itemsPage;
      _item = item;
      _itemExpected = itemExpected;
      _scenarioContext = scenarioContext;
      _waitHelper = waitHelper;
    }

    [When(@"the user clicks the create button in the cost library creation wizard")]
    public void WhenTheUserClicksTheCreateButtonInTheCostLibraryCreationWizard()
    {
      _costLibrariesHelper.CreateNewCostLibrary();
    }

    [When(@"the estimator creates a cost library item")]
    public void WhenTheEstimatorCreatesACostLibraryItem()
    {
      _costLibrariesHelper.CreateCostLibraryAndAddItem(costLibraryItems);
    }

    [When(@"the user selects the code of the item to be deleted")]
    public void WhenTheUserSelectsTheCodeOfTheItemToBeDeleted()
    {
      _costLibrariesHelper.CommonStepsForDeleteOrDuplicateItem(costLibraryItems);
      _itemsPage.ClickMoreDelete(0);
      _waitHelper.PowerNap("small");
    }

    [When(@"the user clicks the item to duplicate")]
    public void WhenTheUserClicksTheItemToDuplicate()
    {
      _costLibrariesHelper.CommonStepsForDeleteOrDuplicateItem(costLibraryItems);
      _itemsPage.ClickMoreDuplicate(0);
      _itemsPage.EnterItemCode("112");
    }

    [Then(@"the cost library is created")]
    public void ThenTheCostLibraryIsCreated()
    {
      _scenarioContext["costLibraryName"] = _costLibraryCreationWizardPage.GetCostLibraryName();
      string actualName = _costLibraryCreationWizardPage.GetCostLibraryName();
      Assert.Equal(_scenarioContext["costLibraryName"], actualName);
    }

    [Then(@"the item is persisted with the configured properties")]
    public void ThenTheItemIsPersistedWithTheConfiguredProperties()
    {
      Assert.Equal(_item, _itemExpected);
    }

    [Then(@"the item is removed from the cost library")]
    public void ThenTheItemIsRemovedFromTheCostLibrary()
    {
      _waitHelper.PowerNap("small");
      Assert.True(_itemsPage.IsGreenMessageDisplayed());
    }

    [Then(@"the item is duplicated in the cost library")]
    public void ThenTheItemIsDuplicatedInTheCostLibrary()
    {
      Assert.Equal(_item, _itemExpected);
    }
  }
}


