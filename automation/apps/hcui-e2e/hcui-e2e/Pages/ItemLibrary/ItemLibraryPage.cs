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
    private By _byBreadcrumb = By.CssSelector("[class=\"ticons ticons-chevron_right\"]");
    private By _byBreadcrumbFolder = By.CssSelector("[class=\"breadcrumb-active\"]");
    private By _byCancelButton = By.Id("modalCancel");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byEditNameButton = By.Id("editNameButton");
    private By _byFirstFolder = By.CssSelector("[class=\"folder-text sort-order-1\"]");
    private By _byFolderTextbox = By.Id("itemMgrInput");
    private By _byItemLibrary = By.Id("menuItemLibrary");
    private By _byItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-1\"]");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byMenuProjects = By.Id("menuProjects");
    private By _byNewItemLibraryMenu = By.Id("menuNewItemLibrary");
    private By _byNoItemsCard = By.Id("noItemsCard");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _bySecondItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-2\"]");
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

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickEditNameButton() => ActionsHelper.Click(_byEditNameButton);

    public void ClickFirstFolderName() => ActionsHelper.Click(_byAllFolderNames);

    public void ClickFirstItemListName() => ActionsHelper.Click(_byAllItemListNames);

    public void ClickFolderDisplayed() => ActionsHelper.Click(_byFirstFolder);

    public void ClickItemLibrary() => ActionsHelper.Click(_byItemLibrary);

    public void ClickItemListDisplayed() => ActionsHelper.Click(_byItemListNameDisplayed);

    public void ClickMenuMyContent() => ActionsHelper.Click(_byMenuMyContent);

    public void ClickMenuProjects() => ActionsHelper.Click(_byMenuProjects);

    public void ClickNewItemLibraryMenu() => ActionsHelper.Click(_byNewItemLibraryMenu);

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

    public void WaitForNewItemLibraryMenuToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNewItemLibraryMenu);

    public void WaitForNoItemsCardToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoItemsCard, Times.FIVE_SECONDS);

    public void WaitForSecondItemListToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySecondItemListNameDisplayed);

    public void WaitForYesDeleteButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byYesDeleteButton);

    #endregion methods
  }
}
