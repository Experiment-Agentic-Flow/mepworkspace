using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.FavoritesLists
{
  public class FavoritesListsPage : BasePageModel
  {
    private Spinners _spinner;

    public FavoritesListsPage(WebDriverManager webDriverManager, Spinners spinner) : base(webDriverManager)
    {
      _spinner = spinner;
    }

    #region By locators

    private By _byAddItemsButton = By.Id("createFavoriteItem");
    private By _byCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byClosePanel = By.Id("closePanel");
    private By _byContentLanguage = By.CssSelector("div.ng-option");
    private By _byCreateListButton = By.Id("createFavoriteList");
    private By _byDeleteFavoriteItem = By.Id("deleteFavoriteItem");
    private By _byDeleteFavoriteList = By.Id("deleteFavoriteList");
    private By _byDescription = By.CssSelector("[data-test-field='description']");
    private By _byEditButton = By.Id("editButton");
    private By _byFavoritesLists = By.Id("menuFavorites");
    private By _byFavouriteContentLanguageSelect = By.Id("favouriteContentLanguageSelect");
    private By _byFavouriteIndustrySelect = By.Id("favouriteIndustrySelect");
    private By _byFavouriteNameInput = By.Name("favouriteNameInput");
    private By _byHeaderName = By.CssSelector("[data-test-header='name']");
    private By _byIndustry = By.CssSelector("[data-test-field='industry']");
    private By _byIndustryToSelect = By.CssSelector(".ng-option-label");
    private By _byItemLibrary = By.Id("menuItemLibrary");
    private By _byItemType = By.CssSelector("[data-test-field='itemType']");
    private By _byManufacturer = By.CssSelector("[data-test-field='manufacturer']");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalSubmit = By.Id("modalSubmit");
    private By _byMyContentMenuDownArrow = By.CssSelector(".menu-toggle-arrow.center.ticons.ticons-chevron_down");
    private By _byName = By.CssSelector("[data-test-field='name']");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _bySize = By.CssSelector("[data-test-field='size']");
    private By _bySource = By.CssSelector("[data-test-field='source']");
    private By _byUniqueWarningMessage = By.CssSelector(".text-danger");

    #endregion By locators

    #region Methods

    public bool IsDeleteFavouriteListButtonEnabled() => ActionsHelper.IsElementEnabled(_byDeleteFavoriteList, Times.FIVE_SECONDS);

    public bool IsMyContentMenuIsCollapsed() => ActionsHelper.IsElementDisplayed(_byMyContentMenuDownArrow);

    public string CatalogNumberDisplayed(int elementNo) => ActionsHelper.ReturnText(_byCatalogNumber, index: elementNo);

    public void ClearName() => ActionsHelper.Clear(_byFavouriteNameInput);

    public void ClickAddItemsButton() => ActionsHelper.Click(_byAddItemsButton);

    public void ClickCancelButton() => ActionsHelper.Click(_byModalCancel);

    public void ClickContentLanguageDropdown() => ActionsHelper.Click(_byFavouriteContentLanguageSelect);

    public void ClickCreateButton() => ActionsHelper.Click(_byModalSubmit);

    public void ClickCreateListButton() => ActionsHelper.Click(_byCreateListButton);

    public void ClickDeleteFavouriteItemButton() => ActionsHelper.Click(_byDeleteFavoriteItem);

    public void ClickDeleteFavouriteListButton() => ActionsHelper.Click(_byDeleteFavoriteList);

    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);

    public void ClickEditedTitleName(string title) => ActionsHelper.Click(By.CssSelector("[title='" + title + "']"));

    public void ClickFavoriteItemAt(int index) => ActionsHelper.DoubleClick(_byCatalogNumber, index: index);

    public void ClickFavoritesListsLink()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBigOrangerSpinnerToBeInvisible();
      WaitHelper.WaitUntilElementExists(_byFavoritesLists);
      ActionsHelper.MoveToElement(_byFavoritesLists);
      NavigationHelper.ClickOnNavigationLink(_byFavoritesLists);
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForBigOrangerSpinnerToBeInvisible();
      WaitHelper.WaitUntilUrlContains("favorites");
    }

    public void ClickFirstInFavoritesList() => ActionsHelper.Click(_byCatalogNumber, index: 0);

    public void ClickIndustySelect() => ActionsHelper.Click(_byFavouriteIndustrySelect);

    public void ClickItemLibraryLink() => ActionsHelper.Click(_byItemLibrary);

    public void ClickMenuMyContent() => ActionsHelper.Click(_byMenuMyContent);

    public void ClickModalSubmit() => ActionsHelper.Click(_byModalSubmit);

    public void ClickNameDisplayed(int i)
    {
      try
      {
        ActionsHelper.Click(By.CssSelector("[data-test-field='name']"), index: i);
        ActionsHelper.PressDownArrowKey();
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(By.CssSelector("[data-test-field='name']"), index: i);
        ActionsHelper.PressDownArrowKey();
      }
    }

    public void ClickSaveButton() => ActionsHelper.Click(_byModalSubmit);

    public void ClickClosePanel() => ActionsHelper.Click(_byClosePanel);

    public void ClickTitleName(string title) => ActionsHelper.Click(By.CssSelector("[title='" + title + "']"));

    public int CountNameDisplayed() => ActionsHelper.ReturnCount(_byName, Times.FIVE_SECONDS);

    public string DescriptionDisplayed(int elementNo) => ActionsHelper.ReturnText(_byDescription, index: elementNo);

    public void DoubleClickTitleName(string title) => ActionsHelper.DoubleClick(By.CssSelector("[title='" + title + "']"));

    public void EnterName(string listName) => ActionsHelper.SendKeys(_byFavouriteNameInput, listName);

    public void EnterUpdatedName(string listName)
    {
      ActionsHelper.Clear(_byFavouriteNameInput);
      ActionsHelper.SendKeys(_byFavouriteNameInput, listName);
    }

    public string IndustryDisplayed() => ActionsHelper.ReturnText(_byIndustry);

    public bool IsCreateButtonEnabled() => ActionsHelper.IsElementEnabled(_byModalSubmit, Times.FIVE_SECONDS);

    public bool IsSaveButtonEnabled() => ActionsHelper.IsElementEnabled(_byModalSubmit, Times.FIVE_SECONDS);

    public bool IsUniqueWarningMessageDisplayed() => ActionsHelper.IsElementVisible(_byUniqueWarningMessage, Times.FIVE_SECONDS);

    public string ItemTypeDisplayed(int elementNo) => ActionsHelper.ReturnText(_byItemType, index: elementNo);

    public string ManufacturerDisplayed(int elementNo) => ActionsHelper.ReturnText(_byManufacturer, index: elementNo);

    public string NameDisplayedAt(int elementNo) => ActionsHelper.ReturnText(_byName, index: elementNo);

    public string NameDisplayedValue() => ActionsHelper.ReturnText(_byName);

    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_byNoItemsMessage);

    public void SelectContentLanguage(string contentlanguage)
    {
      ClickContentLanguageDropdown();
      ActionsHelper.ClickOnEqualText(_byContentLanguage, contentlanguage);
    }

    public void SelectIndustry(string industry) => ActionsHelper.ClickOnEqualText(_byIndustryToSelect, industry);

    public string SizeDisplayed(int elementNo) => ActionsHelper.ReturnText(_bySize, elementNo);

    public string SourceDisplayed(int elementNo) => ActionsHelper.ReturnText(_bySource, elementNo);

    public void WaitForCancelButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byModalCancel);

    public void WaitForCancelButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalCancel);

    public void WaitForClosePanelToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byClosePanel);

    public void WaitForEditedTitleNameToBeVisible(string title) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[title='" + title + "']"));

    public void WaitForFavoritesListsToBeDisplayed() => WaitHelper.WaitUntilElementIsClickable(_byFavoritesLists);

    public void WaitForFavoritesListsToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFavoritesLists);

    public void WaitForFavoritesNameInputToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFavouriteNameInput);

    public void WaitForHeaderNameToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byHeaderName);

    public void WaitForMyContentToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byMenuMyContent);

    public void WaitForNameToExist() => WaitHelper.WaitUntilElementExists(_byName);

    public void WaitForTitleNameToBeVisible(string title) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[title='" + title + "']"));

    public void WaitCatalogNumberExists() => WaitHelper.WaitUntilElementExists(_byCatalogNumber);

    public void WaitUntilNoItemsMessageIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoItemsMessage);

    #endregion Methods
  }
}
