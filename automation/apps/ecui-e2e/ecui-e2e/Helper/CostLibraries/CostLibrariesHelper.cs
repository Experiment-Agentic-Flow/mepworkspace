using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using ecui_e2e.TestData.Common;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;

namespace ecui_e2e.Helper.CostLibraries
{
  public class CostLibrariesHelper
  {
    private CostLibrariesPage _costLibrariesPage;
    private CostLibraryItemTabsPage _costLibraryItemTabsPage;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private ItemsPage _itemsPage;
    private NavigationMenuHelper _navigationMenuHelper;
    private SpinnerContainerPage _spinnerContainerPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private const string _costLibraryName = "costLibraryName";

    public CostLibrariesHelper(CostLibrariesPage costLibrariesPage, CostLibraryCreationWizardPage costLibraryCreationWizardPage,
      CostLibraryItemTabsPage costLibraryItemTabsPage, ItemsPage itemsPage,
      NavigationMenuHelper navigationMenuHelper, SpinnerContainerPage spinnerContainerPage,
      WaitHelper waitHelper, WebDriverManager webDriverManager)
    {
      _costLibrariesPage = costLibrariesPage;
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _costLibraryItemTabsPage = costLibraryItemTabsPage;
      _itemsPage = itemsPage;
      _navigationMenuHelper = navigationMenuHelper;
      _spinnerContainerPage = spinnerContainerPage;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
    }

    public void CreateNewCostLibrary()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationMenuHelper.ClickCostLibrariesLink();
      _costLibrariesPage.ClickAddCostLibraryButton();
      _costLibraryCreationWizardPage.AddCostLibraryName(_costLibraryName);
      _costLibraryCreationWizardPage.ClickWbsName();
      _costLibraryCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }
    public void CreateCostLibraryAndAddItem(List<CostLibraryItem> costLibraryItems)
    {
      CreateNewCostLibrary();
      CreateItem(costLibraryItems);
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }
    public void CreateItem(List<CostLibraryItem> costLibraryItems)
    {
      _itemsPage.ClickAddButton();
      foreach (var item in costLibraryItems)
      {
        AddItemCode(item.Code);
        _itemsPage.EnterItemDescription(0, item.Description);
        SelectCostType(item.CostType);
        SelectTakeoffUnit();
        SelectFormulaName(item.FormulaName);
        SelectTaxable(item.Taxable);
        CostsTab(item.Costs.Productivity, item.Costs.Rate);
        _waitHelper.PowerNap("large");
        WorkBreakdownStructuresTab();
        AddItemImage(item.MemoImage.Image);
      }
    }
    public void AddItemCode(string itemCode)
    {
      _itemsPage.ClickItemCode();
      _itemsPage.EnterItemCode(itemCode);
      _itemsPage.PressEnterOnItemCode(itemCode);
    }
    public void AddItemImage(string filePath)
    {
      _costLibraryItemTabsPage.ClickMemoImageTab();
      _costLibraryItemTabsPage.AddImage(filePath);
    }
    public void CostsTab(double prod, double rate)
    {
      _costLibraryItemTabsPage.EnterProductivity(0, prod);
      _costLibraryItemTabsPage.EnterRate(0, rate);
    }
    public void CommonStepsForDeleteOrDuplicateItem(List<CostLibraryItem> costLibraryItems)
    {
      CreateCostLibraryAndAddItem(costLibraryItems);
      _itemsPage.ClickCostLibraryBreadcrumb();
      _itemsPage.ClickMoreButton(0);
    }
    public void DeleteCostLibrary()
    {
      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/libraries");
      _costLibrariesPage.RetunCountOfCostLibraries();

      for (int i = 0; i < _costLibrariesPage.RetunCountOfCostLibraries(); i++)
      {
        _costLibrariesPage.ClickCostLibraryMoreButton();
        _costLibrariesPage.ClickCostLibraryDeleteButton();
        _costLibrariesPage.ClickOnConfirmationModal();
        _costLibrariesPage.EnterDeleteConfirmationText("Delete");
        _costLibrariesPage.ClickModalDeleteButton();
        _waitHelper.PowerNap("large");
      }
    }
    public void SelectCostType(string description)
    {
      _itemsPage.ClickCostTypeDropdownButton();
      _itemsPage.WaitUntilCostTypeDropdownListIsVisible();
      _itemsPage.ClickCostTypeDropdownList();
    }
    public void SelectFormulaName(string formulaName)
    {
      _itemsPage.ClickFormulaDropdownButton();
      _itemsPage.ClickFormulaAreaOption();
    }
    public void SelectTakeoffUnit()
    {
      _itemsPage.ClickTakeoffUnitDropdownButton();
      _itemsPage.ClickTakeoffUnitDropdownList();
      _itemsPage.ClickTakeoffUnitAcreOption();
    }
    public void SelectTaxable(string taxableValue)
    {
      _itemsPage.ClickTaxableDropdownButton();
      _itemsPage.ClickTaxableOption();
    }
    public void WorkBreakdownStructuresTab()
    {
      _costLibraryItemTabsPage.ClickWBSTabHeader();
      _waitHelper.PowerNap("medium");
      _costLibraryItemTabsPage.SelectWbsDivision();
      _waitHelper.PowerNap("large");
      _costLibraryItemTabsPage.SelectWbsDivisionItem();
      _waitHelper.PowerNap("large");
    }
  }
}
