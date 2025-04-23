using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.CostLibraries
{
  public class ItemsPage : BasePageModel
  {

    public ItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    #region // By Locators
    private By _byAddButton = By.Id("add-itemButton");
    private By _byCostLibraryBreadcrumb = By.Id("bcrumb1");
    private By _byCostTypeDropdownButton = By.CssSelector("button[id*=':costTypes']");
    private By _byCostTypeDropdownList = By.CssSelector("ul[id*=':costTypesList']");
    private By _byFormulaDropdownButton = By.CssSelector($"div[id*=':formulaIdBar']");
    private By _byFormulaAreaOption = By.CssSelector("li[title=\"Area of Length x Height\"][tabindex=\"-1\"][class*=\"dropdown-item\"]");
    private By _byGreenMessage = By.CssSelector("div.cdk-virtual-scroll-spacer");
    private By _byItemCode = By.Id("item::code");
    private By _byItemDescriptionTextInput = By.CssSelector("input[id*=':description']");
    private By _byLaborCheckboxLabel = By.XPath("//span[@title='Labor']");
    private By _byMoreButton = By.CssSelector("button[id='Button']");
    private By _byMoreDelete = By.Id("bsdropdown-noroute-item-Delete");
    private By _byMoreDuplicate = By.Id("bsdropdown-noroute-item-Duplicate");
    private By _byTakeoffUnitDropdownButton = By.CssSelector($"div[id*=':takeoffUnitButton']");
    private By _byTakeoffUnitAcreOption = By.CssSelector("li[title=\"acre\"][tabindex=\"-1\"][class*=\"dropdown-item\"]");
    private By _byTaxableDropdownButton = By.CssSelector("div[id*=':isTaxable'] span");
    private By _byTaxableOption = By.CssSelector("a[name='dropdownitem'][title='Yes']");

    #endregion // By Locators

    #region // Methods
    public void ClickAddButton() => ActionsHelper.Click(_byAddButton);
    public void ClickCostLibraryBreadcrumb() => ActionsHelper.Click(_byCostLibraryBreadcrumb);
    public void ClickCostTypeDropdownButton() => ActionsHelper.Click(_byCostTypeDropdownButton);
    public void ClickCostTypeDropdownList() => ActionsHelper.Click(_byLaborCheckboxLabel);
    public void ClickFormulaDropdownButton() => ActionsHelper.Click(_byFormulaDropdownButton);
    public void ClickFormulaAreaOption() => ActionsHelper.Click(_byFormulaAreaOption);
    public void ClickItemCode() => ActionsHelper.Click(_byItemCode);
    public void ClickMoreButton(int index) => ActionsHelper.Click(_byMoreButton, index);
    public void ClickMoreDelete(int index) => ActionsHelper.Click(_byMoreDelete, index);
    public void ClickMoreDuplicate(int index) => ActionsHelper.Click(_byMoreDuplicate, index);
    public void ClickTakeoffUnitDropdownButton() => ActionsHelper.Click(_byTakeoffUnitDropdownButton);
    public void ClickTakeoffUnitAcreOption() => ActionsHelper.Click(_byTakeoffUnitAcreOption);
    public void ClickTaxableDropdownButton() => ActionsHelper.Click(_byTaxableDropdownButton);
    public void ClickTaxableOption() => ActionsHelper.Click(_byTaxableOption);
    public void EnterItemCode(string code) => ActionsHelper.SendKeys(_byItemCode, code);
    public void EnterItemDescription(int index, string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description, index);
    public bool IsGreenMessageDisplayed() => ActionsHelper.IsElementDisplayed(_byGreenMessage, 10);
    public void PressEnterOnItemCode(string code) => ActionsHelper.SendKeys(_byItemCode, Keys.Enter);
    public void WaitUntilCostTypeDropdownListIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byCostTypeDropdownList);

    #endregion // Methods
  }
}
