using hcui_e2e.Helpers.Content;
using MEP.automation.core;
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
    private By _byAddCustomItem = By.CssSelector("div[class='custom-items-search-panel'] div button[type='button']");
    private By _byAddItemButton = By.XPath("//mep-content-search[@data-test='assembly-item-search-library']//button[@id='add-search-item']");
    private By _byAllContentSourcesDisplayed = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byClosePanel = By.CssSelector("mep-slider-panel[id='estimateTakeoffAssemblyItemSearch'] i[class='ticons ticons-content_close']");
    private By _byContentSearchInput = By.CssSelector("mep-content-search[data-test='assembly-item-search-library'] input[id='contentSearchInput']");
    private By _byContentSources = By.CssSelector(".aseembly-item-search-grid #content-sources");
    private By _byCustomItemLink = By.CssSelector(".aseembly-item-search-toolbar #estimateTakeoffCustomItem");
    private By _byEstimateTakeoffSearch = By.Id("estimateTakeoffSearch");
    private By _byFirstItemListName = By.XPath("//div[contains(text(),'TestItemListName')]");
    private By _byItemDescription = By.CssSelector("[data-test-field=\"itemDescription\"]");
    private By _byLibraryLink = By.CssSelector(".aseembly-item-search-toolbar #estimateTakeoffSearch");
    private By _bySearchButton = By.CssSelector("mep-content-search[data-test='assembly-item-search-library'] button[id='btnSearch']");
    private By _bySelectFirstRow = By.CssSelector("[data-test-field=\"itemType\"]");

    #endregion

    #region Methods

    public void ClickCustomItemLink() => ActionsHelper.Click(_byCustomItemLink);
    public void ClickLibraryLink() => ActionsHelper.Click(_byLibraryLink);
    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);
    public void ClickAddButton() => ActionsHelper.Click(_byAddButton);
    public void ClickFirstDataRow() => ActionsHelper.Click(_bySelectFirstRow);
    public void ClickAddCustomItem() => ActionsHelper.Click(_byAddCustomItem);
    public void ClickAddItem() => ActionsHelper.Click(_byAddItemButton);
    public void ClickClosePanel() => ActionsHelper.Click(_byClosePanel);
    public void ClickFirstItemListName() => ActionsHelper.Click(_byFirstItemListName);
    public void ClickSearchButton() => ActionsHelper.Click(_bySearchButton);
    public void EnterDataInContentSourceSearchTextbox(string data) => ActionsHelper.SendKeys(_byContentSearchInput, data);
    public void SelectContentSource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllContentSourcesDisplayed, contentSource);
    public void WaitForCusomItemLinkToBeClickable() => WaitHelper.WaitUntilElementIsClickable(_byCustomItemLink);
    public void WaitforAssemblyDescriptionToBeVisible() => WaitHelper.WaitUntilAllElementsAreVisible(_byItemDescription);
    public void WaitforLibraryLinkToBeVisible() => WaitHelper.WaitUntilAllElementsAreVisible(_byEstimateTakeoffSearch);

    #endregion
  }
}
