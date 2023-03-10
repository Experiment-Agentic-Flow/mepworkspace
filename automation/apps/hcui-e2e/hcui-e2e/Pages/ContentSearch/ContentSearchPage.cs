using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.ContentSearch
{
  public class ContentSearchPage : BasePageModel
  {
    public ContentSearchPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {

    }

    #region By locators

    private By _byAllAssemblySourcesDisplayed = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byAllContentSourcesDisplayed = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byAssemblyLink = By.Id("assembliesTakeoff");
    private By _byAssemblySearchInput = By.Id("contentSearchInput");
    private By _byAssemblySources = By.Id("content-sources");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byColumnPicker = By.Id("columnPicker");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byContentSources = By.Id("content-sources");
    private By _byCountTxtBox = By.CssSelector("#countInput > div > div.dx-texteditor-input-container > input");
    private By _byEstimateTakeoffAuditTrail = By.Id("estimateTakeoffAuditTrail");
    private By _byFirstDataTestRow = By.CssSelector("[data-test-row=\"0\"]");
    private By _byLengthTxtBox = By.CssSelector("#lengthInput > div > div.dx-texteditor-input-container > input");
    private By _byLibraryLink = By.Id("estimateTakeoffSearch");
    private By _byPriceField = By.CssSelector("[data-test-field=\"price\"]");
    private By _byQuantityTextbox = By.CssSelector("#quantityInput > div > div.dx-texteditor-input-container > input");
    private By _bySearchButton = By.Id("btnSearch");
    private By _bySpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _bySubmitButton = By.Id("submitButton");
    private By _byTakeoffButton = By.Id("add-search-item");

    #endregion

    #region methods

    public void ClickAuditTrailLink() => ActionsHelper.Click(_byEstimateTakeoffAuditTrail);
    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);
    public void ClickColumnPicker() => ActionsHelper.Click(_byColumnPicker);
    public void ClickCommitButton() => ActionsHelper.Click(_bySubmitButton);
    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);
    public void ClickFirstDataRow() => ActionsHelper.Click(_byFirstDataTestRow);
    public void ClickLibraryLink() => ActionsHelper.Click(_byLibraryLink);
    public void ClickAssembliesLink() => ActionsHelper.Click(_byAssemblyLink);
    public void ClickAssemblySourcesDropdownArrow() => ActionsHelper.Click(_byAssemblySources);
    public void SelectAssemblySource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllAssemblySourcesDisplayed, contentSource);
    public void EnterDataInAssemblySourceSearchTextbox(string searchText) => ActionsHelper.SendKeys(_byAssemblySearchInput, searchText);
    public void ClickSearchButton() => ActionsHelper.Click(_bySearchButton);
    public void ClickTakeoffButton()
    {
      ActionsHelper.Click(_byTakeoffButton);

      WaitHelper.WaitUntilElementIsVisible(_byCancelButton);

      WaitHelper.WaitUntilElementIsVisible(_bySubmitButton);
    }
    public void EnterDataInContentSourceSearchTextbox(string data) => ActionsHelper.SendKeys(_byContentSearchInput, data);
    public void EnterDataInQuantityTextbox(string data) => ActionsHelper.SendKeys(_byQuantityTextbox, data);
    public void EnterDataInCountTextbox(string data) => ActionsHelper.SendKeys(_byCountTxtBox, data);
    public void EnterDataInLengthTextbox(string data) => ActionsHelper.SendKeys(_byLengthTxtBox, data);
    public void SelectContentSource(string contentSource) => ActionsHelper.ClickOnEqualText(_byAllContentSourcesDisplayed, contentSource);
    public void WaitForSpinnerIconToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_bySpinner);
    public void WaitForPriceFieldToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byPriceField, Times.FIVE_SECONDS);

    #endregion

  }
}
