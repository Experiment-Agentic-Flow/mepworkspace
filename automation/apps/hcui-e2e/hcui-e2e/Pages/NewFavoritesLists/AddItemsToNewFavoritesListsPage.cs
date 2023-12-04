using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.NewFavoritesLists
{
  public class AddItemsToNewFavoritesListsPage : BasePageModel
  {
    public AddItemsToNewFavoritesListsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byaddItemButton = By.Id("addContentListItem");
    private By _byAddSearchItem = By.Id("add-search-item");
    private By _byAddToListButtonDisabled = By.CssSelector(".theme-button-primary action-item btn-disabled");
    private By _byBeginYourSearchImg = By.Id("beginYourSearchImg");
    private By _byBtnSearch = By.Id("btnSearch");
    private By _byCanCatalogNumber = By.CssSelector("[data-test-field='canCatalogueNumber']");
    private By _byCatalogueNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byCloseIcon = By.Id("closePanel");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSources = By.Id("content-sources");
    private By _byFirstItemListFolder = By.CssSelector(".dx-treelist-text-content");
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byAssemblyDescription = By.CssSelector("[data-test-field='name']");
    private By _byNgOptionLabel = By.CssSelector(".ng-option-label");
    private By _byToastMessage = By.Id("toastSuccess");
    private By _byUSCatalogNumber = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byClosePanel = By.Id("closePanel");

    #endregion By locators

    #region Methods

    public void WaitForClosePanelToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byClosePanel);

    public void ClickAddItemsButton() => ActionsHelper.Click(_byaddItemButton);

    public void ClickAddToListButton() => ActionsHelper.Click(_byAddSearchItem);

    public void ClickAssemblyAt(string assemblyDescriptionText) => ActionsHelper.ClickOnEqualText(_byAssemblyDescription, assemblyDescriptionText);

    public void ClickCAListAt(string catalogNumberText) => ActionsHelper.ClickOnEqualText(_byCanCatalogNumber, catalogNumberText);

    public void clickCloseIcon() => ActionsHelper.Click(_byCloseIcon);

    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);

    public void ClickFirstItemListFolder() => ActionsHelper.Click(_byFirstItemListFolder);

    public void ClickItemAt(string itemDescriptionText) => ActionsHelper.ClickOnEqualText(_byItemDescription, itemDescriptionText);

    public void ClickListAt(string catalogNumberText) => ActionsHelper.ClickOnEqualText(_byCatalogueNumber, catalogNumberText);

    public void ClickSearchButton() => ActionsHelper.Click(_byBtnSearch);

    public void ClickUSListAt(string catalogNumberText) => ActionsHelper.ClickOnEqualText(_byUSCatalogNumber, catalogNumberText);

    public void EnterItemSearchText(string item) => ActionsHelper.SendKeys(_byContentSearchInput, item);

    public void MoveToContentSourcesDropdownArrow() => ActionsHelper.MoveToElement(_byContentSources);

    public void SelectContentSource(string provider) => ActionsHelper.ClickOnEqualText(_byNgOptionLabel, provider);

    public void WaitForAddToListButtonDisabledToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byAddToListButtonDisabled);

    public void WaitForAssemblyDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAssemblyDescription);

    public void WaitForBeginYourSearchIconToBeVisible() => ActionsHelper.IsElementVisible(_byBeginYourSearchImg);

    public void WaitForCanCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCanCatalogNumber);

    public void WaitForCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogueNumber);

    public void WaitForContentSearchInputToBeClickable() => WaitHelper.WaitUntilElementIsClickable(_byContentSearchInput);

    public void WaitForContentSourcesToBeVisible() => WaitHelper.WaitUntilElementExists(_byContentSources);

    public void WaitForItemDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemDescription);

    public void WaitForToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byToastMessage);

    public void WaitForToastMessageToNotBeVisible() => WaitHelper.WaitUntilElementIsInvisible(_byToastMessage);

    public void WaitForUSCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byUSCatalogNumber);

    #endregion Methods
  }
}
