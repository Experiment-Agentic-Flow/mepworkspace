using ecui_e2e.Helper.Common;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Helper.CostLibraries
{
  public class CostLibrariesHelper
  {
    private CostLibrariesPage _costLibrariesPage;
    private CostLibraryCreationWizardPage _costLibraryCreationWizardPage;
    private SpinnerContainerPage _spinnerContainerPage;
    private ItemsPage _itemsPage;
    private ActionsHelper _actionsHelper;
    private SnackbarPage _snackbarPage;
    private MemoImageTab _memoImageTab;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private WebDriverManager _webDriverManager;

    public CostLibrariesHelper(CostLibraryCreationWizardPage costLibraryCreationWizardPage, SpinnerContainerPage spinnerContainerPage, CostLibrariesPage costLibrariesPage, ItemsPage itemsPage, ActionsHelper actionsHelper, SnackbarPage snackbarPage, MemoImageTab memoImageTab, RandomGeneratorHelper randomGeneratorHelper, WebDriverManager webDriverManager)
    {
      _costLibraryCreationWizardPage = costLibraryCreationWizardPage;
      _spinnerContainerPage = spinnerContainerPage;
      _costLibrariesPage = costLibrariesPage;
      _itemsPage = itemsPage;
      _actionsHelper = actionsHelper;
      _snackbarPage = snackbarPage;
      _memoImageTab = memoImageTab;
      _randomGeneratorHelper = randomGeneratorHelper;
      _webDriverManager = webDriverManager;
    }

    public void ClickCreateButtonInTheCLCreationWizard()
    {
      _costLibraryCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void ClickCostLibraryCardByIndex(int index)
    {
      _costLibrariesPage.ClickCostLibraryCardByIndex(index);
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    public void CreateNewCostLibrary()
    {
      _costLibrariesPage.ClickAddCostLibraryButton();
      _costLibraryCreationWizardPage.EditCostLibraryName(_randomGeneratorHelper.RandomString(5));
      this.ClickCreateButtonInTheCLCreationWizard();
    }

    // Opens a user-defined cost library if one already exists; if not, a new cost library is created.
    public void OpenAUserDefinedCostLibrary()
    {
      List<string> libraries = _costLibrariesPage.GetListOfCostLibraries();
      if (libraries.Count > 1)
      {
        ClickCostLibraryCardByIndex(1);
      }
      else
      {
        this.CreateNewCostLibrary();
      }
    }

    public void AddAnItem(string itemCode)
    {
      _itemsPage.ClickAddButton();
      _itemsPage.EnterItemCodeForUndefinedRow(itemCode);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
      _snackbarPage.WaitForSnackbarToBeVisible();
      _snackbarPage.WaitForSnackbarToBeInvisible();
    }

    public void AddAnItemIfThereIsNotOne(string itemCode)
    {
      int count = _itemsPage.GetCountOfItemRows();
      if (count < 1)
      {
        AddAnItem(itemCode);
      }
    }

    public void ClickMemoImageTab()
    {
      _memoImageTab.ClickMemoImageTab();
      if(_spinnerContainerPage.IsSpinnerVisible())
      {
        _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      }
    }

    public void AddItemImage(string filePath)
    {
      _memoImageTab.AddImage(filePath);
      _snackbarPage.WaitForSnackbarToBeVisible();
      _snackbarPage.WaitForSnackbarToBeInvisible();
    }
  }
}
