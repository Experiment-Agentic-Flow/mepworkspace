using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.Takeoff
{
  [Binding]
  public class AddItemsPage : BasePageModel
  {
    public AddItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // By elements
    private By _byAddSearchItem = By.Id("add-search-item");
    private By _byAddToListButtonDisabled = By.CssSelector("[class=\"theme-button-primary action-item btn-disabled\"]");
    private By _byAssembliesSearch = By.Id("assembliesSearch");
    private By _byAssemblyDescription = By.CssSelector("[data-test-field=\"name\"]");
    private By _byBeginYourSearchImg = By.Id("beginYourSearchImg");
    private By _byBtnSearch = By.Id("btnSearch");
    private By _byCanCatalogNumber = By.CssSelector("[data-test-field=\"canCatalogueNumber\"]");
    private By _byCatalogueNumber = By.CssSelector("[data-test-field=\"catalogueNumber\"]");
    private By _byCloseIcon = By.Id("closePanel");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSources = By.Id("content-sources");
    private By _byNgOptionLabel = By.ClassName("ng-option-label");
    private By _bySpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byToastMessage = By.Id("toastSuccess");
    private By _byUSCatalogNumber = By.CssSelector("[data-test-field=\"usCatalogueNumber\"]");

    // IWebElement
    private IWebElement _addToListButton => WebDriver.FindElement(_byAddSearchItem);
    private IWebElement _assembliesSearch => WebDriver.FindElement(_byAssembliesSearch);
    private IWebElement _closeIcon => WebDriver.FindElement(_byCloseIcon);
    private IWebElement _contentSourcesDropdownArrow => WebDriver.FindElement(_byContentSources);
    private IWebElement _searchButton => WebDriver.FindElement(_byBtnSearch);
    private IWebElement _searchTextBox => WebDriver.FindElement(_byContentSearchInput);

    // IReadOnlyCollection
    private IReadOnlyCollection<IWebElement> _allAssembliesReturned => WebDriver.FindElements(_byAssemblyDescription);
    private IReadOnlyCollection<IWebElement> _allCAItemsReturned => WebDriver.FindElements(_byCanCatalogNumber);
    private IReadOnlyCollection<IWebElement> _allItemsReturned => WebDriver.FindElements(_byCatalogueNumber);
    private IReadOnlyCollection<IWebElement> _allUSItemsReturned => WebDriver.FindElements(_byUSCatalogNumber);
    private IReadOnlyCollection<IWebElement> _contentSourceToSelect => WebDriver.FindElements(_byNgOptionLabel);
    // Methods
    public void AddSearchItemIsClickable() => WaitHelper.WaitUntilElementToBeClickable(_addToListButton);
    public void ClickAddToListButton() => ActionsHelper.Click(_addToListButton);
    public void ClickAssembliesSearch() => ActionsHelper.Click(_assembliesSearch);
    public void ClickAssemblyListAt(string assemblyName) => ActionsHelper.ClickOnMatchingText(_allAssembliesReturned.ElementAt(0), assemblyName, _allAssembliesReturned);
    public void WaitForAddToListButtonDisabledToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byAddToListButtonDisabled);
    public void ClickCAListAt(string catalogNumberText) => ActionsHelper.ClickOnMatchingText(_allCAItemsReturned.ElementAt(0), catalogNumberText, _allCAItemsReturned);
    public void clickCloseIcon() => ActionsHelper.Click(_closeIcon);
    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_contentSourcesDropdownArrow);    
    public void ClickListAt(string catalogNumberText) => ActionsHelper.ClickOnMatchingText(_allItemsReturned.ElementAt(0), catalogNumberText, _allItemsReturned);    
    public void ClickSearchButton() => ActionsHelper.Click(_searchButton);
    public void ClickSearchTextBox() => ActionsHelper.Click(_searchTextBox);
    public void ClickUSListAt(string catalogNumberText) => ActionsHelper.ClickOnMatchingText(_allUSItemsReturned.ElementAt(0), catalogNumberText, _allUSItemsReturned);
    public void EnterItemSearchText(string item) => ActionsHelper.SendKeys(_searchTextBox, item);    
    public void SelectContentSource(string provider) => _contentSourceToSelect.First(x => x.Text == provider).Click();
    public void WaitForAssemblyDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAssemblyDescription);
    public void WaitForBeginYourSearchIconToBeVisible() => ActionsHelper.IsElementVisible(_byBeginYourSearchImg);
    public void WaitForCanCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCanCatalogNumber);
    public void WaitForCatalogNumberToBeClickable() => WaitHelper.WaitUntilElementToBeClickable(_allItemsReturned.ElementAt(0));
    public void WaitForCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogueNumber);
    public void WaitForContentSourcesToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byContentSources);
    public void WaitForSpinnerIconToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_bySpinner);
    public void WaitForToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byToastMessage);
    public void WaitForToastMessageToNotBeVisible() => WaitHelper.WaitUntilElementIsInvisible(_byToastMessage);
    public void WaitForUSCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byUSCatalogNumber);
    public void WaitForUSlistToBeClickable(int elementNo) => WaitHelper.WaitUntilElementToBeClickable(_allUSItemsReturned.ElementAt(elementNo));
  }
}
