using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Linq;
using TechTalk.SpecFlow;
using System.Collections.Generic;

namespace liveCount_e2e.Pages.DebugToolsSidePanel
{
  [Binding]
  public class DebugToolsSidePanelPage : BasePageModel
  {
    public DebugToolsSidePanelPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    //Elements
    private By _byAddTakeoffButton = By.XPath("//button[.='addTakeoff']");
    private By _byDebugToolsButton = By.Id("canvasToolDebugTool");
    private By _byLinkExistingTakeoffAnnotationButton = By.ClassName("theme-button-primary");
    private By _byTakeoffIdTextField = By.CssSelector("[class=\"ng-untouched ng-pristine ng-valid\"]");
    private By _byTakeoffModeCombobox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byTakeoffModeDropdown = By.ClassName("ng-arrow-wrapper");

    // IWebElement elements
    private IWebElement AddTakeoffButton => WebDriver.FindElement(_byAddTakeoffButton);
    private IWebElement DebugToolsButton => WebDriver.FindElement(_byDebugToolsButton);
    private IWebElement LinkExistingTakeoffAnnotationButton => WebDriver.FindElements(_byLinkExistingTakeoffAnnotationButton).ElementAt(1);
    private IWebElement TakeoffIdTextField => WebDriver.FindElements(_byTakeoffIdTextField).ElementAt(0);
    private IWebElement TakeoffModeDropdown => WebDriver.FindElements(_byTakeoffModeDropdown).ElementAt(4);

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> TakeoffModeCombobox => WebDriver.FindElements(_byTakeoffModeCombobox);

    //Methods
    public void ClickAddTakeoffButton() => ActionsHelper.Click(AddTakeoffButton);
    public void ClickDebugToolsButton() => ActionsHelper.Click(DebugToolsButton);
    public void ClickLinkExistingTakeoffAnnotationButton() => ActionsHelper.Click(LinkExistingTakeoffAnnotationButton);
    public void ClickSpecificRecordTakeoffModeCombobox(string takeoffMode) => ActionsHelper.ClickSpecificRecord(TakeoffModeCombobox, takeoffMode);
    public void ClickTakeoffModeDropdown() => ActionsHelper.Click(TakeoffModeDropdown);
    public void SendKeysTakeoffIdField(string takeoffId) => ActionsHelper.ClearAndSendKeys(TakeoffIdTextField, takeoffId);
  }
}
