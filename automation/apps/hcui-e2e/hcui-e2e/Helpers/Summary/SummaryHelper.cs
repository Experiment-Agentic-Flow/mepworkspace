using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using OpenQA.Selenium;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.Summary;
using Xunit;

namespace hcui_e2e.Helpers.Summary
{
  public class SummaryHelper
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private SummaryPage _summaryPage;
    private ScenarioContext _scenarioContext;
    private ActionsHelper _actionsHelper;

    public SummaryHelper(WebDriverManager webDriverManager, WaitHelper waitHelper, ScenarioContext scenarioContext, ActionsHelper actionsHelper)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
      _summaryPage = new SummaryPage(_webDriverManager);
      _scenarioContext = scenarioContext;
      _actionsHelper = actionsHelper;
    }

    public void EnterNewValueInGridCell(string scenarioRegionIndustry, SummaryGridData summaryColumns, int rowNumber, SummaryGridColumns column)
    {
      _actionsHelper.Click(_summaryPage._getByForRequiredColumn(column), _summaryPage._getRequiredField(rowNumber, column));
          if (column == SummaryGridColumns.discountMultiplier)
          {
            _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, summaryColumns.EditedDiscountMultiplier + Keys.Enter);
          }
          else if (column == SummaryGridColumns.netPrice)
          {
            _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, summaryColumns.EditedNetPrice + Keys.Enter);
          }
          else if (column == SummaryGridColumns.labor)
          {
            _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, summaryColumns.EditedNetlabor + Keys.Enter);
          }
      _waitHelper.WaitUntilElementStalenessOf(_summaryPage._gridCellInputBox);
    }

    public string GetExpectedCellValue(string scenarioRegionIndustry, SummaryGridData summaryColumns, SummaryGridColumns column, bool searchAssembly = false)
    {
      string expectedColumnValue = "";
      if (column == SummaryGridColumns.discountMultiplier)
      {
        expectedColumnValue = summaryColumns.UpdatedDM;
      }
      else if (column == SummaryGridColumns.netPrice)
      {
        expectedColumnValue = summaryColumns.UpdatedNetPrice;
      }
      else if (column == SummaryGridColumns.priceTotal)
      {
        expectedColumnValue = summaryColumns.UpdatedTotalPrice;
      }
      else if (column == SummaryGridColumns.footerTotalPrice)
      {
        expectedColumnValue = summaryColumns.UpdatedTotalPriceOnFooter; 
      }
      else if (column == SummaryGridColumns.labor)
      {
        expectedColumnValue = summaryColumns.UpdatedTotalLabor;
      }
      else if (column == SummaryGridColumns.footerTotalLabor)
      {
        expectedColumnValue = summaryColumns.UpdatedTotalLaborOnFooter;
      }
      return expectedColumnValue;
    }

    public void AssertionHelperEditDM(string regionIndustry, SummaryGridData summaryData, int lineItemRowindex)
    {
      Assert.Equal(this.GetExpectedCellValue(regionIndustry, summaryData, SummaryGridColumns.netPrice), _summaryPage.GetGridCellValue(0, SummaryGridColumns.netPrice));
      Assert.Equal(this.GetExpectedCellValue(regionIndustry, summaryData, SummaryGridColumns.priceTotal), _summaryPage.GetGridCellValue(0, SummaryGridColumns.priceTotal));
      Assert.Equal(this.GetExpectedCellValue(regionIndustry, summaryData, SummaryGridColumns.footerTotalPrice), _summaryPage.TotalPriceOnFooter());
    }

    public void AssertionHelperEditNetPrice(string regionIndustry, SummaryGridData summaryData, int lineItemRowindex)
    {
      Assert.Equal(this.GetExpectedCellValue(regionIndustry, summaryData, SummaryGridColumns.discountMultiplier), _summaryPage.GetGridCellValue(0, SummaryGridColumns.discountMultiplier));
      Assert.Equal(this.GetExpectedCellValue(regionIndustry, summaryData, SummaryGridColumns.priceTotal), _summaryPage.GetGridCellValue(0, SummaryGridColumns.priceTotal));
      Assert.Equal(this.GetExpectedCellValue(regionIndustry, summaryData, SummaryGridColumns.footerTotalPrice), _summaryPage.TotalPriceOnFooter());
    }

    public void AssertionHelperEditLabor(string regionIndustry, SummaryGridData summaryData, int lineItemRowindex)
    {
      Assert.Equal(this.GetExpectedCellValue(regionIndustry, summaryData, SummaryGridColumns.discountMultiplier), _summaryPage.GetGridCellValue(0, SummaryGridColumns.laborTotal));
      Assert.Equal(this.GetExpectedCellValue(regionIndustry, summaryData, SummaryGridColumns.footerTotalLabor), _summaryPage.TotalLaborOnFooter());
    }
  }
}
