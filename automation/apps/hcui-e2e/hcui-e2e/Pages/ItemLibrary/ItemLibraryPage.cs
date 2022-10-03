using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.ItemLibrary
{
  [Binding]
  public class ItemLibraryPage : BasePageModel
  {
    public ItemLibraryPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // By elements
    private By _byAllFolderNames = By.CssSelector("[class=\"folder list-item\"]");
    private By _byAllItemListNames = By.CssSelector("[class=\"list list-item\"]");
    private By _byFirstFolder = By.CssSelector("[class=\"folder-text sort-order-1\"]");
    private By _byAddFolderButton = By.Id("_modalSubmit");
    private By _byAddItemListButton = By.Id("_modalSubmit");
    private By _byBigBlueSpinner = By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byBigOrangerSpinner = By.CssSelector("[style=\"max-height: 96px; max-width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-1\"]");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _bySpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byYesDeleteButton = By.CssSelector("[aria-label='Delete']");

    // IReadOnlyCollection<IWebElement elements
    private IReadOnlyCollection<IWebElement> _allFolderNames => WebDriver.FindElements(_byAllFolderNames);
    private IReadOnlyCollection<IWebElement> _allItemListNames => WebDriver.FindElements(_byAllItemListNames);

    // IWebElement elements
    private IWebElement _addFolderButton => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement _addItemListButton => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement _addNewButton => WebDriver.FindElement(By.Id("itemMgrAddNewDropDown"));
    private IWebElement _addNewFolder => WebDriver.FindElement(By.Id("addNewFolderOption"));
    private IWebElement _addNewItemList => WebDriver.FindElement(By.Id("addNewItemListOption"));
    private IWebElement _deleteButton => WebDriver.FindElement(By.Id("deleteButton"));
    private IWebElement _editNameButton => WebDriver.FindElement(By.Id("editNameButton"));
    private IWebElement _folderNameDisplayed => WebDriver.FindElement(_byFirstFolder);
    private IWebElement _folderTextbox => WebDriver.FindElement(By.Id("itemMgrInput"));
    private IWebElement _itemListNameDisplayed => WebDriver.FindElement(_byItemListNameDisplayed);
    private IWebElement _menuMyContent => WebDriver.FindElement(By.Id("menuMycontent"));
    private IWebElement _menuProjects => WebDriver.FindElement(By.Id("menuProjects"));
    private IWebElement _noItemsMessage => WebDriver.FindElement(_byNoItemsMessage);
    //private IWebElement _yesDeleteButton => WebDriver.FindElement(By.CssSelector("[aria-label='Delete']"));
    private IWebElement _yesDeleteButton => WebDriver.FindElement(By.CssSelector("[aria-label='Delete']"));


    // methods
    public void YesDeleteButtonIsClickable() => WaitHelper.WaitUntilElementToBeClickable(_yesDeleteButton, Times.THIRTY_SECONDS);
    public void ClickAddFolderButton() => ActionsHelper.Click(_addFolderButton);
    public void ClickAddItemListButton() => ActionsHelper.Click(_addItemListButton);
    public void ClickAddNewButton() => ActionsHelper.Click(_addNewButton);
    public void ClickAddNewFolder() => ActionsHelper.Click(_addNewFolder);
    public void ClickAddNewItemList() => ActionsHelper.Click(_addNewItemList);
    public void ClickDeleteButton() => ActionsHelper.Click(_deleteButton);
    public void ClickEditNameButton() => ActionsHelper.Click(_editNameButton);
    public void ClickFirstFolderName() => ActionsHelper.Click(_allFolderNames.ElementAt(0));
    public void ClickFirstItemListName() => ActionsHelper.Click(_allItemListNames.ElementAt(0));
    public void ClickFolderDisplayed() => ActionsHelper.Click(_folderNameDisplayed);
    public void ClickItemListDisplayed() => ActionsHelper.Click(_itemListNameDisplayed);
    public void ClickMenuMyContent() => ActionsHelper.Click(_menuMyContent);
    public void ClickMenuProjects() => ActionsHelper.Click(_menuProjects);
    public void ClickYesDeleteButton() => ActionsHelper.Click(_yesDeleteButton);
    public int CountOfAllFoldersDisplayed() => ActionsHelper.ReturnCount(_allFolderNames, _byAllFolderNames, Times.THIRTY_SECONDS);
    public int CountOfAllItemListsDisplayed() => ActionsHelper.ReturnCount(_allItemListNames, _byAllItemListNames, Times.THIRTY_SECONDS);
    public void EnterFolderName(string folderName) => ActionsHelper.ClearAndSendKeys(_folderTextbox, folderName);
    public void EnterItemListName(string itemListName) => ActionsHelper.ClearAndSendKeys(_folderTextbox, itemListName);
    public void EnterUpdatedFolderName(string folderName) => ActionsHelper.ClearAndSendKeys(_folderTextbox, folderName);
    public void EnterUpdatedItemListName(string editedItemListName) => ActionsHelper.ClearAndSendKeys(_folderTextbox, editedItemListName);
    public string FolderDisplayedValue() => ActionsHelper.ReturnText(_folderNameDisplayed, _byFirstFolder);
    public string ItemListDisplayedValue() => ActionsHelper.ReturnText(_itemListNameDisplayed, _byItemListNameDisplayed);
    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_noItemsMessage, _byNoItemsMessage);

    public void WaitForAddFolderButtonToBeInvisibile() => ActionsHelper.IsElementInvisible(_byAddFolderButton);

    public void WaitForAddFolderButtonToBeVisible() => ActionsHelper.IsElementVisible(_byAddFolderButton);

    public void WaitForAddFolderButtonToBeEnabled() => ActionsHelper.IsElementEnabled(_addNewButton);

    public void WaitForAddItemListButtonToBeInvisibile() => ActionsHelper.IsElementInvisible(_byAddItemListButton);

    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => ActionsHelper.IsElementInvisible(_byBigBlueSpinner);

    public void WaitForBigOrangerSpinnerSpinnerToBeInvisible() => ActionsHelper.IsElementInvisible(_byBigOrangerSpinner);

    public void WaitForDeleteButtonToBeInvisible() => ActionsHelper.IsElementInvisible(_byDeleteButton);

    public void WaitForSpinnerIconToBeInvisible() => ActionsHelper.IsElementInvisible(_bySpinner);

    public void WaitForTinyBlueSpinnerToBeInvisible() => ActionsHelper.IsElementInvisible(_byTinyBlueSpinner);

    public void WaitForYesDeleteButtonToBeEnabled() => ActionsHelper.IsElementEnabled(_yesDeleteButton);

    public void WaitForYesDeleteButtonToBeInvisible() => ActionsHelper.IsElementInvisible(_byYesDeleteButton);
  }
}
