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
    private By _byCatalogueNumber = By.Id("txtCatalogNumber");
    private By _byCreateItemButton = By.Id("createButton");
    private By _byCreateNewCustomItembutton = By.Id("btnCreateNewCustomItem");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byEditNameButton = By.Id("editNameButton");
    private By _byFirstFolder = By.CssSelector("[class=\"folder-text sort-order-1\"]");
    private By _byFolderTextbox = By.Id("itemMgrInput");
    private By _byItemDescription = By.Id("txtItemDescription");
    private By _byItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-1\"]");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byMenuProjects = By.Id("menuProjects");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _byYesDeleteButton = By.CssSelector("[aria-label='Delete']");

    #endregion


    #region methods

    public void ClickAddFolderButton() => ActionsHelper.Click(_byAddFolderButton);
    public void ClickAddItemListButton() => ActionsHelper.Click(_byAddItemListButton);
    public void ClickAddNewButton() => ActionsHelper.Click(_byAddNewButton);
    public void ClickAddNewFolder() => ActionsHelper.Click(_byAddNewFolder);
    public void ClickAddNewItemList() => ActionsHelper.Click(_byAddNewItemList);
    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);
    public void ClickEditNameButton() => ActionsHelper.Click(_byEditNameButton);
    public void ClickFirstFolderName() => ActionsHelper.Click(_byAllFolderNames);
    public void ClickFirstItemListName() => ActionsHelper.Click(_byAllItemListNames);
    public void ClickFolderDisplayed() => ActionsHelper.Click(_byFirstFolder);
    public void ClickItemListDisplayed() => ActionsHelper.Click(_byItemListNameDisplayed);
    public void ClickAddNewCustomItemButton() => ActionsHelper.Click(_byCreateNewCustomItembutton);
    public void DoubleClickItemListDisplayed() => ActionsHelper.DoubleClick(_byItemListNameDisplayed);
    public void ClickCreateItemButton() => ActionsHelper.Click(_byCreateItemButton);
    public void ClickMenuMyContent() => ActionsHelper.Click(_byMenuMyContent);
    public void ClickMenuProjects() => ActionsHelper.Click(_byMenuProjects);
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

    public void EnterItemDescription(string itemDescription)
    {
      ActionsHelper.Clear(_byItemDescription);
      ActionsHelper.SendKeys(_byItemDescription, itemDescription);
    }

    public void EnterCatalogueNumber(string catalogueNumber)
    {
      ActionsHelper.Clear(_byCatalogueNumber);
      ActionsHelper.SendKeys(_byCatalogueNumber, catalogueNumber);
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

    public string ItemListDisplayedValue() => ActionsHelper.ReturnText(_byItemListNameDisplayed);

    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_byNoItemsMessage);

    public void WaitForAddFolderButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byAddFolderButton);
    
    public void WaitForFolderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFirstFolder, Times.FIVE_SECONDS);

    public void WaitForItemListToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemListNameDisplayed);

    public void WaitForYesDeleteButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byYesDeleteButton);

    #endregion

  }
}
