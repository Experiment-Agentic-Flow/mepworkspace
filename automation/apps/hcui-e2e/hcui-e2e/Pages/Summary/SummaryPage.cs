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
    public By _getByForRequiredColumn(SummaryGridColumns column)
    {
      return By.CssSelector("[data-test-field=" + column.ToString() + ']');
    }


    // IReadOnlyCollection<IWebElement elements
    private IReadOnlyCollection<IWebElement> _allRowsInSummaryGird => _summaryDataTable.FindElements(_byAllRowsInSummaryGrid);


    // IWebElement elements
    private IWebElement _summaryGrid => WebDriver.FindElement(By.Id("summaryGrid"));
    private IWebElement _summaryDataTable => _summaryGrid.FindElement(_bySummaryDataTable);
    public IWebElement _gridCellInputBox => _summaryDataTable.FindElement(_byGridCellInputBox);
    private IWebElement _footerRow => WebDriver.FindElement(_byFooterRow);
    private IWebElement _totalPriceOnFooter => _footerRow.FindElement(By.CssSelector("td:nth-child(15) > div"));
    private IWebElement _totalLaborOnFooter => _footerRow.FindElement(By.CssSelector("td:nth-child(16) > div"));
    public IWebElement _getRequiredRow(int rowNumber)
    {
      return _allRowsInSummaryGird.ElementAt(rowNumber);
    }
    public IWebElement _getRequiredField(int rowNumber, SummaryGridColumns column)
    {
      WaitHelper.WaitUntilElementIsClickable(_getByForRequiredColumn(column));
      return this._getRequiredRow(rowNumber).FindElement(_getByForRequiredColumn(column));
    }


    // methods
    //public void GetRequiredRow(int data) => ActionsHelper.SendKeys(_getRequiredRow);'

    public void GridCellInputBox(string data) => ActionsHelper.Click(_gridCellInputBox);
    public string TotalPriceOnFooter() => this._totalPriceOnFooter.Text.Substring(1);
    public string TotalLaborOnFooter() => this._totalLaborOnFooter.Text;
    public string GetGridCellValue(int rowNumber, SummaryGridColumns column)
    {
      WaitHelper.WaitUntilElementIsInvisible(_byCellEditor);
      return this._getRequiredField(rowNumber, column).Text;
    }
      
    public string GetExpectedCellValue(string scenarioRegionIndustry, string summaryData, SummaryGridColumns column)
    {
      string expectedColumnValue = "";
      SummaryGridData naElecSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[0];
      SummaryGridData naMechSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[1];
      SummaryGridData chSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[2];
      SummaryGridData ukSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[3];
      SummaryGridData naElecAssembliesSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[4];

      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":
          if (column == SummaryGridColumns.UpdatedDM)
          {
            expectedColumnValue = naMechSummaryColumns.UpdatedDM;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPrice)
          {
            expectedColumnValue = naMechSummaryColumns.UpdatedTotalPrice;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceOnFooter)
          {
            expectedColumnValue = naMechSummaryColumns.UpdatedTotalPriceOnFooter;
          }
          break;
        case "USElec":
        case "CAElec":
          if (column == SummaryGridColumns.UpdatedDM)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedDM;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPrice)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalPrice;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceOnFooter)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalPriceOnFooter;
          }
          else if (column == SummaryGridColumns.UpdatedDMCI)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedDMCI;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceCI)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalPriceCI;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceOnFooterCI)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalPriceOnFooterCI;
          }
          else if (column == SummaryGridColumns.UpdatedNPCI)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedNPCI;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceNPCI)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalPriceNPCI;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceOnFooterNPCI)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalPriceOnFooterNPCI;
          }
          else if (column == SummaryGridColumns.UpdatedNP)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedNP;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceNP)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalPriceNP;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceOnFooterNP)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalPriceOnFooterNP;
          }
          else if (column == SummaryGridColumns.UpdatedANP)
          {
            expectedColumnValue = naElecAssembliesSummaryColumns.UpdatedANP;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceANP)
          {
            expectedColumnValue = naElecAssembliesSummaryColumns.UpdatedTotalPriceANP;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceOnFooterANP)
          {
            expectedColumnValue = naElecAssembliesSummaryColumns.UpdatedTotalPriceOnFooterANP;
          }
          else if (column == SummaryGridColumns.UpdatedTotalLabor)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalLabor;
          }
          else if (column == SummaryGridColumns.UpdatedTotalLaborOnFooter)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalLaborOnFooter;
          }
          else if (column == SummaryGridColumns.UpdatedTotalLaborCI)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalLaborCI;
          }
          else if (column == SummaryGridColumns.UpdatedTotalLaborOnFooterCI)
          {
            expectedColumnValue = naElecSummaryColumns.UpdatedTotalLaborOnFooterCI;
          }
          else if (column == SummaryGridColumns.UpdatedTotalALabor)
          {
            expectedColumnValue = naElecAssembliesSummaryColumns.UpdatedTotalALabor;
          }
          else if (column == SummaryGridColumns.UpdatedTotalLaborOnAFooter)
          {
            expectedColumnValue = naElecAssembliesSummaryColumns.UpdatedTotalLaborOnAFooter;
          }
          if (column == SummaryGridColumns.UpdatedADM)
          {
            expectedColumnValue = naElecAssembliesSummaryColumns.UpdatedADM;
          }
          else if (column == SummaryGridColumns.UpdatedAssemblyTotalPrice)
          {
            expectedColumnValue = naElecAssembliesSummaryColumns.UpdatedAssemblyTotalPrice;
          }
          else if (column == SummaryGridColumns.UpdatedAssemblyTotalPriceOnFooter)
          {
            expectedColumnValue = naElecAssembliesSummaryColumns.UpdatedAssemblyTotalPriceOnFooter;
          }
          break;
        case "UKMech":
        case "UKElec":
          if (column == SummaryGridColumns.UpdatedDM)
          {
            expectedColumnValue = ukSummaryColumns.UpdatedDM;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPrice)
          {
            expectedColumnValue = ukSummaryColumns.UpdatedTotalPrice;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceOnFooter)
          {
            expectedColumnValue = ukSummaryColumns.UpdatedTotalPriceOnFooter;
          }
          break;
        case "CHMech":
        case "CHElec":
          if (column == SummaryGridColumns.UpdatedDM)
          {
            expectedColumnValue = chSummaryColumns.UpdatedDM;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPrice)
          {
            expectedColumnValue = chSummaryColumns.UpdatedTotalPrice;
          }
          else if (column == SummaryGridColumns.UpdatedTotalPriceOnFooter)
          {
            expectedColumnValue = chSummaryColumns.UpdatedTotalPriceOnFooter;
          }
          break;
        default:
          break;
      }
      return expectedColumnValue;
    }
  }
}
