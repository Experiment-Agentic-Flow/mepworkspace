using hcui_e2e.TestData.Summary;
using MEP.automation.core;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace hcui_e2e.Pages.Summary
{
  public class SummaryPage : BasePageModel
  {
    public SummaryPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {

    }

    // By element
    By _bySummaryDataTable = By.CssSelector("#mepGrid > div > div.dx-datagrid-rowsview.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated > div > div > div.dx-scrollable-content > div > table > tbody");
    By _byAllRowsInSummaryGrid = By.TagName("tr");
    public By _byGridCellInputBox = By.CssSelector("div.dx-texteditor-input-container > input");
    By _byFooterRow = By.CssSelector("#mepGrid > div > div.dx-datagrid-total-footer > div > table > tbody > tr");
    By _byCellEditor = By.XPath("div[@class^='dx-editor-cell']");
   
    // IReadOnlyCollection<IWebElement elements
    private IReadOnlyCollection<IWebElement> _allRowsInSummaryGird => _summaryDataTable.FindElements(_byAllRowsInSummaryGrid);


    // IWebElement elements
    private IWebElement _summaryGrid => WebDriver.FindElement(By.Id("summaryGrid"));
    private IWebElement _summaryDataTable => _summaryGrid.FindElement(_bySummaryDataTable);
    public IWebElement _gridCellInputBox => _summaryDataTable.FindElement(_byGridCellInputBox);
    private IWebElement _footerRow => WebDriver.FindElement(_byFooterRow);
    private IWebElement _totalPriceOnFooter => _footerRow.FindElement(By.CssSelector("td:nth-child(16) > div"));
    private IWebElement _totalLaborOnFooter => _footerRow.FindElement(By.CssSelector("td:nth-child(17) > div"));

    //Methods
    public IWebElement _getRequiredRow(int rowNumber)
    {
      return _allRowsInSummaryGird.ElementAt(rowNumber);
    }

    public By _getByForRequiredColumn(SummaryGridColumns column)
    {
      return By.CssSelector("[data-test-field=" + column.ToString() + ']');
    }

    public IWebElement _getRequiredField(int rowNumber, SummaryGridColumns column)
    {
      WaitHelper.WaitUntilElementIsClickable(_getByForRequiredColumn(column));
      return this._getRequiredRow(rowNumber).FindElement(_getByForRequiredColumn(column));
    }

    public void GridCellInputBox(string data) => ActionsHelper.Click(_gridCellInputBox);
    public string TotalPriceOnFooter() => this._totalPriceOnFooter.Text.Substring(1);
    public string TotalLaborOnFooter() => this._totalLaborOnFooter.Text;

    public string GetGridCellValue(int rowNumber, SummaryGridColumns column)
    {
      WaitHelper.WaitUntilElementIsInvisible(_byCellEditor);
      return this._getRequiredField(rowNumber, column).Text;
    }
    
  }
}
