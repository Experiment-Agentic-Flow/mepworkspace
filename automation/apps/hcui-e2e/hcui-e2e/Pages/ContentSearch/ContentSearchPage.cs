using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace hcui_e2e.Pages.ContentSearch
{
  public class ContentSearchPage : BasePageModel
  {
    public ContentSearchPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {

    }

    // By elements
    By _bySpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");

    // IReadOnlyCollection<IWebElement elements
    private IReadOnlyCollection<IWebElement> _allCatalogNumbersDisplayed => WebDriver.FindElements(By.CssSelector("[data-test-field=\"canCatalogueNumber\"]"));
    private IReadOnlyCollection<IWebElement> _allContentSourcesDisplayed => WebDriver.FindElements(By.CssSelector("[class=\"ng-option-label\"]"));
    private IReadOnlyCollection<IWebElement> _allItemDescriptionsDisplayed => WebDriver.FindElements(By.CssSelector("[data-test-field=\"description\"]"));

    // IWebElement elements
    private IWebElement _auditTrailLink => WebDriver.FindElement(By.Id("estimateTakeoffAuditTrail"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("cancelButton")); 
    private IWebElement _contentSourcesDropdownArrow => WebDriver.FindElement(By.Id("content-sources"));
    private IWebElement _commitButton => WebDriver.FindElement(By.Id("submitButton"));    
    private IWebElement _contentSourceSearchTextbox => WebDriver.FindElement(By.Id("contentSearchInput"));
    private IWebElement _firstDataTestRow => WebDriver.FindElement(By.CssSelector("[data-test-row=\"0\"]"));
    private IWebElement _libraryLink => WebDriver.FindElement(By.Id("estimateTakeoffSearch"));
    private IWebElement _searchButton => WebDriver.FindElement(By.Id("btnSearch"));
    private IWebElement _takeoffButton => WebDriver.FindElement(By.Id("add-search-item"));
    private IWebElement _quantityTextbox => WebDriver.FindElement(By.CssSelector("[class=\"dx-texteditor-input\"]"));

    // methods
    public void ClickAuditTrailLink() => ActionsHelper.Click(_auditTrailLink);

    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton); 

    public void ClickCommitButton() => ActionsHelper.Click(_commitButton);

    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_contentSourcesDropdownArrow);

    public void ClickFirstCatalogNumber() => ActionsHelper.Click(_allCatalogNumbersDisplayed.ElementAt(0));

    public void ClickFirstDataRow() => ActionsHelper.Click(_firstDataTestRow);

    public void ClickFirstItemDescription() => ActionsHelper.Click(_allItemDescriptionsDisplayed.ElementAt(0));

    public void ClickLibraryLink() => ActionsHelper.Click(_libraryLink);

    public void ClickSearchButton() => ActionsHelper.Click(_searchButton);

    public void ClickSpecificCatalogNumber(string catalogNumber) => ActionsHelper.ClickSpecificRecord(_allCatalogNumbersDisplayed, catalogNumber);    

    public void ClickTakeoffButton() => ActionsHelper.Click(_takeoffButton);

    public void EnterDataInContentSourceSearchTextbox(string data) => ActionsHelper.SendKeys(_contentSourceSearchTextbox, data);

    public void EnterDataInQuantityTextbox(string data) => ActionsHelper.SendKeys(_quantityTextbox, data);

    public void SelectContentSource(string contentSource) => ActionsHelper.ClickSpecificRecord(_allContentSourcesDisplayed, contentSource);

    public void WaitForSpinnerIconToBeInvisible() => ActionsHelper.IsElementInvisible(_bySpinner);
  }
}
