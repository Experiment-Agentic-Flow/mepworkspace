using ecui_e2e.Helper.NavigationMenu;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace ecui_e2e.Helper.CostLibraries
{
  public class CostLibrariesHelper
  {
    private CostLibrariesPage _costLibrariesPage;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;
    private ItemsPage _itemsPage;
    private MemoImageTab _memoImageTab;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private NavigationMenuHelper _navigationMenuHelper;


    public CostLibrariesHelper(CostLibraryCreationWizardPage costLibraryCreationWizardPage, SpinnerContainerPage spinnerContainerPage,
      CostLibrariesPage costLibrariesPage, ItemsPage itemsPage,
      MemoImageTab memoImageTab, WebDriverManager webDriverManager, WaitHelper waitHelper, NavigationMenuHelper navigationMenuHelper)
    {
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
      _costLibrariesPage = costLibrariesPage;
      _itemsPage = itemsPage;
      _memoImageTab = memoImageTab;
      _webDriverManager = webDriverManager;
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
      //_waitHelper.WaitUntilUrlContains("/libraries");
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _navigationMenuHelper.ClickCostLibrariesLink();
      _costLibrariesPage.ClickAddCostLibraryButton();
      _costLibraryCreationWizardPage.AddCostLibraryName("costLibraryName");
      _costLibraryCreationWizardPage.ClickWbsName();
      this.ClickCreateButtonInTheCLCreationWizard();
    }

    public void AddAnItem(string itemCode)
    {
      _itemsPage.ClickAddButton();
      _itemsPage.EnterItemCodeForUndefinedRow(itemCode);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }

    public void ClickMemoImageTab()
    {
      _memoImageTab.ClickMemoImageTab();
    }

    public void AddItemImage(string filePath)
    {
      _memoImageTab.AddImage(filePath);
    }
  }
}
