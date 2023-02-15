using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class BOMListPage : BasePageModel
  {
    public BOMListPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {

    }

    #region By Locators

    private By _byAssignToProjectValue = By.CssSelector(".dx-item-content.dx-list-item-content");
    private By _byBOM = By.CssSelector("[data-test-field='name']");
    private By _byBOMName = By.Name("bomName");
    private By _byCreateNewBOMButton = By.Id("create-new-bom");
    private By _byCreateBOMCancelButton = By.Id("cancel-button");
    private By _byCreateBOMPopUp = By.Id("create-order-container");
    private By _byDropDownIcon = By.ClassName("dx-dropdowneditor-icon");
    private By _byloadPanel = By.CssSelector("[class='dx-overlay dx-widget dx-state-invisible dx-visibility-change-handler dx-loadpanel']");

    #endregion

    #region Methods

    public void ClickAssignToProjectDropDown() => ActionsHelper.Click(_byDropDownIcon);

    public void ClickAssignToProjectText() => ActionsHelper.ClickOnEqualText(_byAssignToProjectValue, "test2");

    public void ClickBOMName() => ActionsHelper.Click(_byBOMName);

    public void ClickBOMCancelButton() => ActionsHelper.Click(_byCreateBOMCancelButton);

    public void ClickCreateNewBOMButton() => ActionsHelper.Click(_byCreateNewBOMButton);

    public void DoubleClickFirstBOM() => ActionsHelper.DoubleClick(_byBOM);

    public void EnterBOMName() => ActionsHelper.SendKeys(_byBOMName, "Basement Wiring");

    public void WaitUntilBOMVisible() => WaitHelper.WaitUntilElementIsVisible(_byBOM);

    public void WaitUntilCreateBOMPopUpVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateBOMPopUp);

    public void WaitUntilLoadPanelInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byloadPanel);

    public void WaitUntilLoadPanelVisible() => WaitHelper.WaitUntilElementIsVisible(_byloadPanel);

    #endregion

  }
}
