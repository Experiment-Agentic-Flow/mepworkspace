using System;
using TechTalk.SpecFlow;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow.Assist;
using Xunit;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class EditItemDicsountMultiplierSteps
  {
    private AuditTrailPage _auditTrailPage;
    private CustomItemHelper _customItemHelper;
    private ScenarioContext _scenarioContext;
    private NavigationMenuPage _navigationMenuPage;
    private ContentSearchHelper _contentSearchHelper;
    private SummaryPage _summaryPage;
    private string _scenarioRegionIndustry;

    string contentSearchData = File.ReadAllText(@"TestData/ContentSearch.json");
    string summaryData = File.ReadAllText(@"TestData/Summary/SummaryGridData.json");

       public EditItemDicsountMultiplierSteps(ScenarioContext scenarioContext, CustomItemHelper customItemHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, SummaryPage summaryPage, NavigationMenuPage navigationMenuPage)
       {
         _auditTrailPage = auditTrailPage;
         _scenarioContext = scenarioContext;
         _customItemHelper = customItemHelper;
         _contentSearchHelper = contentSearchHelper;
         _summaryPage = summaryPage;
         _navigationMenuPage = navigationMenuPage;
         _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
       }

    [When(@"the estimator edits discount multiplier for the item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheItem()
    {
      _summaryPage.EnterNewValueInGridCell(_scenarioRegionIndustry, summaryData, 0, SummaryGridColumns.discountMultiplier);
    }

    [Then(@"the net price for the item is correct")]
    public void ThenTheNetPriceForTheItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedNP), _summaryPage.GetGridCellValue(0, SummaryGridColumns.netPrice));
    }

    [Then(@"the net price for the custom item is correct")]
    public void ThenTheNetPriceForTheCustomItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedNPCI), _summaryPage.GetGridCellValue(0, SummaryGridColumns.netPrice));

    }

    [Then(@"the total price after editing dm for the custom item is correct")]
    public void ThenTheTotalPriceAfterEditingDmForTheCustomItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceNPCI), _summaryPage.GetGridCellValue(0, SummaryGridColumns.priceTotal));
    }

    [Then(@"the total price after editing dm for the item is correct")]
    public void ThenTheTotalPriceAfterEditingDmForTheItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceNP), _summaryPage.GetGridCellValue(0, SummaryGridColumns.priceTotal));
    }
     
   [Then(@"the net price for the assembly item is correct")]
    public void ThenTheNetPriceForTheAssemblyItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedANP), _summaryPage.GetGridCellValue(0, SummaryGridColumns.netPrice));
    }

   
   [Then(@"the total price after editing dm on the footer of the page is correct")]
    public void ThenTheTotalPriceAfterEditingDmOnTheFooterOfThePageIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceOnFooterNP), _summaryPage.TotalPriceOnFooter());
    }

    [Then(@"the total price after editing dm on the footer for the custom item of the summary page is correct")]
    public void ThenTheTotalPriceAfterEditingDmOnTheFooterForTheCustomItemOfTheSummaryPageIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceOnFooterNPCI), _summaryPage.TotalPriceOnFooter());
    }

    [Then(@"the total price for the assembly item is correct")]
    public void ThenTheTotalPriceForTheAssemblyItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceANP), _summaryPage.GetGridCellValue(0, SummaryGridColumns.priceTotal));
    }

    [Then(@"the total price on the assembly footer of the page is correct")]
    public void ThenTheTotalPriceOnTheAssemblyFooterOfThePageIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceOnFooterANP), _summaryPage.TotalPriceOnFooter());
    }


  }
}
