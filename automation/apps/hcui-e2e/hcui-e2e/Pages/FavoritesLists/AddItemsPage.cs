using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Takeoff
{
  public class AddItemsPage : BasePageModel
  {
    public AddItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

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
    private By _byUSCatalogNumber = By.CssSelector("[data-test-field=\"catalogNumber\"]");


    #endregion

    #region Methods

    public void ClickAddToListButton() => ActionsHelper.Click(_byAddSearchItem);
    public void ClickAssembliesSearch() => ActionsHelper.Click(_byAssembliesSearch);
    public void ClickAssemblyListAt(string assemblyName) => ActionsHelper.ClickOnEqualText(_byAssemblyDescription, assemblyName);
    public void WaitForAddToListButtonDisabledToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byAddToListButtonDisabled);
    public void ClickCAListAt(string catalogNumberText) => ActionsHelper.ClickOnEqualText(_byCanCatalogNumber, catalogNumberText);
    public void clickCloseIcon() => ActionsHelper.Click(_byCloseIcon);
    public void ClickContentSourcesDropdownArrow() => ActionsHelper.Click(_byContentSources);    
    public void ClickListAt(string catalogNumberText) => ActionsHelper.ClickOnEqualText(_byCatalogueNumber, catalogNumberText);    
    public void ClickSearchButton() => ActionsHelper.Click(_byBtnSearch);
    public void ClickUSListAt(string catalogNumberText) => ActionsHelper.ClickOnEqualText(_byUSCatalogNumber, catalogNumberText);
    public void EnterItemSearchText(string item) => ActionsHelper.SendKeys(_byContentSearchInput, item);    
    public void SelectContentSource(string provider) => ActionsHelper.ClickOnEqualText(_byNgOptionLabel,provider);
    public void WaitForAssemblyDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAssemblyDescription);
    public void WaitForBeginYourSearchIconToBeVisible() => ActionsHelper.IsElementVisible(_byBeginYourSearchImg);
    public void WaitForCanCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCanCatalogNumber);
    public void WaitForCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogueNumber);
    public void WaitForContentSourcesToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byContentSources);
    public void WaitForSpinnerIconToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_bySpinner);
    public void WaitForToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byToastMessage);
    public void WaitForToastMessageToNotBeVisible() => WaitHelper.WaitUntilElementIsInvisible(_byToastMessage);
    public void WaitForUSCatalogNumberToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byUSCatalogNumber);

    #endregion
  }
}
