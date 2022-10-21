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

    private By _bySummaryDataTable = By.CssSelector("#mepGrid > div > div.dx-datagrid-rowsview.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated > div > div > div.dx-scrollable-content > div > table > tbody");
    private By _byAllRowsInSummaryGrid = By.TagName("tr");
    private By _byGridCellInputBox = By.CssSelector("div.dx-texteditor-input-container > input");
    private By _byFooterRow = By.CssSelector("#mepGrid > div > div.dx-datagrid-total-footer > div > table > tbody > tr");
    private By _byCellEditor = By.XPath("div[@class^='dx-editor-cell']");

    private IWebElement _summaryGrid => WebDriver.FindElement(By.Id("summaryGrid"));
    private IWebElement _summaryDataTable => _summaryGrid.FindElement(_bySummaryDataTable);
    private IWebElement _gridCellInputBox => _summaryDataTable.FindElement(_byGridCellInputBox);
    private IWebElement _footerRow => WebDriver.FindElement(_byFooterRow);
    private IWebElement _totalPriceOnFooter => _footerRow.FindElement(By.CssSelector("td:nth-child(15) > div"));
    private IWebElement _totalLaborOnFooter => _footerRow.FindElement(By.CssSelector("td:nth-child(16) > div"));
    private IReadOnlyCollection<IWebElement> _allRowsInSummaryGird => _summaryDataTable.FindElements(_byAllRowsInSummaryGrid);

    private IWebElement _getRequiredRow(int rowNumber)
    {
      return _allRowsInSummaryGird.ElementAt(rowNumber);
    }
    private By _getByForRequiredColumn(SummaryGridColumns column)
    {
      return By.CssSelector("[data-test-field=" + column.ToString() + ']');
    }
    private IWebElement _getRequiredField(int rowNumber, SummaryGridColumns column)
    {
      WaitHelper.WaitUntilElementIsVisibleAndClickable(_getByForRequiredColumn(column));
      return this._getRequiredRow(rowNumber).FindElement(_getByForRequiredColumn(column));
    }

    public void EnterNewValueInGridCell(string scenarioRegionIndustry, string summaryData, int rowNumber, SummaryGridColumns column)
    {
      SummaryGridData naMechSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[0];
      SummaryGridData naElecSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[1];
      SummaryGridData ukSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[2];
      SummaryGridData chSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[3];
      SummaryGridData naElecAssembliesSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[4];

      ActionsHelper.Click(_getByForRequiredColumn(column), this._getRequiredField(rowNumber, column));

      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":
          ActionsHelper.ClearAndSendKeys(_byGridCellInputBox, _gridCellInputBox, naMechSummaryColumns.EditedNetPrice + Keys.Enter);
          break;
        case "USElec":
        case "CAElec":
          if (column == SummaryGridColumns.discountMultiplier)
          {
            ActionsHelper.ClearAndSendKeys(_byGridCellInputBox, _gridCellInputBox, naElecSummaryColumns.EditedDiscountMultiplier + Keys.Enter);
          }
          else if (column == SummaryGridColumns.netPrice)
          {
            ActionsHelper.ClearAndSendKeys(_byGridCellInputBox, _gridCellInputBox, naElecSummaryColumns.EditedNetPrice + Keys.Enter);
          }
          else if (column == SummaryGridColumns.labor)
          {
            ActionsHelper.ClearAndSendKeys(_byGridCellInputBox, _gridCellInputBox, naElecSummaryColumns.EditedNetlabor + Keys.Enter);
          }
          break;
        case "UKMech":
        case "UKElec":
          ActionsHelper.ClearAndSendKeys(_byGridCellInputBox, _gridCellInputBox, ukSummaryColumns.EditedNetPrice + Keys.Enter);
          break;
        case "CHMech":
        case "CHElec":
          ActionsHelper.ClearAndSendKeys(_byGridCellInputBox, _gridCellInputBox, chSummaryColumns.EditedNetPrice + Keys.Enter);
          break;
        default:
          break;
      }
      WaitHelper.WaitUntilElementStalenessOf(_gridCellInputBox);
    }

    public string GetGridCellValue(int rowNumber, SummaryGridColumns column)
    {
      WaitHelper.WaitUntilElementIsInvisible(_byCellEditor);
      return this._getRequiredField(rowNumber, column).Text;
    }
    public string TotalPriceOnFooter()
    {
      return this._totalPriceOnFooter.Text.Substring(1);

    }

    public string TotalLaborOnFooter()
    {

      return this._totalLaborOnFooter.Text;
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
