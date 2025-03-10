using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;


namespace ecui_e2e.Steps.CostLibraries
{
  [Binding]
  public sealed class ItemRowContainerStepDefinitions
  {
    private CostLibrariesHelper _costLibrariesHelper;
    private LibraryHeaderPage _libraryHeaderPage;
    private ItemsPage _itemsPage;
    private ActionsHelper _actionsHelper;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private UnitsComboBoxPage _unitsComboBoxPage;
    private FormulaComboBoxPage _formulaComboBoxPage;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private CostTypeMultiSelectComboBoxPage _costTypeMultiSelectComboBoxPage;
    private CostsTab _costsTab;
    private Item _item;
    private Item _itemExpected;
    private Cost _costAfterPageRefresh;
    private WBSTab _wbsTab;
    private MemoImageTab _memoImageTab;
    private BreadcrumbsPage _breadcrumbsPage;
    private FeatureContext _featureContext;
    private ScenarioContext _scenarioContext;
    private SpinnerContainerPage _spinnerContainerPage;
    private SnackbarPage _snackbarPage;

    public ItemRowContainerStepDefinitions(CostLibrariesHelper costLibrariesHelper, ActionsHelper actionsHelper,
      LibraryHeaderPage libraryHeaderPage, ItemsPage itemsPage, RandomGeneratorHelper randomGeneratorHelper,
      Item item, UnitsComboBoxPage unitsComboBoxPage, FormulaComboBoxPage formulaComboBoxPage,
      WebDriverManager webDriverManager, WaitHelper waitHelper, CostTypeMultiSelectComboBoxPage costTypeMultiSelectComboBoxPage,
      CostsTab costsTab, WBSTab wbsTab, MemoImageTab memoImageTab, Item itemExpected, Cost costAfterPageRefresh,
      BreadcrumbsPage breadcrumbsPage, FeatureContext featureContext, ScenarioContext scenarioContext, SpinnerContainerPage spinnerContainerPage,
      SnackbarPage snackbarPage)
    {
      _costLibrariesHelper = costLibrariesHelper;
      _actionsHelper = actionsHelper;
      _libraryHeaderPage = libraryHeaderPage;
      _itemsPage = itemsPage;
      _randomGeneratorHelper = randomGeneratorHelper;
      _unitsComboBoxPage = unitsComboBoxPage;
      _formulaComboBoxPage = formulaComboBoxPage;
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
      _costTypeMultiSelectComboBoxPage = costTypeMultiSelectComboBoxPage;
      _costsTab = costsTab;
      _item = item;
      _costAfterPageRefresh = costAfterPageRefresh;
      _wbsTab = wbsTab;
      _memoImageTab = memoImageTab;
      _itemExpected = itemExpected;
      _breadcrumbsPage = breadcrumbsPage;
      _featureContext = featureContext;
      _scenarioContext = scenarioContext;
      _spinnerContainerPage = spinnerContainerPage;
      _snackbarPage = snackbarPage;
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

    [When(@"enters Carpet as the item description")]
    public void WhenEntersCarpetAsTheItemDescription()
    {
      _itemsPage.EnterItemDescription(0, "Carpet");
    }

    [When(@"selects Labor as the cost type")]
    public void WhenSelectsLaborAsTheCostType()
    {
      _costLibrariesHelper.SelectCostType("Labor");
    }

    [When(@"selects sqft as the unit of measure")]
    public void WhenSelectsSqftAsTheUnitOfMeasure()
    {
      //_costLibrariesHelper.SelectUnitOfMeasure("sqft");
      _itemsPage.ClickTakeoffUnit(0);
    }

    [When(@"selects a valid formula from the ""([^""]*)"" dropdown")]
    public void WhenSelectsAValidFormulaFromTheDropdown(string formula)
    {
      throw new PendingStepException();
    }

    [When(@"toggles the Taxable checkbox to enabled")]
    public void WhenTogglesTheTaxableCheckboxToEnabled()
    {
      throw new PendingStepException();
    }

   

    [When(@"populates the ""([^""]*)"" tab with the following data:")]
    public void WhenPopulatesTheTabWithTheFollowingData(string costs, Table table)
    {
      throw new PendingStepException();
    }

    [When(@"adds a new WBS entry with the hierarchy BNi and (.*) levels")]
    public void WhenAddsANewWBSEntryWithTheHierarchyBNiAndLevels(int p0)
    {
      throw new PendingStepException();
    }

    [When(@"assigns the new item to the BNi WBS hierarchy")]
    public void WhenAssignsTheNewItemToTheBNiWBSHierarchy()
    {
      throw new PendingStepException();
    }

    [When(@"enters Test memo as the item memo")]
    public void WhenEntersTestMemoAsTheItemMemo()
    {
      throw new PendingStepException();
    }

    [When(@"uploads the image TestData/Images/apple\.jpg as the item's image")]
    public void WhenUploadsTheImageTestDataImagesApple_JpgAsTheItemsImage()
    {
      throw new PendingStepException();
    }

    [When(@"the cost library administrator refreshes the Cost Library page")]
    public void WhenTheCostLibraryAdministratorRefreshesTheCostLibraryPage()
    {
      throw new PendingStepException();
    }

    [Then(@"the item (.*) is persisted with the configured properties")]
    public void ThenTheItemIsPersistedWithTheConfiguredProperties(int p0)
    {
      throw new PendingStepException();
    }


    //  [Given(@"the cost library admin has created a cost library")]
    //  public void GivenTheCostLibraryAdminHasCreatedACostLibrary()
    //  {
    //    string currentUrl = _actionsHelper.GetUrl();
    //    if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries")
    //    {
    //      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries");
    //      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    //    }
    //    _costLibrariesHelper.CreateNewCostLibrary();
    //  }

    //  [Given(@"the cost library admin clicked the \+Add button")]
    //  public void GivenTheCostLibraryAdminClickedTheAddButton()
    //  {
    //    _itemsPage.ClickAddButton();
    //  }

    //  [Given(@"entered the code as ""([^""]*)"" for new item")]
    //  public void GivenEnteredTheCodeForNewItem(string code)
    //  {
    //    _item.Code = code;
    //    _itemsPage.EnterItemCodeForUndefinedRow(_item.Code);
    //  }

    //  [When(@"presses the tab key")]
    //  [When(@"the admin hits the tab key")]
    //  public void WhenTheAdminHitsTheTabKey()
    //  {
    //    _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    //  }

    //  [Then(@"""([^""]*)"" notification should appear on the snackbar")]
    //  public void ThenNotificationShouldAppearOnTheSnackbar(string notification)
    //  {
    //    if (_scenarioContext.ScenarioInfo.Title == "Delete a cost library item")
    //    {
    //      string modifiedNotification = notification.Insert(5, $"\"{_item.Code}\" ");
    //      Assert.Equal(modifiedNotification, _snackbarPage.GetSnackbarText());
    //    }
    //    else
    //    {
    //      Assert.Equal(notification, _snackbarPage.GetSnackbarText());
    //    }
    //    _snackbarPage.WaitForSnackbarToBeInvisible();
    //  }

    //  [Given(@"the cost library admin has added a new item to the cost library")]
    //  public void GivenTheCostLibraryAdminHasAddedANewItemToTheCostLibrary()
    //  {
    //    _item.Code = _randomGeneratorHelper.RandomString(5);
    //    _costLibrariesHelper.AddAnItem(_item.Code);
    //  }

    //  [Given(@"entered the item description as ""([^""]*)""")]
    //  public void GivenEnteredTheItemDescriptionAs(string description)
    //  {
    //    _item.Description = description;
    //    _itemsPage.EnterItemDescription(0, _item.Description);
    //  }

    //  [Given(@"entered the item description")]
    //  public void GivenEnteredTheDescription(Table table)
    //  {
    //    var obj = table.CreateInstance<(int itemRowIndex, string description)>();
    //    _item.Description = obj.description;
    //    _itemsPage.EnterItemDescription(obj.itemRowIndex, _item.Description);
    //  }

    //  [Given(@"selected a unit of ""([^""]*)""")]
    //  public void GivenSelectedAUnitOf(string unitName)
    //  {
    //    _item.TakeoffUnit = unitName;
    //    _unitsComboBoxPage.SelectAUnit(0, unitName);
    //  }

    //  [Given(@"selected a unit")]
    //  public void GivenSelectedAUnit(Table table)
    //  {
    //    var obj = table.CreateInstance<(int unitComboIndex, string unitName)>();
    //    _item.TakeoffUnit = obj.unitName;
    //    _unitsComboBoxPage.SelectAUnit(obj.unitComboIndex, obj.unitName);
    //  }

    //  [Given(@"a formula was selected from the formula combo box")]
    //  public void GivenAFormulaWasSelectedFromTheFormulaComboBox()
    //  {
    //    _formulaComboBoxPage.ClickFormulaComboInput(0);
    //    _item.FormulaName = _webDriverManager.WebDriver.SwitchTo().ActiveElement().Text;
    //    _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.ArrowDown + Keys.Enter);
    //  }

    //  [Given(@"checked the taxable box")]
    //  public void GivenCheckedTheTaxableBox()
    //  {
    //    if (!_itemsPage.IsItemTaxable(0))
    //    {
    //      _itemsPage.ClickTaxableCheckBox(0);
    //    }
    //    _item.IsTaxable = _itemsPage.IsItemTaxable(0);
    //  }

    //  [Given(@"a cost type was selected from the cost types combo box")]
    //  public void GivenACostTypeWasSelectedFromTheCostTypesComboBox()
    //  {
    //    _costTypeMultiSelectComboBoxPage.ClickCostTypeCombobox(0);
    //    _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.ArrowDown + Keys.Enter);
    //  }

    //  [Given(@"the following cost information were entered in the costs tab of the item row")]
    //  public void GivenTheFollowingCostInformationWereEnteredInTheCostsTabOfTheItemRow(Table table)
    //  {
    //    var cost = table.CreateInstance<Cost>();
    //    _costsTab.EnterProductivity(0, cost.Productivity);
    //    _costsTab.EnterRate(0, cost.Rate);
    //    cost.UnitCost = cost.Productivity * cost.Rate;
    //    _item.Costs = new Dictionary<string, Cost>();
    //    _item.Costs.Add(_costsTab.GetCostTypeLabel(0).ToString(), cost);
    //  }

    //  [Given(@"""([^""]*)"" WBS was added to the cost library")]
    //  public void GivenWBSWasAddedToTheCostLibrary(string wbsHierarchyName)
    //  {
    //    _scenarioContext["wbsHierarchyName"] = wbsHierarchyName;
    //    if (!_libraryHeaderPage.GetWBSChipTexts().Contains(wbsHierarchyName))
    //    {
    //      _libraryHeaderPage.AddWBS(wbsHierarchyName);
    //    }
    //  }

    //  [Given(@"the item has been assigned to the following WBS")]
    //  public void GivenTheItemHasBeenAssignedToTheFollowingWBS(Table table)
    //  {
    //    var wbs = table.CreateInstance<(string wbsHierarchyName, int numberOfLevels)>();
    //    _wbsTab.ClickWBSTabHeader();
    //    _wbsTab.ClickWBSTypeDropdown(wbs.wbsHierarchyName, wbs.numberOfLevels - 1);
    //    _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.ArrowDown + Keys.Enter);
    //    _item.WorkBreakDowns = new Dictionary<string, string>();
    //    _item.WorkBreakDowns.Add(wbs.wbsHierarchyName, _wbsTab.GetSelectedWBSHierarchy(wbs.wbsHierarchyName).Last());
    //  }

    //  [Given(@"a memo was added")]
    //  public void GivenAMemoWasAdded()
    //  {
    //    if (!_memoImageTab.IsMemoTabActive())
    //    {
    //      _costLibrariesHelper.ClickMemoImageTab();
    //    }
    //    _item.Memo = _randomGeneratorHelper.RandomString(5);
    //    _memoImageTab.AddAMemo(_item.Memo);
    //    WhenTheAdminHitsTheTabKey();
    //  }

    //  [Given(@"an item image ""([^""]*)"" was uploaded")]
    //  public void GivenAnItemImageWasUploaded(string filePath)
    //  {
    //    if (!_memoImageTab.IsMemoTabActive())
    //    {
    //      _costLibrariesHelper.ClickMemoImageTab();
    //    }
    //    if (_memoImageTab.IsRemoveOptionDisplayed())
    //    {
    //      _memoImageTab.ClickRemove();
    //    }
    //    _costLibrariesHelper.AddItemImage(filePath);
    //    _item.ImageName = _memoImageTab.GetFileName();
    //  }

    //  [When(@"the cost library admin refreshes the page")]
    //  public void WhenTheCostLibraryAdminRefreshesThePage()
    //  {
    //    _webDriverManager.WebDriver.Navigate().Refresh();
    //  }

    //  [Then(@"the item must be saved with the changes made")]
    //  public void ThenTheItemMustBeSavedWithTheChangesMade()
    //  {
    //    GetItemHelper();
    //    Assert.Equal(_item, _itemExpected);
    //  }

    //  [Given(@"The cost library administrator added an item with the following details")]
    //  public void GivenTheCostLibraryAdministratorAddedAnItemWithTheFollowingDetails(Table table)
    //  {
    //    var itemInfo = table.CreateInstance<(string itemDescription, string unit, string productivity, string rate, string wbsHierarchyName, string noOfLevels, string filePath)>();
    //    GivenTheCostLibraryAdminHasAddedANewItemToTheCostLibrary();
    //    GivenEnteredTheItemDescriptionAs(itemInfo.itemDescription);
    //    GivenSelectedAUnitOf(itemInfo.unit);
    //    GivenAFormulaWasSelectedFromTheFormulaComboBox();
    //    GivenCheckedTheTaxableBox();
    //    GivenACostTypeWasSelectedFromTheCostTypesComboBox();
    //    string[] costInfoHeader = { "Productivity", "Rate" };
    //    string[] costInfoRow = { itemInfo.productivity, itemInfo.rate };
    //    var t1 = new Table(costInfoHeader);
    //    t1.AddRow(costInfoRow);
    //    GivenTheFollowingCostInformationWereEnteredInTheCostsTabOfTheItemRow(t1);
    //    GivenWBSWasAddedToTheCostLibrary(itemInfo.wbsHierarchyName);
    //    string[] wbsInfoHeader = { "WBS Hierarchy Name", "No of Levels" };
    //    string[] wbsInfoRow = { itemInfo.wbsHierarchyName, itemInfo.noOfLevels };
    //    var t2 = new Table(wbsInfoHeader);
    //    t2.AddRow(wbsInfoRow);
    //    GivenTheItemHasBeenAssignedToTheFollowingWBS(t2);
    //    GivenAMemoWasAdded();
    //    GivenAnItemImageWasUploaded(itemInfo.filePath);
    //  }

    //  [Given(@"clicked the item more button")]
    //  public void GivenClickedTheItemMoreButton()
    //  {
    //    _itemsPage.ClickMoreButton(0);
    //  }

    //  [Given(@"selected the duplicate option from the item more menu")]
    //  public void GivenSelectedTheDuplicateOptionFromTheItemMoreMenu()
    //  {
    //    _itemsPage.ClickMoreDuplicate(0);
    //  }

    //  [Then(@"the item should be duplicated")]
    //  public void ThenTheItemShouldBeDuplicated()
    //  {
    //    _snackbarPage.WaitForSnackbarToBeVisible();
    //    _snackbarPage.WaitForSnackbarToBeInvisible();
    //    GetItemHelper(1);
    //    Assert.Equal(_item, _itemExpected);
    //  }

    //  [Given(@"selected the delete option from the item more menu")]
    //  [When(@"selected the delete option from the item more menu")]
    //  public void WhenSelectedTheDeleteOptionFromTheItemMoreMenu()
    //  {
    //    _itemsPage.ClickMoreDelete(0);
    //    _snackbarPage.WaitForSnackbarToBeVisible();
    //  }

    //  [Then(@"the item should be deleted")]
    //  public void ThenTheItemShouldBeDeleted()
    //  {
    //    Assert.True(_itemsPage.AreThereAnyItems());
    //  }

    //  [When(@"hits the undo button on the snackbar")]
    //  public void WhenHitsTheUndoButtonOnTheSnackbar()
    //  {
    //    _snackbarPage.ClickSnackbarUndo();
    //    _itemsPage.WaitUntilItemRowCountChanges(0);
    //  }

    //  [Then(@"the item should be restored")]
    //  public void ThenTheItemShouldBeRestored()
    //  {
    //    GetItemHelper();
    //    Assert.Equal(_item, _itemExpected);
    //  }

    //  public void GetItemHelper(int index = 0)
    //  {
    //    if (_scenarioContext.ScenarioInfo.Title != "It should be possible for the cost library admin to duplicate an item row")
    //    {
    //      _itemsPage.ClickExpandCollapseIcon(index);
    //    }
    //    _itemExpected.Code = _itemsPage.GetItemCodeByIndex(index);
    //    _itemExpected.Description = _itemsPage.GetItemDescriptionByIndex(index);
    //    _itemExpected.TakeoffUnit = _unitsComboBoxPage.GetUnitByIndex(index);
    //    _itemExpected.FormulaName = _formulaComboBoxPage.GetFormulaByIndex(index);
    //    _itemExpected.IsTaxable = _itemsPage.IsItemTaxable(index);

    //    List<string> selectedCostTypes = _itemsPage.GetCostTypesSelected(index);
    //    int noOfCostTypesSelected = selectedCostTypes.Count;
    //    _itemExpected.Costs = new Dictionary<string, Cost>();
    //    for (int i = 0; i < noOfCostTypesSelected; i++)
    //    {
    //      _costAfterPageRefresh.Productivity = _costsTab.GetProductivity(i);
    //      _costAfterPageRefresh.Rate = _costsTab.GetRate(i);
    //      _costAfterPageRefresh.UnitCost = _costsTab.GetUnitCost(i);
    //      _itemExpected.Costs.Add(selectedCostTypes[i], _costAfterPageRefresh);
    //    }

    //    _wbsTab.ClickWBSTabHeader();
    //    _itemExpected.WorkBreakDowns = new Dictionary<string, string>();
    //    var wbsHierarchyName = Convert.ToString(_scenarioContext["wbsHierarchyName"]);
    //    _itemExpected.WorkBreakDowns.Add(wbsHierarchyName, _wbsTab.GetSelectedWBSHierarchy(wbsHierarchyName).Last());

    //    _costLibrariesHelper.ClickMemoImageTab();
    //    _itemExpected.Memo = _memoImageTab.GetMemoText();
    //    _itemExpected.ImageName = _memoImageTab.GetFileName();
    //  }
  }
}
