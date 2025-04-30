using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.ItemLibrary
{
  public class ItemLibraryPage : BasePageModel
  {
    public ItemLibraryPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAddFolderButton = By.Id("modalSubmit");
    private By _byAddItemListButton = By.Id("modalSubmit");
    private By _byAddNewButton = By.Id("itemMgrAddNewDropDown");
    private By _byAddNewFolder = By.Id("addNewFolderOption");
    private By _byAddNewItemList = By.Id("addNewItemListOption");
    private By _byAllFolderNames = By.CssSelector("[class=\"folder list-item\"]");
    private By _byAllItemListNames = By.CssSelector("[class=\"list list-item\"]");
    private By _byBtnSearch = By.Id("btnSearch");
    private By _byBreadcrumb = By.CssSelector("[class=\"ticons ticons-chevron_right\"]");
    private By _byBreadcrumbFolder = By.CssSelector("[class=\"breadcrumb-active\"]");
    private By _byCancelButton = By.Id("modalCancel");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byCustomLibraryTab = By.Id("customLibrary");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byDiscountMultiplier = By.CssSelector("[data-test-field='discountMultiplier']");
    private By _byEditNameButton = By.Id("editNameButton");
    private By _byFirstFolder = By.CssSelector("[class=\"folder-text sort-order-1\"]");
    private By _byFolderTextbox = By.Id("itemMgrInput");
    private By byInputGridCellDiscountMultiplier = By.CssSelector("[aria-colindex=\"11\"] .dx-texteditor-input");
    private By byInputGridCellLabor = By.CssSelector("[aria-colindex=\"14\"] .dx-texteditor-input");
    private By byInputGridCellNetPrice = By.CssSelector("[aria-colindex=\"12\"] .dx-texteditor-input");
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byItemLibrary = By.Id("menuItemLibrary");
    private By _byItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-1\"]");
    private By _byLabor1 = By.CssSelector("[data-test-field='customLabor']");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byMenuProjects = By.Id("menuProjects");
    private By _byNetPrice = By.CssSelector("[data-test-field='netPrice']");
    private By _byNewItemLibraryMenu = By.Id("menuNewItemLibrary");
    private By _byNoItemsCard = By.Id("noItemsCard");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _bySecondItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-2\"]");
    private By _bySummaryGrid = By.Id("trimbleItemLibraryResultsView");
    private By _byYesDeleteButton = By.CssSelector("[aria-label='Delete']");

    #endregion By locators

    #region methods

    public string BreadcrumbFolderDisplayedValue() => ActionsHelper.ReturnText(_byBreadcrumbFolder);

    public void ClickAddFolderButton() => ActionsHelper.Click(_byAddFolderButton);

    public void ClickAddItemListButton()
    {
      try
      {
        ActionsHelper.Click(_byAddItemListButton);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byAddItemListButton);
      }
    }

    public void ClickAddNewButton() => ActionsHelper.Click(_byAddNewButton);

    public void ClickAddNewFolder() => ActionsHelper.Click(_byAddNewFolder);

    public void ClickAddNewItemList() => ActionsHelper.Click(_byAddNewItemList);

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCustomLibraryTab()
    {
      ActionsHelper.MoveToElement(_byCustomLibraryTab);
      ActionsHelper.Click(_byCustomLibraryTab);
    }

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickEditNameButton() => ActionsHelper.Click(_byEditNameButton);

    public void ClickFirstFolderName() => ActionsHelper.Click(_byAllFolderNames);

    public void ClickFirstItemListName() => ActionsHelper.Click(_byAllItemListNames);

    public void ClickFolderDisplayed() => ActionsHelper.Click(_byFirstFolder);

    public void ClickItemLibrary() => ActionsHelper.Click(_byItemLibrary);

    public void ClickItemListDisplayed() => ActionsHelper.Click(_byItemListNameDisplayed);

    public void ClickMenuMyContent() => ActionsHelper.Click(_byMenuMyContent);

    public void ClickMenuProjects() => ActionsHelper.Click(_byMenuProjects);

    public void ClickSearchButton() => ActionsHelper.Click(_byBtnSearch);

    public void ClickYesDeleteButton() => ActionsHelper.Click(_byYesDeleteButton);

    public int CountOfAllFoldersDisplayed() => ActionsHelper.ReturnCount(_byAllFolderNames, Times.TWO_HUNDRED_MS);

    public int CountOfAllItemListsDisplayed() => ActionsHelper.ReturnCount(_byAllItemListNames, Times.TWO_HUNDRED_MS);

    public void EnterFolderName(string folderName)
    {
      ActionsHelper.Clear(_byFolderTextbox);
      ActionsHelper.SendKeys(_byFolderTextbox, folderName);
    }

    public void EnterItemListName(string itemListName)
    {
      ActionsHelper.Clear(_byFolderTextbox);
      ActionsHelper.SendKeys(_byFolderTextbox, itemListName);
    }

    public void EnterItemSearchText(string item) => ActionsHelper.SendKeys(_byContentSearchInput, item);

    public void EnterUpdatedFolderName(string folderName)
    {
      ActionsHelper.Clear(_byFolderTextbox);
      ActionsHelper.SendKeys(_byFolderTextbox, folderName);
    }

    public void EnterUpdatedItemListName(string editedItemListName)
    {
      ActionsHelper.Clear(_byFolderTextbox);
      ActionsHelper.SendKeys(_byFolderTextbox, editedItemListName);
    }

    public void EnterCompanyDataInDiscountMultiplierTextbox(string value, int index)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byDiscountMultiplier);
      ActionsHelper.SendKeys(byInputGridCellDiscountMultiplier, value + Keys.Enter, index: index);
      WaitHelper.PowerNap("large");
    }

    public void EnterCompanyDataInLaborTextbox(string value, int index)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byLabor1);
      ActionsHelper.SendKeys(byInputGridCellLabor, value + Keys.Enter, index: index);
      WaitHelper.PowerNap("large");
    }

    public void EnterCompanyDataInNetPriceTextbox(string value, int index)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byNetPrice);
      ActionsHelper.SendKeys(byInputGridCellNetPrice, value + Keys.Enter, index: index);
      WaitHelper.PowerNap("large");
    }

    public string FolderDisplayedValue() => ActionsHelper.ReturnText(_byFirstFolder);

    public string ItemListDisplayedValue()
    {
      try
      {
        return ActionsHelper.ReturnText(_byItemListNameDisplayed);
      }
      catch (System.Exception)
      {
        return ActionsHelper.ReturnText(_byItemListNameDisplayed);
      }
    }

    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_byNoItemsMessage);

    public void WaitForAddFolderButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byAddFolderButton);

    public void WaitForAddNewButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAddNewButton);

    public void WaitForBreadcrumbToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byBreadcrumb);

    public void WaitForFolderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFirstFolder, Times.FIVE_SECONDS);

    public void WaitForItemListToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemListNameDisplayed);

    public void WaitForNoItemsCardToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoItemsCard, Times.FIVE_SECONDS);

    public void WaitForSecondItemListToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySecondItemListNameDisplayed);

    public void WaitForYesDeleteButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byYesDeleteButton);

    public void WaitForItemDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemDescription);

    public void WaitForTopazViewerGridToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySummaryGrid);

    #endregion methods
  }
}
