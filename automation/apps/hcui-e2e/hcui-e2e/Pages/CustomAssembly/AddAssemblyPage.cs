using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.CustomAssembly
{
  public class AddAssemblyPage : BasePageModel
  {
    public AddAssemblyPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAddButton = By.Id("addButton");
    private By _byAddCustomItem = By.CssSelector("div.custom-items-search-panel div button[type='button']");
    private By _byAddItemButton = By.CssSelector(".aseembly-item-search-grid #buttonAddItem");
    private By _byAllContentSourcesDisplayed = By.CssSelector(".ng-option-label");
    private By _byClosePanel = By.CssSelector("#takeoffAssemblyItemSearch #closePanel");
    private By _byContentSearchInput = By.CssSelector("mep-content-search[data-test='assembly-item-search-library'] input[id='contentSearchInput']");
    private By _byContentSources = By.CssSelector(".aseembly-item-search-grid #content-sources");
    private By _byCustomItemLink = By.CssSelector(".aseembly-item-search-toolbar #estimateTakeoffCustomItem");
    private By _byEstimateTakeoffSearch = By.Id("estimateTakeoffSearch");
    private By _byFavoritesFirstItem = By.CssSelector(".assembly-item-search-panel #categoryTreeList [aria-level = '1'] [aria-colindex = '1']");
    private By _byFavoritesLink = By.CssSelector(".aseembly-item-search-toolbar #favoritesTakeoff");
    private By _byGreenToastMessage = By.Id("dx-toast-message");
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byLibraryLink = By.CssSelector(".aseembly-item-search-toolbar #estimateTakeoffSearch");
    private By _bySearchButton = By.CssSelector("mep-content-search[data-test='assembly-item-search-library'] button[id='btnSearch']");
    private By _bySelectFirstRow = By.CssSelector("[data-test-field='catalogNumber']");
    private By _byNewFavSelectFirstRow = By.CssSelector("[data-test-field = \"itemProps.catalogNumber\"]");

    #endregion By locators

    #region Methods

    public void ClickAddButton() => ActionsHelper.Click(_byAddButton);

    public void ClickAddCustomItem() => ActionsHelper.Click(_byAddCustomItem);

    public void ClickAddItem() => ActionsHelper.Click(_byAddItemButton);

    public void ClickClosePanel() => ActionsHelper.Click(_byClosePanel);

    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);

    public void ClickCustomItemLink() => ActionsHelper.Click(_byCustomItemLink);

    public void ClickFavoritesFirstItem(int index)
    {
      if (index == 0)
      {
        ActionsHelper.Click(_byFavoritesFirstItem);
      }
      else
      {
        ActionsHelper.Click(_byFavoritesFirstItem, index: index);
      }
    }

    public void ClickFavoritesLink() => ActionsHelper.Click(_byFavoritesLink);

    public void ClickFirstDataRow() => ActionsHelper.Click(_bySelectFirstRow);

    public void ClickNewFavFirstDataRow() => ActionsHelper.Click(_byNewFavSelectFirstRow);

    public void ClickLibraryLink() => ActionsHelper.Click(_byLibraryLink);

    public void ClickSearchButton() => ActionsHelper.Click(_bySearchButton);

    public void EnterDataInContentSourceSearchTextbox(string data) => ActionsHelper.SendKeys(_byContentSearchInput, data);

    public void SelectContentSource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllContentSourcesDisplayed, contentSource);

    public void WaitforAssemblyDescriptionToBeVisible() => WaitHelper.WaitUntilAllElementsAreVisible(_byItemDescription);

    public void WaitForCusomItemLinkToBeClickable() => WaitHelper.WaitUntilElementIsClickable(_byCustomItemLink);

    public void WaitForGreenToastMessageToBeInVisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);

    public void WaitforLibraryLinkToBeVisible() => WaitHelper.WaitUntilAllElementsAreVisible(_byEstimateTakeoffSearch);

    #endregion Methods
  }
}
