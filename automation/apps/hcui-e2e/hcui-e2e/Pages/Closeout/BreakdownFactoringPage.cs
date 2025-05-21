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
    private By _byFactor = By.CssSelector("[data-test-field=\"factor\"]");
    private By _byAdjHours = By.CssSelector("[data-test-field=\"adjHoursDisplay\"]");
    private By _byGlobalAdjHoursInDrawingBreakdown = By.CssSelector("[data-test-field=\"globalAdjHoursDisplay\"]");
    private By _byTotalDrawingHours = By.CssSelector("[data-test-field=\"totalHours\"]");
    private By _byDrawingFactorTxtBox = By.CssSelector("[class=\"dx-texteditor-input\"][aria-valuenow=\"1\"]");
    private By _byDrawingBreakdownContent = By.Id("gridDrawingBreakdown");
    private By _byDeleteBreakdownIcon = By.Id("deleteBreakdownImage");
    private By _byRemoveBreakdownButton = By.Id("btnRemoveBreakdown");
    private By _byRemoveBreakdownText = By.CssSelector(".breakdown-sidebar .remove-breakdown-text");
    private By _byWorkBreakdownNoDataGrid = By.CssSelector("#gridContainerSystemBreakdown .dx-datagrid-nodata");
    private By _byWorkBreakdown = By.CssSelector("#gridContainerSystemBreakdown .dx-datagrid-rowsview [aria-colindex=\"1\"]");
    private By _byWorkBreakdownInitialHours = By.CssSelector("#gridContainerSystemBreakdown [data-test-field=\"initialHours\"]");
    private By _byWorkBreakdownGlobalAdjHours = By.CssSelector("#gridContainerSystemBreakdown [data-test-field=\"globalAdjHoursDisplay\"]");
    private By _byTotalWorkBreakdownHours = By.CssSelector("[data-test-field=\"totalHours\"]");
    private By _byAreaBreakdownContent = By.Id("gridDrawingBreakdown");
    private By _byWorkBreakdownFactorTextBox = By.CssSelector("[class=\"dx-texteditor-input\"][aria-valuenow=\"1\"]");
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
    public string ReturnFactor() => ActionsHelper.ReturnText(_byFactor);
    public string ReturnAdjHours() => ActionsHelper.ReturnText(_byAdjHours);
    public string ReturnGlobalAdjHoursInDrawingBreakdown() => ActionsHelper.ReturnText(_byGlobalAdjHoursInDrawingBreakdown);
    public string ReturnTotalDrawingHours() => ActionsHelper.ReturnText(_byTotalDrawingHours);
    public void EnterDrawingFactor(string drawingFactor)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byFactor);
      ActionsHelper.SendKeys(_byDrawingFactorTxtBox, drawingFactor + Keys.Enter);
    }
    public void ClickDeleteBreakdownIcon() => ActionsHelper.Click(_byDeleteBreakdownIcon);
    public void ClickRemoveBreakdownButton()
    {
      ActionsHelper.MoveToElement(_byRemoveBreakdownButton);
      ActionsHelper.Click(_byRemoveBreakdownButton);
    }
    public bool IsRemoveBreakdownTextDisplayed() => ActionsHelper.IsElementTextPresent(_byRemoveBreakdownText, "You can always remove your breakdown.");
    public bool IsNoDataTextInGridDisplayed() => ActionsHelper.IsElementTextPresent(_byWorkBreakdownNoDataGrid, "No data");
    public string ReturnWorkBreakdown() => ActionsHelper.ReturnText(_byWorkBreakdown);
    public string ReturnWorkBreakdownInitialHrs() => ActionsHelper.ReturnText(_byWorkBreakdownInitialHours);
    public string ReturnWorkBreakdownGlobalAdjHours() => ActionsHelper.ReturnText(_byWorkBreakdownGlobalAdjHours);
    public string ReturnTotalWorkBreakdownHours() => ActionsHelper.ReturnText(_byTotalWorkBreakdownHours);
    public void WaitUntilWorkBreakdownContentIsVisible() => ActionsHelper.IsElementVisible(_byAreaBreakdownContent);
    public void EnterWorkBreakdownFactor(string workBreakdownFactor)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byFactor);
      ActionsHelper.SendKeys(_byWorkBreakdownFactorTextBox, workBreakdownFactor + Keys.Enter);
    }

    #endregion methods
  }
}
