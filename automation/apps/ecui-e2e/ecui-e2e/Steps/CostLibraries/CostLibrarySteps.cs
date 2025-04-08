using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Assist;
using Xunit;


namespace ecui_e2e.Steps.CostLibraries
{
  [Binding]
  public class CostLibrarySteps
  {

    private ScenarioContext _scenarioContext;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private CostLibrariesHelper _costLibrariesHelper;
    private ItemsPage _itemsPage;
    private CostsTab _costsTab;
    private Item _item;
    private Item _itemExpected;
    private NavigationMenuHelper _navigationMenuHelper;
    private CostLibrariesPage _costLibrariesPage;
    private WBSTab _wbsTab;
    private SpinnerContainerPage _spinnerContainerPage;
    private WaitHelper _waitHelper;


    public CostLibrarySteps(ScenarioContext scenarioContext,
      CostLibraryCreationWizardPage costLibraryCreationWizardPage, CostLibrariesHelper costLibrariesHelper, ItemsPage itemsPage,
      Item item, CostsTab costsTab, Item itemExpected,
      NavigationMenuHelper navigationMenuHelper, CostLibrariesPage costLibrariesPage,
       WBSTab wbsTab, SpinnerContainerPage spinnerContainerPage, WaitHelper waitHelper)
    {
      _scenarioContext = scenarioContext;
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _costLibrariesHelper = costLibrariesHelper;
      _itemsPage = itemsPage;
      _costsTab = costsTab;
      _item = item;
      _itemExpected = itemExpected;
      _navigationMenuHelper = navigationMenuHelper;
      _costLibrariesPage = costLibrariesPage;
      _wbsTab = wbsTab;
      _spinnerContainerPage = spinnerContainerPage;
      _waitHelper = waitHelper;
    }

    [When(@"the user clicks the create button in the cost library creation wizard")]
    public void WhenTheUserClicksTheCreateButtonInTheCostLibraryCreationWizard()
    {
      _costLibrariesHelper.CreateNewCostLibrary();
    }

    [Then(@"the cost library is created")]
    public void ThenTheCostLibraryIsCreated()
    {
      _scenarioContext["costLibraryName"] = _costLibraryCreationWizardPage.GetCostLibraryName();
      string actualName = _costLibraryCreationWizardPage.GetCostLibraryName();
      Assert.Equal(_scenarioContext["costLibraryName"], actualName);
      _costLibrariesHelper.DeleteCostLibrary();
    }

    [When(@"the cost library administrator initiates the creation of a new item")]
    public void WhenTheCostLibraryAdministratorInitiatesTheCreationOfANewItem()
    {
      _costLibrariesHelper.CreateNewCostLibrary();
    }

    [When(@"enters (.*) as the item code")]
    public void WhenEntersAsTheItemCode(string p0)
    {
      _costLibrariesHelper.AddAnItem(p0);
    }
    [When(@"enters ""([^""]*)"" as the item description")]
    public void WhenEntersAsTheItemDescription(string carpet)
    {
      _itemsPage.EnterItemDescription(0, carpet);
    }

    [When(@"selects ""([^""]*)"" as the cost type")]
    public void WhenSelectsAsTheCostType(string labor)
    {
      _itemsPage.SelectLaborCheckbox();
    }

    [When(@"selects ""([^""]*)"" as the unit of measure")]
    public void WhenSelectsAsTheUnitOfMeasure(string acre)
    {
      _itemsPage.SelectTakeoffUnitValue(acre);
    }

    [When(@"selects a valid formula from the ""([^""]*)"" dropdown")]
    public void WhenSelectsAValidFormulaFromTheDropdown(string formulaName)
    {
      _itemsPage.SelectFormulaName(formulaName);
    }

    [When(@"toggles the Taxable checkbox to ""([^""]*)""")]
    public void WhenTogglesTheTaxableCheckboxTo(string yes)
    {
      _itemsPage.SelectTaxable();
    }

    [When(@"populates the Costs tab with the following data:")]
    public void WhenPopulatesTheCostsTabWithTheFollowingData(Table table)
    {
      var cost = table.CreateInstance<Cost>();
      _costsTab.EnterProductivity(0, cost.Productivity);
      _costsTab.EnterRate(0, cost.Rate);
      cost.UnitCost = cost.Productivity * cost.Rate;
      _item.Costs = new Dictionary<string, Cost>();
      _item.Costs.Add(_costsTab.GetCostTypeLabel(0).ToString(), cost);
    }

    [When(@"wbs fields are selected")]
    public void WhenWbsFieldsAreSelected(Table table)
    {
      _wbsTab.ClickWBSTabHeader();
      _wbsTab.SelectWbsDivision();
    }

    [When(@"the image ""([^""]*)"" is uploaded")]
    public void WhenTheImageIsUploaded(string filePath)
    {
      _costLibrariesHelper.ClickMemoImageTab();
      _costLibrariesHelper.AddItemImage(filePath);
    }

    [Then(@"the item is persisted with the configured properties")]
    public void ThenTheItemIsPersistedWithTheConfiguredProperties()
    {
      Assert.Equal(_item, _itemExpected);
      _costLibrariesHelper.DeleteCostLibrary();
    }

    [When(@"clicking a cost library delete button")]
    public void WhenClickingACostLibraryDeleteButton()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationMenuHelper.ClickCostLibrariesLink();
      _costLibrariesPage.ClickCostLibraryMoreButton();
      _costLibrariesPage.ClickCostLibraryDeleteButton();
    }

    [When(@"entering the delete word")]
    public void WhenEnteringTheDeleteWord()
    {
      _costLibrariesPage.ConfirmDeleteCostLibrary();
    }

    [Then(@"the cost library name is not displayed")]
    public void ThenTheCostLibraryNameIsNotDisplayed()
    {
      _waitHelper.PowerNap("medium");
      Assert.True(_costLibrariesPage.IsGreenToastDisplayed());
      
    }

    [When(@"the user selects (.*) for the item to be deleted")]
    public void WhenTheUserSelectsForTheItemToBeDeleted(string p0)
    {
      _costLibrariesHelper.CreateCostLibraryAndAddItem(p0);
      _itemsPage.ClickCostLibraryBreadcrumb();
      _itemsPage.ClickMoreButton(0);
      _itemsPage.ClickMoreDelete(0);
    }

    [Then(@"the item is removed from the cost library")]
    public void ThenTheItemIsRemovedFromTheCostLibrary()
    {
      _waitHelper.PowerNap("small");
      Assert.True(_itemsPage.IsGreenMessageDisplayed());
      _costLibrariesHelper.DeleteCostLibrary();
    }

    [When(@"the user selects the (.*) to duplicate")]
    public void WhenTheUserSelectsTheToDuplicate(string p0)
    {
      _costLibrariesHelper.CreateCostLibraryAndAddItem(p0);
    }

    [When(@"the user clicks duplicate")]
    public void WhenTheUserClicksDuplicate()
    {
      _itemsPage.ClickCostLibraryBreadcrumb();
      _itemsPage.ClickMoreButton(0);
      _itemsPage.ClickMoreDuplicate(0);
      _itemsPage.EnterItemCode("112");
    }

    [Then(@"the item is duplicated in the cost library")]
    public void ThenTheItemIsDuplicatedInTheCostLibrary()
    {
      Assert.Equal(_item, _itemExpected);
      _costLibrariesHelper.DeleteCostLibrary();
    }
  
  }
}


