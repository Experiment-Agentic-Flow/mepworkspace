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
    private By _byAddFolderButton = By.Id("modalSubmit");
    private By _byAddItemListButton = By.Id("modalSubmit");
    private By _byAllFolderNames = By.CssSelector("[class=\"folder list-item\"]");
    private By _byAllItemListNames = By.CssSelector("[class=\"list list-item\"]");
    private By _byFirstFolder = By.CssSelector("[class=\"folder-text sort-order-1\"]");
    private By _byAddNewButton = By.Id("itemMgrAddNewDropDown");
    private By _byAddNewFolder = By.Id("addNewFolderOption");
    private By _byAddNewItemList = By.Id("addNewItemListOption");
    private By _byBigBlueSpinner = By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byBigOrangerSpinner = By.CssSelector("[style=\"max-height: 96px; max-width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byEditNameButton = By.Id("editNameButton");
    private By _byItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-1\"]");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byMenuProjects = By.Id("menuProjects");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _bySpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byYesDeleteButton = By.CssSelector("[aria-label='Delete']");
    private By _byEnabledYesDeleteButton = By.XPath("//span[normalize-space()='Delete']");

    // IReadOnlyCollection<IWebElement elements
    private IReadOnlyCollection<IWebElement> _allFolderNames => WebDriver.FindElements(_byAllFolderNames);
    private IReadOnlyCollection<IWebElement> _allItemListNames => WebDriver.FindElements(_byAllItemListNames);

    // IWebElement elements
    private IWebElement _folderTextbox => WebDriver.FindElement(By.Id("itemMgrInput"));


    // methods
    public void YesDeleteButtonIsClickable() => WaitHelper.WaitUntilElementIsClickable(_byYesDeleteButton);
    public void ClickAddFolderButton() => ActionsHelper.Click(_byAddFolderButton);
    public void ClickAddItemListButton() => ActionsHelper.Click(_byAddItemListButton);
    public void ClickAddNewButton() => ActionsHelper.Click(_byAddNewButton);
    public void ClickAddNewFolder() => ActionsHelper.Click(_byAddNewFolder);
    public void ClickAddNewItemList() => ActionsHelper.Click(_byAddNewItemList);
    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);
    public void ClickEditNameButton() => ActionsHelper.Click(_byEditNameButton);
    public void ClickFirstFolderName() => ActionsHelper.Click(_allFolderNames.ElementAt(0));
    public void ClickFirstItemListName() => ActionsHelper.Click(_allItemListNames.ElementAt(0));
    public void ClickFolderDisplayed() => ActionsHelper.Click(_byFirstFolder);
    public void ClickItemListDisplayed() => ActionsHelper.Click(_byItemListNameDisplayed);
    public void ClickMenuMyContent() => ActionsHelper.Click(_byMenuMyContent);
    public void ClickMenuProjects() => ActionsHelper.Click(_byMenuProjects);
    public void ClickYesDeleteButton() => ActionsHelper.Click(_byYesDeleteButton);
    public int CountOfAllFoldersDisplayed() => ActionsHelper.ReturnCount(_allFolderNames, _byAllFolderNames, Times.ONE_SECOND);
    public int CountOfAllItemListsDisplayed() => ActionsHelper.ReturnCount(_allItemListNames, _byAllItemListNames, Times.ONE_SECOND);
    public void EnterFolderName(string folderName) => ActionsHelper.ClearAndSendKeys(_folderTextbox, folderName);
    public void EnterItemListName(string itemListName) => ActionsHelper.ClearAndSendKeys(_folderTextbox, itemListName);
    public void EnterUpdatedFolderName(string folderName) => ActionsHelper.ClearAndSendKeys(_folderTextbox, folderName);
    public void EnterUpdatedItemListName(string editedItemListName) => ActionsHelper.ClearAndSendKeys(_folderTextbox, editedItemListName);

    public void HitEnterKey() => ActionsHelper.HitEnterKey();
    public void HitTabKey() => ActionsHelper.HitTabKey();
    public string FolderDisplayedValue() => ActionsHelper.ReturnText(_byFirstFolder);

    public string ItemListDisplayedValue() => ActionsHelper.ReturnText(_byItemListNameDisplayed);
    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_byNoItemsMessage);

    public void WaitForAddNewButtonToBeVisible() => WaitHelper.WaitUntilElementIsClickable(_byAddNewButton);

    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);

    public void WaitForBigOrangerSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigOrangerSpinner);

    public void WaitForDeleteButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byDeleteButton);

    public void WaitForSpinnerIconToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_bySpinner);

    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);

    public void WaitForYesDeleteButtonToBeEnabled() => WaitHelper.WaitUntilElementExists(_byEnabledYesDeleteButton);

    public void WaitForYesDeleteButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byYesDeleteButton);

    public void WaitForFolderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFirstFolder);
    public void WaitForItemListToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemListNameDisplayed);
  }
}
