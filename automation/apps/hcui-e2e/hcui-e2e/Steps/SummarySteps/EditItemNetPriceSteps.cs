using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.CustomItems;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Assist;
using Xunit;

namespace hcui_e2e.Steps.SummarySteps
{
  [Binding]
  public class EditItemNetPriceSteps
  {
    private AuditTrailPage _auditTrailPage;
    private CustomItemHelper _customItemHelper;
    private ScenarioContext _scenarioContext;
    private NavigationMenuPage _navigationMenuPage;
    private ContentSearchHelper _contentSearchHelper;
    private SummaryPage _summaryPage;
    private SummaryHelper _summaryHelper;
    private string _scenarioRegionIndustry;

    string contentSearchData = File.ReadAllText(@"TestData/ContentSearch.json");
    string summaryData = File.ReadAllText(@"TestData/Summary/SummaryGridData.json");
    private string quantity = "10";

    public EditItemNetPriceSteps(ScenarioContext scenarioContext, CustomItemHelper customItemHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, SummaryPage summaryPage, NavigationMenuPage navigationMenuPage, SummaryHelper summaryHelper)
    {
      _auditTrailPage = auditTrailPage;
      _scenarioContext = scenarioContext;
      _customItemHelper = customItemHelper;
      _contentSearchHelper = contentSearchHelper;
      _summaryPage = summaryPage;
      _navigationMenuPage = navigationMenuPage;
      _summaryHelper = summaryHelper;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Given(@"the estimator creates and commits custom items with following data:")]
    public void GivenTheEstimatorCreatesAndCommitsCustomItemsWithFollowingData(Table table)
    {
      _auditTrailPage.ClickCustomItemsLink();
      var customItems = table.CreateSet<CustomItemsData>();
      foreach (var customItem in customItems)
      {
        _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItem.itemDescription, customItem.catalogueNumber, customItem.itemIs, customItem.quantity, customItem.sizeOne, customItem.sizeTwo, customItem.sizeThree, customItem.itemType, customItem.manufacturer, customItem.price, customItem.labor);
      }
    }

    [Given(@"the estimator navigates to Summary")]
    public void GivenTheEstimatorNavigatesToSummary()
    {
      _navigationMenuPage.ClickSummaryLink();
    }

    [Given(@"the estimator searches for content")]
    public void GivenTheEstimatorSearchesForContent()
    {
       _contentSearchHelper.SearchContent(_scenarioRegionIndustry, contentSearchData);
    }

    [Given(@"the estimator takes off the assembly content")]
    public void GivenTheEstimatorTakesOffTheAssemblyContent()
    {
      _contentSearchHelper.TakeoffContent(quantity, true);
    }

    [Given(@"the estimator takes off the content")]
    public void GivenTheEstimatorTakesOffTheContent()
    {
      _contentSearchHelper.TakeoffContent(quantity, false);
    }

    [Given(@"the estimator searches for assembly")]
    public void GivenTheEstimatorSearchesForAssembly()
    {
      _contentSearchHelper.SearchContent(_scenarioRegionIndustry, contentSearchData, true);
    }

    [When(@"the estimator changes net price for the item")]
    public void WhenTheEstimatorChangesNetPriceForTheItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, summaryData, 0, SummaryGridColumns.netPrice);
    }

    [Then(@"the discount multiplier for the item is correct")]
    public void ThenTheDiscountMultiplierForTheItemIsCorrect()
    {
      
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry,summaryData,SummaryGridColumns.UpdatedDM), _summaryPage.GetGridCellValue(0, SummaryGridColumns.discountMultiplier));
    }

    [Then(@"the total price for the item is correct")]
    public void ThenTheTotalPriceForTheItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPrice), _summaryPage.GetGridCellValue(0, SummaryGridColumns.priceTotal));
    }

    [Then(@"the discount multiplier for the custom item is correct")]
    public void ThenTheDiscountMultiplierForTheCustomItemIsCorrect()
    {

      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedDMCI), _summaryPage.GetGridCellValue(0, SummaryGridColumns.discountMultiplier));
    }

    [Then(@"the total price for the custom item is correct")]
    public void ThenTheTotalPriceForTheCustomItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceCI), _summaryPage.GetGridCellValue(0, SummaryGridColumns.priceTotal));
    }

     [Then(@"the total price on the footer of the page is correct")]
     public void ThenTheTotalPriceOnTheFooterOfThePageIsCorrect()
     {
       Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceOnFooter), _summaryPage.TotalPriceOnFooter());
    }

        [Then(@"the total price on the footer for the custom item of the summary page is correct")]
    public void ThenTheTotalPriceOnTheFooterForTheCustomItemOfTheSummaryPageIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedTotalPriceOnFooterCI), _summaryPage.TotalPriceOnFooter());
    }

    [Then(@"the discount multiplier for the assembly item is correct")]
    public void ThenTheDiscountMultiplierForTheAssemblyItemIsCorrect()
    {

      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedADM), _summaryPage.GetGridCellValue(0, SummaryGridColumns.discountMultiplier));
    }

    [Then(@"the total price after editing net price for the assembly item is correct")]
    public void ThenTheTotalPriceAfterEditingNetPriceForTheAssemblyItemIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedAssemblyTotalPrice), _summaryPage.GetGridCellValue(0, SummaryGridColumns.priceTotal));
    }

    [Then(@"the total price after editing net price on the assembly footer of the page is correct")]
    public void ThenTheTotalPriceAfterEditingNetPriceOnTheAssemblyFooterOfThePageIsCorrect()
    {
      Assert.Equal(_summaryPage.GetExpectedCellValue(_scenarioRegionIndustry, summaryData, SummaryGridColumns.UpdatedAssemblyTotalPriceOnFooter), _summaryPage.TotalPriceOnFooter());
    }


  }
}

