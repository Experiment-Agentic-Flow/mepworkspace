using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.Takeoff
{
  [Binding]
  public class AddItemsPage : BasePageModel
  {
    // By elements
    private By _byAddSearchItem = By.Id("add-search-item");
    private By _byBtnSearch = By.Id("btnSearch");
    private By _byCanCatalogNumber = By.CssSelector("[data-test-field=\"canCatalogueNumber\"]");
    private By _byCatalogueNumber = By.CssSelector("[data-test-field=\"catalogueNumber\"]");   
    private By _byCloseIcon = By.CssSelector("*[class$='ticons-content_close']");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSources = By.Id("content-sources");
    private By _byNgOptionLabel = By.ClassName("ng-option-label");
    private By _byUSCatalogNumber = By.CssSelector("[data-test-field=\"usCatalogueNumber\"]");


    private IWebElement _addToListButton => WebDriver.FindElement(_byAddSearchItem);
    private IReadOnlyCollection<IWebElement> _allCAItemsReturned => WebDriver.FindElements(_byCanCatalogNumber);
    private IReadOnlyCollection<IWebElement> _allItemsReturned => WebDriver.FindElements(_byCatalogueNumber);
    private IReadOnlyCollection<IWebElement> _allUSItemsReturned => WebDriver.FindElements(_byUSCatalogNumber);
    private IWebElement _closeIcon => WebDriver.FindElement(_byCloseIcon);
    private IWebElement _contentSourcesDropdownArrow => WebDriver.FindElement(_byContentSources);
    private IReadOnlyCollection<IWebElement> _contentSourceToSelect => WebDriver.FindElements(_byNgOptionLabel);
    private IWebElement _searchButton => WebDriver.FindElement(_byBtnSearch);
    private IWebElement _searchTextBox => WebDriver.FindElement(_byContentSearchInput);   

    public AddItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    WebDriverManager _webDriverManager;
    public void ClickAddToListButton() => ActionsHelper.Click(_addToListButton);
    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_contentSourcesDropdownArrow);
    public void clickCloseIcon() => ActionsHelper.Click(_closeIcon);
    public void ClickListAt(int elementNo) => ActionsHelper.DoubleClick(_allItemsReturned.ElementAt(elementNo), _byCatalogueNumber); 
    public void ClickCAListAt(int elementNo) => ActionsHelper.DoubleClick(_allCAItemsReturned.ElementAt(elementNo), _byCanCatalogNumber);
    public void ClickSearchButton() => ActionsHelper.Click(_searchButton);
    public void ClickSearchTextBox() => ActionsHelper.Click(_searchTextBox);
    public void ClickUSListAt(int elementNo) => ActionsHelper.DoubleClick(_allUSItemsReturned.ElementAt(elementNo), _byUSCatalogNumber);
    public void EnterItemSearchText(string item) => ActionsHelper.SendKeys(_searchTextBox, item);
    public void AddSearchItemIsClickable() => WaitHelper.WaitUntilElementToBeClickable(_addToListButton);
    public void SelectContentSource(string provider) => _contentSourceToSelect.First(x => x.Text == provider).Click();
    public void WaitForBeginYourSearchIconToBeVisible() => ActionsHelper.IsElementVisible(By.Id("beginYourSearchImg"));
    public void WaitForContentSourcesToBeVisible() => ActionsHelper.IsElementVisible(By.Id("content-sources"));
    public void WaitForSpinnerIconToBeInvisible() => ActionsHelper.IsElementInvisible(By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]"));
    public void WaitForUSlistToBeClickable(int elementNo) => WaitHelper.WaitUntilElementToBeClickable(_allUSItemsReturned.ElementAt(elementNo), 1000);
  }
}
