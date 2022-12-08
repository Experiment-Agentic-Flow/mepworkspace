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

namespace hcui_e2e.Helpers.Summary
{
  public class SummaryHelper
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private SummaryPage _summaryPage;
    private ContentSearchPage _contentSearchPage;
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

    public void EnterNewValueInGridCell(string scenarioRegionIndustry, string summaryData, int rowNumber, SummaryGridColumns column)
    {
      SummaryGridData naMechSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[0];
      SummaryGridData naElecSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[1];
      SummaryGridData ukSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[2];
      SummaryGridData chSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[3];
      SummaryGridData naElecAssembliesSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[4];

      _actionsHelper.Click(_summaryPage._getByForRequiredColumn(column), _summaryPage._getRequiredField(rowNumber, column));

      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":

          // _summaryPage.GridCellInputBox(naMechSummaryColumns.EditedNetPrice + Keys.Enter);
          _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, naMechSummaryColumns.EditedNetPrice + Keys.Enter);
          break;
        case "USElec":
        case "CAElec":
          if (column == SummaryGridColumns.discountMultiplier)
          {
            _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, naElecSummaryColumns.EditedDiscountMultiplier + Keys.Enter);
          }
          else if (column == SummaryGridColumns.netPrice)
          {
            _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, naElecSummaryColumns.EditedNetPrice + Keys.Enter);
          }
          else if (column == SummaryGridColumns.labor)
          {
            _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, naElecSummaryColumns.EditedNetlabor + Keys.Enter);
          }
          break;
        case "UKMech":
        case "UKElec":
          _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, ukSummaryColumns.EditedNetPrice + Keys.Enter);
          break;
        case "CHMech":
        case "CHElec":
          _actionsHelper.ClearAndSendKeys(_summaryPage._byGridCellInputBox, _summaryPage._gridCellInputBox, chSummaryColumns.EditedNetPrice + Keys.Enter);
          break;
        default:
          break;
      }
      _waitHelper.WaitUntilElementStalenessOf(_summaryPage._gridCellInputBox);
    }


    public string GetExpectedCellValue(string scenarioRegionIndustry, string summaryData, SummaryGridColumns column, bool searchAssembly = false)
    {
      string expectedColumnValue = "";
      SummaryGridData naElecSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[0];
      SummaryGridData naMechSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[1];
      SummaryGridData chSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[2];
      SummaryGridData ukSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[3];
      SummaryGridData naElecAssembliesSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[4];
      SummaryGridData tradeServiceSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[5];
      SummaryGridData customItemSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[6];
    //  SummaryGridData customItemSummaryColumns = JsonConvert.DeserializeObject<List<SummaryGridData>>(summaryData)[6];

      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":
         //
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
