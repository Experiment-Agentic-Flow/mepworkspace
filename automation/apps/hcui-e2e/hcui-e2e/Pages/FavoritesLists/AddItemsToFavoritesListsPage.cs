using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.FavoritesLists
{
  public class AddItemsToFavoritesListsPage : BasePageModel
  {
    public AddItemsToFavoritesListsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byaddItemButton = By.Id("addContentListItem");
    private By _byAddSearchItem = By.Id("buttonAddItem");
    private By _byAddToListButtonDisabled = By.CssSelector(".theme-button-primary action-item btn-disabled");
    private By _byAssemblyDescription = By.CssSelector("[data-test-field='description']");
    private By _byBeginYourSearchImg = By.Id("begin-your-search");
    private By _byBtnSearch = By.Id("btnSearch");
    private By _byCatalogueNumber = By.CssSelector("[data-test-field='itemProps.catalogNumber']");
    private By _byCloseIcon = By.Id("closePanel");
    private By _byClosePanel = By.Id("closePanel");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSources = By.Id("content-sources");
    private By _byDeleteButton = By.Id("deleteContentListItem");
    private By _byFavoriteListItemRow = By.CssSelector("[data-test-field='itemProps.catalogNumber']");
    private By _byFirstAssemblyLibraryFolder = By.CssSelector("[data-test-row=\"0\"][data-test-field=\"name\"]");
    private By _byFirstItemListFolder = By.CssSelector("#categoryTreeList .dx-treelist-text-content");
    private By _byInfographicMessage = By.CssSelector(".infographic-message");
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byItemSource = By.CssSelector("[data-test-field=\"source\"]");
    private By _byManufacturer = By.CssSelector("[data-test-field = 'itemProps.manufacturerName']");
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalSubmit = By.Id("modalSubmit");
    private By _byNgOptionLabel = By.CssSelector(".ng-option-label");
    private By _byToastMessage = By.Id("toastSuccess");

    #endregion By locators

    #region Methods

    public void ClickAddItemsButton() => ActionsHelper.Click(_byaddItemButton);

    public void ClickAddToListButton() => ActionsHelper.Click(_byAddSearchItem);

    public void ClickCloseIcon() => ActionsHelper.Click(_byCloseIcon);

    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickFavoriteListItemRow() => ActionsHelper.Click(_byFavoriteListItemRow);

    public void ClickFirstAssemblyLibraryFolder() => ActionsHelper.Click(_byFirstAssemblyLibraryFolder);

    public void ClickFirstItemListFolder() => ActionsHelper.Click(_byFirstItemListFolder);

    public void ClickGrid(string title) => ActionsHelper.ClickOnEqualText(By.CssSelector($"div[title=\"{title.Replace("\"", "\\\"")}\"]"), title);

    public void ClickItemAt(string itemDescriptionText) => ActionsHelper.ClickOnEqualText(_byItemDescription, itemDescriptionText);

    public void ClickModalSubmitButton() => ActionsHelper.Click(_byModalSubmit);

    public void ClickSearchButton() => ActionsHelper.Click(_byBtnSearch);

    public int CountFavoriteItemListDisplayed() => ActionsHelper.ReturnCount(_byFavoriteListItemRow, Times.FIVE_SECONDS);

    public void EnterItemSearchText(string item) => ActionsHelper.SendKeys(_byContentSearchInput, item);

    public void MoveToContentSourcesDropdownArrow() => ActionsHelper.MoveToElement(_byContentSources);

    public string ReturnTextForItemSource(int index) => ActionsHelper.ReturnText(_byItemSource, index: index);

    public string ReturnTextForManufacturer(int index) => ActionsHelper.ReturnText(_byManufacturer, index: index);

    public void SelectContentSource(string provider) => ActionsHelper.ClickOnEqualText(_byNgOptionLabel, provider);

    public void WaitForAddToListButtonDisabledToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byAddToListButtonDisabled);

    public void WaitForAssemblyDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAssemblyDescription);

    public void WaitForBeginYourSearchIconToBeVisible() => ActionsHelper.IsElementVisible(_byBeginYourSearchImg);

    public void WaitForCancelButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalCancel);

    public void WaitForCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogueNumber);

    public void WaitForClosePanelToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byClosePanel);

    public void WaitForContentSearchInputToBeClickable() => WaitHelper.WaitUntilElementIsClickable(_byContentSearchInput);

    public void WaitForInfographicMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byInfographicMessage);

    public void WaitForItemDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemDescription);

    public void WaitForToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byToastMessage);

    public void WaitForToastMessageToNotBeVisible() => WaitHelper.WaitUntilElementIsInvisible(_byToastMessage);

    #endregion Methods
  }
}
