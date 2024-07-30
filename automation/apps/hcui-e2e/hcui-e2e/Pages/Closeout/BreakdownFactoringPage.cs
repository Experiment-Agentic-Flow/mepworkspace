using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Closeout
{
  public class BreakdownFactoringPage : BasePageModel
  {
    public BreakdownFactoringPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byGlobalFactor = By.CssSelector("[data-test-field=\"globalFactor\"]");
    private By _byGlobalAdjHours = By.CssSelector("[data-test-field=\"globalAdjHoursDisplay\"]");
    private By _byGlobalFactorTxtBox = By.CssSelector("[aria-colindex = '2'] [class='dx-texteditor-input']");
    private By _byBreakdownFactoringContent = By.Id("gridContainerGlobalFactor");
    private By _byUnFactoredLaborHours = By.CssSelector(".closeout-footer .closeout-footer-value");
    private By _byTotalLaborFactor = By.CssSelector(".closeout-footer .closeout-footer-value");
    private By _byTotalLaborHours = By.CssSelector(".closeout-footer .closeout-footer-value");
    private By _byBackToLaborLink = By.CssSelector("#estimateCloseout #btnBackToLabor");
    private By _byAddaBreakdownButton = By.Id("btnAddBreakdown");
    private By _bySelectBreakdownDropdown = By.CssSelector(".dx-dropdowneditor-input-wrapper.dx-selectbox-container");
    private By _byBreakdownOptions = By.CssSelector(".dx-item-content.dx-list-item-content");
    private By _byDrawing = By.CssSelector("#gridDrawingBreakdown .dx-datagrid-rowsview [aria-colindex=\"1\"]");
    private By _byDrawingFactor = By.CssSelector("[data-test-field=\"factor\"]");
    private By _byDrawingAdjHours = By.CssSelector("[data-test-field=\"adjHoursDisplay\"]");
    private By _byGlobalAdjHoursInDrawingBreakdown = By.CssSelector("[data-test-field=\"globalAdjHoursDisplay\"]");
    private By _byTotalDrawingHours = By.CssSelector("[data-test-field=\"totalHours\"]");
    private By _byDrawingFactorTxtBox = By.CssSelector("[class=\"dx-texteditor-input\"][aria-valuenow=\"1\"]");
    private By _byDrawingBreakdownContent = By.Id("gridDrawingBreakdown");
    private By _byDeleteBreakdownIcon = By.Id("deleteBreakdownImage");
    private By _byRemoveBreakdownButton = By.Id("btnRemoveBreakdown");
    private By _byRemoveBreakdownText = By.CssSelector(".breakdown-sidebar .remove-breakdown-text");
    #endregion By locators

    #region methods
    public void EnterGlobalFactor(string globalFactor)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byGlobalFactor);
      ActionsHelper.SendKeys(_byGlobalFactorTxtBox, globalFactor + Keys.Enter);
    }
    public void WaitUntilBreakdownFactoringContentIsVisible() => ActionsHelper.IsElementVisible(_byBreakdownFactoringContent);
    public void WaitUntilDrawingBreakdownContentIsVisible() => ActionsHelper.IsElementVisible(_byDrawingBreakdownContent);
    public string ReturnGlobalAdjHours() => ActionsHelper.ReturnText(_byGlobalAdjHours);
    public string ReturnUnFactoredLaborHours()
    {
      List<string> unFactoredLaborHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byUnFactoredLaborHours);
      return unFactoredLaborHours[0];
    }
    public string ReturnTotalLaborFactor()
    {
      List<string> totalLaborFactor = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalLaborFactor);
      return totalLaborFactor[1];
    }
    public string ReturnTotalLaborHours()
    {
      List<string> _totalLaborHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalLaborHours);
      return _totalLaborHours[2];
    }
    public void ClickBackToLaborLink() => ActionsHelper.Click(_byBackToLaborLink);
    public void ClickAddaBreakdownButton() => ActionsHelper.Click(_byAddaBreakdownButton);
    public string ReturnGlobalFactor() => ActionsHelper.ReturnText(_byGlobalFactor);
    public void ClickSelectBreakdownDropdown() => ActionsHelper.Click(_bySelectBreakdownDropdown);
    public void SelectBreakdown(string breakdownName)
    {
      ClickSelectBreakdownDropdown();
      ActionsHelper.ClickOnEqualText(_byBreakdownOptions, breakdownName);
    }
    public string ReturnDrawing() => ActionsHelper.ReturnText(_byDrawing);
    public string ReturnDrawingFactor() => ActionsHelper.ReturnText(_byDrawingFactor);
    public string ReturnDrawingAdjHours() => ActionsHelper.ReturnText(_byDrawingAdjHours);
    public string ReturnGlobalAdjHoursInDrawingBreakdown() => ActionsHelper.ReturnText(_byGlobalAdjHoursInDrawingBreakdown);
    public string ReturnTotalDrawingHours() => ActionsHelper.ReturnText(_byTotalDrawingHours);
    public void EnterDrawingFactor(string drawingFactor)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byDrawingFactor);
      ActionsHelper.SendKeys(_byDrawingFactorTxtBox, drawingFactor + Keys.Enter);
    }
    public void ClickDeleteBreakdownIcon() => ActionsHelper.Click(_byDeleteBreakdownIcon);
    public void ClickRemoveBreakdownButton()
    {
      ActionsHelper.MoveToElement(_byRemoveBreakdownButton);
      ActionsHelper.Click(_byRemoveBreakdownButton);
    }
    public bool IsRemoveBreakdownTextDisplayed() => ActionsHelper.IsElementTextPresent(_byRemoveBreakdownText, "You can always remove your breakdown.");
    #endregion methods
  }
}
