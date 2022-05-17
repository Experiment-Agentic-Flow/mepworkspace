using MEP.automation.core;
using MEP.automation.core.Helper;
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
  public class SearchPage : BasePageModel
  {

    private IWebElement _addToListButton => WebDriver.FindElement(By.Id("add-search-item"));
    private IReadOnlyCollection<IWebElement> _allItemsReturned => WebDriver.FindElements(By.CssSelector("[data-test-field=\"catalogueNumber\"]"));
    private IReadOnlyCollection<IWebElement> _allUSItemsReturned => WebDriver.FindElements(By.CssSelector("[data-test-field=\"usCatalogueNumber\"]"));

    private IReadOnlyCollection<IWebElement> _allCAItemsReturned => WebDriver.FindElements(By.CssSelector("[data-test-field=\"canCatalogueNumber\"]"));
    private IWebElement _closeIcon => WebDriver.FindElement(By.CssSelector("*[class$='ticons-content_close']"));
    private IWebElement _contentSourcesDropdownArrow => WebDriver.FindElement(By.Id("content-sources"));
    private IReadOnlyCollection<IWebElement> _contentSourceToSelect => WebDriver.FindElements(By.ClassName("ng-option-label"));
    private IWebElement _searchButton => WebDriver.FindElement(By.Id("btnSearch"));
    private IWebElement _searchTextBox => WebDriver.FindElement(By.Id("contentSearchInput"));   

    public SearchPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    WebDriverManager _webDriverManager;
    public void ClickAddToListButton() => ActionsHelper.Click(_addToListButton);
    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_contentSourcesDropdownArrow);
    public void clickCloseIcon() => ActionsHelper.Click(_closeIcon);
    public void ClickListAt(int elementNo) => ActionsHelper.DblClick(_allItemsReturned.ElementAt(elementNo));
    public void ClickCAListAt(int elementNo) => ActionsHelper.DblClick(_allCAItemsReturned.ElementAt(elementNo));
    public void ClickSearchButton() => ActionsHelper.Click(_searchButton);
    public void ClickSearchTextBox() => ActionsHelper.Click(_searchTextBox);
    public void ClickUSListAt(int elementNo) => ActionsHelper.DblClick(_allUSItemsReturned.ElementAt(elementNo));
    public void EnterItemSearchText(string item) => ActionsHelper.SendKeys(_searchTextBox, item);
    public void SelectContentSource(string provider) => _contentSourceToSelect.First(x => x.Text == provider).Click();
    public void WaitForSpinnerIconToBeInvisible() => ActionsHelper.IsElementInvisible(By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]"));
    
    

  }
}
