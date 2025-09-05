using MEP.automation.core;
using MEP.automation.core.Values;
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
    private By _byCostTypeDropdownButton = By.CssSelector("[data-test-field='edit-item-costTypes-button']");
    private By _byCostTypeDropdownList = By.CssSelector("[data-test-field='edit-item-costTypes-list']");
    private By _byFormulaDropdownButton = By.CssSelector("[data-test-field='edit-item-formulaId-bar']");
    private By _byFormulaAreaOption = By.CssSelector("[data-test-field='edit-item-formulaId-1']");
    private By _byGreenMessage = By.CssSelector("div.cdk-virtual-scroll-spacer");
    private By _byItemCode = By.CssSelector("[data-test-field='edit-item-code']");
    private By _byItemDescriptionTextInput = By.CssSelector("[data-test-field='edit-item-description']");
    private By _byItemRowSelection = By.CssSelector(".cdk-virtual-scroll-content-wrapper .item-row.item-table-row");
    private By _byLaborCheckboxLabel = By.CssSelector("[data-test-field='edit-item-costTypes-0']");
    private By _byMoreButton = By.Id("Button");
    private By _byMoreDelete = By.Id("bsdropdown-noroute-item-Delete");
    private By _byMoreDuplicate = By.Id("bsdropdown-noroute-item-Duplicate");
    private By _byTakeoffUnitDropdownButton = By.CssSelector("[data-test-field='edit-item-takeoffUnit-bar']");
    private By _byTakeoffUnitDropdownList = By.CssSelector("[data-test-field='edit-item-takeoffUnit']");
    private By _byTakeoffUnitAcreOption = By.CssSelector("[data-test-field='edit-item-takeoffUnit-1']");
    private By _byTaxableDropdownButton = By.CssSelector("[data-test-field='edit-item-isTaxable-button']");
    private By _byTaxableOption = By.CssSelector("[data-test-field='edit-item-isTaxable-1']");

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
    public void ClickTakeoffUnitDropdownList() => ActionsHelper.Click(_byTakeoffUnitDropdownList);
    public void ClickTakeoffUnitAcreOption() => ActionsHelper.Click(_byTakeoffUnitAcreOption);
    public void ClickTaxableDropdownButton() => ActionsHelper.Click(_byTaxableDropdownButton);
    public void ClickTaxableOption() => ActionsHelper.Click(_byTaxableOption);
    public void EnterItemCode(string code) => ActionsHelper.SendKeys(_byItemCode, code);
    public void EnterItemDescription(int index, string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description, index);
    public bool IsGreenMessageDisplayed() => ActionsHelper.IsElementDisplayed(_byGreenMessage, 10);
    public void PressEnterOnItemCode(string code) => ActionsHelper.SendKeys(_byItemCode, Keys.Enter);
    public int ReturnCountOfItemRow() => ActionsHelper.ReturnCount(_byItemRowSelection, Times.TEN_SECONDS);
    public void WaitUntilCostTypeDropdownListIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byCostTypeDropdownList);
    public void WaitUntilGreenMessageIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenMessage);

    #endregion // Methods
  }
}
