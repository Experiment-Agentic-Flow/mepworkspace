using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace liveCount_e2e.Pages.AutoBranching
{
  public class AutoBranchingPage : BasePageModel
  {
    public AutoBranchingPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byEnterEndPointNameTextField = By.Id("endpoint-name");
    private By _byConfirmEndPointNameButton = By.CssSelector("[class=\"btn btn-primary\"]");
    private By _byAutoBranchingButtonPicker = By.Id("button-picker");
    private By _byAvoidanceAreaToolbarButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolAvoidanceArea']");
    private By _byPathwayToolbarButton = By.CssSelector("mep-toolbar-buttons button[data-test-id='canvasToolPathway']");
    private By _byAutoBranchingToolbarDropdownOption = By.Id("dropdown-button-name");
    private By _byLinkedStatusField = By.XPath("//table[@class='measurements-table']//tbody/tr/td[2]");
    private By _byTotalLengthField = By.XPath("//table[@class='measurements-table']//tbody/tr/td[3]");
    private By _byOrthogonalRouteOption = By.XPath("//div[contains(@class, 'ng-dropdown-footer')]//label[contains(text(), 'Orthogonal')]");
    private By _byDirectRouteOption = By.XPath("//div[contains(@class, 'ng-dropdown-footer')]//label[contains(text(), 'Direct')]");
    private By _byRouteDropdownArrow = By.XPath("//div[h6[contains(text(), 'Choose route')]]//span[@class='ng-arrow-wrapper']");
    private By _bySelectEndPointOnDrawing = By.Id("selectOnDrawing");

    #endregion By Locators

    #region Methods

    public void SendKeysEndPointNameTextField(string endPointName) => ActionsHelper.SendKeys(_byEnterEndPointNameTextField, endPointName);

    public void ClickEnterEndPointNameTextField() => ActionsHelper.Click(_byEnterEndPointNameTextField);

    public void ClickConfirmEndPointNameButton() => ActionsHelper.Click(_byConfirmEndPointNameButton);

    public void WaitEndPointNameTextField() => WaitHelper.WaitUntilElementIsClickable(_byEnterEndPointNameTextField);

    public void ClickAutoBranchingButtonPicker() => ActionsHelper.Click(_byAutoBranchingButtonPicker);

    public void ClickAvoidanceAreaToolbarButton() => ActionsHelper.Click(_byAvoidanceAreaToolbarButton);

    public void ClickPathwayToolbarButton() => ActionsHelper.Click(_byPathwayToolbarButton);

    public void ClickAutoBranchingToolbarDropdownOption(int index) => ActionsHelper.Click(_byAutoBranchingToolbarDropdownOption, index);

    public string ReturnTextLinkedStatusField() => ActionsHelper.ReturnText(_byLinkedStatusField);
    public string ReturnTextTotalLengthField() => ActionsHelper.ReturnText(_byTotalLengthField);

    public void ClickDirectRouteOption() => ActionsHelper.Click(_byDirectRouteOption);

    public void ClickOrthogonalRouteOption() => ActionsHelper.Click(_byOrthogonalRouteOption);

    public void ClickRouteDropdownArrow() => ActionsHelper.Click(_byRouteDropdownArrow);

    public void ClickSelectEndPointOnDrawing() => ActionsHelper.Click(_bySelectEndPointOnDrawing);

    #endregion Methods
  }
}
