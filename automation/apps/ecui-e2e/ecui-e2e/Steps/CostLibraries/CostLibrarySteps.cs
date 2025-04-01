using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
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


    public CostLibrarySteps(ScenarioContext scenarioContext,
      CostLibraryCreationWizardPage costLibraryCreationWizardPage, CostLibrariesHelper costLibrariesHelper, ItemsPage itemsPage,
      Item item, CostsTab costsTab, Item itemExpected,
      NavigationMenuHelper navigationMenuHelper, CostLibrariesPage costLibrariesPage,
       WBSTab wbsTab, SpinnerContainerPage spinnerContainerPage)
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
      Assert.False(_costLibrariesPage.IsGreenToastDisplayed());
    }

    [When(@"the user selects the item to delete")]
    public void WhenTheUserSelectsTheItemToDelete()
    {
      FirstStepsToDeleteOrDuplicateItem();
      _itemsPage.ClickMoreDelete(0);
    }

    [Then(@"the item is removed from the cost library")]
    public void ThenTheItemIsRemovedFromTheCostLibrary()
    {
      Assert.True(_itemsPage.IsGreenMessageDisplayed());
    }

    [When(@"the user selects the item to duplicate")]
    public void WhenTheUserSelectsTheItemToDuplicate()
    {
      FirstStepsToDeleteOrDuplicateItem();
      _itemsPage.ClickMoreDuplicate(0);
    }

    [When(@"the user enters a new (.*)")]
    public void WhenTheUserEntersANew(int p0)
    {
      _itemsPage.EnterItemCodeForUndefinedRow(p0.ToString());
    }

    [Then(@"the item is duplicated in the cost library")]
    public void ThenTheItemIsDuplicatedInTheCostLibrary()
    {
      Assert.Equal(_item, _itemExpected);
    }
    private void FirstStepsToDeleteOrDuplicateItem()
    {
      _navigationMenuHelper.ClickCostLibrariesLink();
      _costLibrariesPage.ClickCostLibraryName(1);
      _itemsPage.ClickMoreButton(0);
    }
  }
}


