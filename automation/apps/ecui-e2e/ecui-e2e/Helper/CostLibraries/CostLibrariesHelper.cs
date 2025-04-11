using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.core.Helpers;

namespace ecui_e2e.Helper.CostLibraries
{
  public class CostLibrariesHelper
  {
    private CostLibrariesPage _costLibrariesPage;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;
    private ItemsPage _itemsPage;
    private MemoImageTab _memoImageTab;
    private WaitHelper _waitHelper;
    private NavigationMenuHelper _navigationMenuHelper;
    private const string _costLibraryName = "costLibraryName";


    public CostLibrariesHelper(CostLibraryCreationWizardPage costLibraryCreationWizardPage, SpinnerContainerPage spinnerContainerPage,
      CostLibrariesPage costLibrariesPage, ItemsPage itemsPage,
      MemoImageTab memoImageTab, WaitHelper waitHelper, NavigationMenuHelper navigationMenuHelper)
    {
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
      _costLibrariesPage = costLibrariesPage;
      _itemsPage = itemsPage;
      _memoImageTab = memoImageTab;
      _waitHelper = waitHelper;
      _navigationMenuHelper = navigationMenuHelper;
    }

    public void ClickCreateButtonInTheCLCreationWizard()
    {
      _costLibraryCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void CreateNewCostLibrary()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationMenuHelper.ClickCostLibrariesLink();
      _costLibrariesPage.ClickAddCostLibraryButton();
      _costLibraryCreationWizardPage.AddCostLibraryName(_costLibraryName);
      _costLibraryCreationWizardPage.ClickWbsName();
      this.ClickCreateButtonInTheCLCreationWizard();
    }
    public void CreateCostLibraryAndAddItem(string itemCode)
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationMenuHelper.ClickCostLibrariesLink();
      _costLibrariesPage.ClickAddCostLibraryButton();
      _costLibraryCreationWizardPage.AddCostLibraryName(_costLibraryName);
      _costLibraryCreationWizardPage.ClickWbsName();
      this.ClickCreateButtonInTheCLCreationWizard();
      _itemsPage.ClickAddButton();
      _itemsPage.EnterItemCode(itemCode);
      _itemsPage.EnterItemDescription(0, "Test");
    }

    public void AddAnItem(string itemCode)
    {
      _itemsPage.EnterItemCode(itemCode);
    }

    public void ClickMemoImageTab()
    {
      _memoImageTab.ClickMemoImageTab();
    }

    public void AddItemImage(string filePath)
    {
      _memoImageTab.AddImage(filePath);
    }
    public void DeleteCostLibrary()
    {
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationMenuHelper.ClickCostLibrariesLink();
      _costLibrariesPage.ClickCostLibraryMoreButton();
      _costLibrariesPage.ClickCostLibraryDeleteButton();
      _costLibrariesPage.ConfirmDeleteCostLibrary();
      _waitHelper.PowerNap("large");
    }
  }
}
