using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.FavoritesLists
{
  public class FavoritesListsPage : BasePageModel
  {
    public FavoritesListsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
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
    private By _byEditButton = By.Id("editContainer");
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
    private By _byModalCancelInTheDeleteItem = By.CssSelector("mep-custom-dialog #modalCancel");
    private By _byModalSubmit = By.Id("modalSubmit");
    private By _byMyContentMenuDownArrow = By.CssSelector(".menu-toggle-arrow.center.ticons.ticons-chevron_down");
    private By _byName = By.CssSelector("[data-seeded='false']");
    private By _byNewFavoritesMenu = By.Id("menuNewFavorites");
    private By _byNoItemsMessage = By.Id("noDataInfographic");
    private By _bySize = By.CssSelector("[data-test-field='size']");
    private By _bySource = By.CssSelector("[data-test-field='source']");
    private By _byUniqueWarningMessage = By.CssSelector(".text-danger");

    #endregion By locators

    #region Methods

    public string CatalogNumberDisplayed(int elementNo) => ActionsHelper.ReturnText(_byCatalogNumber, index: elementNo);

    public bool CheckForFavoritesLists()
    {
      bool isDisplayed;

      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_byFavoritesLists, Times.ONE_SECOND);
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public void ClearName() => ActionsHelper.Clear(_byFavouriteNameInput);

    public void ClickAddItemsButton() => ActionsHelper.Click(_byAddItemsButton);

    public void ClickCancelButton() => ActionsHelper.Click(_byModalCancel);

    public void ClickCancelButtonInTheDeleteItem() => ActionsHelper.Click(_byModalCancelInTheDeleteItem);

    public void ClickContentLanguageDropdown() => ActionsHelper.Click(_byFavouriteContentLanguageSelect);

    public void ClickCreateButton() => ActionsHelper.Click(_byModalSubmit);

    public void ClickCreateListButton() => ActionsHelper.Click(_byCreateListButton);

    public void ClickDeleteFavouriteItemButton() => ActionsHelper.Click(_byDeleteFavoriteItem);

    public void ClickDeleteFavouriteListButton() => ActionsHelper.Click(_byDeleteFavoriteList);

    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);

    public void ClickEditedTitleName(string title) => ActionsHelper.Click(By.CssSelector("[title='" + title + "']"));

    public void ClickFavoriteItemAt(int index) => ActionsHelper.DoubleClick(_byCatalogNumber, index: index);

    public void ClickFavoritesListsLink() => ActionsHelper.Click(_byFavoritesLists);

    public void ClickFirstInFavoritesList() => ActionsHelper.Click(_byCatalogNumber, index: 0);

    public void ClickMenuMyContent() => ActionsHelper.Click(_byMenuMyContent);

    public void ClickModalSubmit() => ActionsHelper.Click(_byModalSubmit);

    public void ClickNameDisplayed(int i)
    {
      try
      {
        ActionsHelper.Click(_byName, index: i);
        ActionsHelper.PressDownArrowKey();
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byName, index: i);
        ActionsHelper.PressDownArrowKey();
      }
    }

    public void ClickNewFavoritesListsLink() => ActionsHelper.Click(_byNewFavoritesMenu);

    public void ClickSaveButton() => ActionsHelper.Click(_byModalSubmit);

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

    public bool IsMyContentMenuIsCollapsed() => ActionsHelper.IsElementDisplayed(_byMyContentMenuDownArrow, Times.FIVE_SECONDS);

    public bool IsSaveButtonEnabled() => ActionsHelper.IsElementEnabled(_byModalSubmit, Times.FIVE_SECONDS);

    public bool IsUniqueWarningMessageDisplayed() => ActionsHelper.IsElementVisible(_byUniqueWarningMessage, Times.FIVE_SECONDS);

    public string ItemTypeDisplayed(int elementNo) => ActionsHelper.ReturnText(_byItemType, index: elementNo);

    public string ManufacturerDisplayed(int elementNo) => ActionsHelper.ReturnText(_byManufacturer, index: elementNo);

    public string NameDisplayedAt(int elementNo) => ActionsHelper.ReturnText(_byName, index: elementNo);

    public string NameDisplayedValue() => ActionsHelper.ReturnText(_byName);

    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_byNoItemsMessage);

    public string SizeDisplayed(int elementNo) => ActionsHelper.ReturnText(_bySize, elementNo);

    public string SourceDisplayed(int elementNo) => ActionsHelper.ReturnText(_bySource, elementNo);

    public void WaitCatalogNumberExists() => WaitHelper.WaitUntilElementExists(_byCatalogNumber);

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

    public void WaitForNewFavoritesMenuToBeDisplayed() => WaitHelper.WaitUntilElementIsClickable(_byNewFavoritesMenu);

    public void WaitForTitleNameToBeVisible(string title) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[title='" + title + "']"));

    public void WaitUntilNoItemsMessageIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoItemsMessage);

    #endregion Methods
  }
}
