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

    // By element

    By _byCancelButton = By.Id("cancelButton");
    By _byColumnPicker = By.Id("columnPicker");
    By _byContentSearchInput = By.Id("contentSearchInput");
    By _byContentSources = By.Id("content-sources");
    By _byCountTxtBox = By.CssSelector("#countInput > div > div.dx-texteditor-input-container > input");
    By _byEstimateTakeoffAuditTrail = By.Id("estimateTakeoffAuditTrail");
    By _byFirstDataTestRow = By.CssSelector("[data-test-row=\"0\"]");
    By _byLengthTxtBox = By.CssSelector("#lengthInput > div > div.dx-texteditor-input-container > input");
    By _byLibraryLink = By.Id("estimateTakeoffSearch");
    By _byMeasureTypeSelect = By.Id("measureTypeSelect");
    By _byPriceField = By.CssSelector("[class=\"fudge\"]");
    By _byQuantityTextbox = By.CssSelector("#quantityInput > div > div.dx-texteditor-input-container > input");
    By _bySearchButton = By.Id("btnSearch");
    By _bySpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    By _bySubmitButton = By.Id("submitButton");
    By _byTakeoffButton = By.Id("add-search-item");
    
  
    
    // IReadOnlyCollection<IWebElement elements

    private IReadOnlyCollection<IWebElement> _allUSCatalogNumbersDisplayed => WebDriver.FindElements(By.CssSelector("[data-test-field=\"cataloguNumber\"]"));
    private IReadOnlyCollection<IWebElement> _allContentSourcesDisplayed => WebDriver.FindElements(By.CssSelector("[class=\"ng-option-label\"]"));
   

    // IWebElement elements
    private IWebElement _auditTrailLink => WebDriver.FindElement(_byEstimateTakeoffAuditTrail);
    private IWebElement _cancelButton => WebDriver.FindElement(_byCancelButton);
    private IWebElement _columnPicker => WebDriver.FindElement(_byColumnPicker);
    private IWebElement _contentSourcesDropdownArrow => WebDriver.FindElement(_byContentSources);
    private IWebElement _commitButton => WebDriver.FindElement(_bySubmitButton);
    private IWebElement _contentSourceSearchTextbox => WebDriver.FindElement(_byContentSearchInput);
    private IWebElement _countTxtBox => WebDriver.FindElement(_byCountTxtBox);
    private IWebElement _firstDataTestRow => WebDriver.FindElement(_byFirstDataTestRow);
    private IWebElement _lengthTxtBox => WebDriver.FindElement(_byLengthTxtBox);
    private IWebElement _libraryLink => WebDriver.FindElement(_byLibraryLink);
    private IWebElement _measureTypeSelect => WebDriver.FindElement(_byMeasureTypeSelect);
    private IWebElement _quantityTextbox => WebDriver.FindElement(_byQuantityTextbox);
    private IWebElement _searchButton => WebDriver.FindElement(_bySearchButton);
    private IWebElement _takeoffButton => WebDriver.FindElement(_byTakeoffButton);
   
    
    // methods
    public void ClickAuditTrailLink() => ActionsHelper.Click(_auditTrailLink);
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);
    public void ClickColumnPicker() => ActionsHelper.Click(_columnPicker);
    public void ClickCommitButton() => ActionsHelper.Click(_commitButton);
    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_contentSourcesDropdownArrow);
    public void ClickFirstDataRow() => ActionsHelper.Click(_firstDataTestRow);
    public void ClickLibraryLink() => ActionsHelper.Click(_libraryLink);
    public void ClickMeasureTypeSelect() => ActionsHelper.Click(_measureTypeSelect);
    public void ClickSearchButton() => ActionsHelper.Click(_searchButton);
    public void ClickTakeoffButton()
    {
      ActionsHelper.Click(_takeoffButton);
      WaitHelper.WaitUntilElementIsVisible(By.Id("cancelButton"));
      WaitHelper.WaitUntilElementIsVisible(By.Id("submitButton"));
    }
    public void EnterDataInContentSourceSearchTextbox(string data) => ActionsHelper.SendKeys(_contentSourceSearchTextbox, data);
    public void EnterDataInQuantityTextbox(string data) => ActionsHelper.ClearAndSendKeys(_quantityTextbox, data);
    public void EnterDataInCountTextbox(string data) =>  ActionsHelper.SendKeys(_countTxtBox, data);
    public void EnterDataInLengthTextbox(string data) => ActionsHelper.SendKeys(_lengthTxtBox, data);
    public void SelectContentSource(string contentSource) => ActionsHelper.ClickSpecificRecord(_allContentSourcesDisplayed, contentSource);
    public void WaitForSpinnerIconToBeInvisible() => ActionsHelper.IsElementInvisible(_bySpinner);  
    public void WaitForPriceFieldToBeVisible() => ActionsHelper.IsElementVisible(_byPriceField,50);
    public bool WaitFortoprow() => ActionsHelper.IsElementDisplayed(_allUSCatalogNumbersDisplayed.ElementAt(0));
    
  }
}
