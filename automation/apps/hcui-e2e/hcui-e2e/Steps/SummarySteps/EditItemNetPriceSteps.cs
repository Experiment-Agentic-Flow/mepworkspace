using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.CustomItems;
using hcui_e2e.TestData.Summary;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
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
    SummaryGridData _summaryDataForCustomItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[0];
    SummaryGridData _summaryDataForContentSearchItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[1];
    SummaryGridData _summaryDataForAssemblyItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[5];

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

    [When(@"the estimator changes net price for the custom item")]
    public void WhenTheEstimatorChangesNetPriceForTheCustomItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForCustomItems, 0, SummaryGridColumns.netPrice);
    }

    [Then(@"the dm,total price on grid and total price on the footer for the custom item is correct")]
    public void ThenTheDmTotalPriceOnGridAndTotalPriceOnTheFooterForTheCustomItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditNetPrice(_scenarioRegionIndustry, _summaryDataForCustomItems, 0);
    }

    [When(@"the estimator edits discount multiplier for the content search item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheContentSearchItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForContentSearchItems, 0, SummaryGridColumns.netPrice);
    }

    [Then(@"the net price,total price on grid and total price on the footer for the content search item is correct")]
    public void ThenTheNetPriceTotalPriceOnGridAndTotalPriceOnTheFooterForTheContentSearchItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditNetPrice(_scenarioRegionIndustry, _summaryDataForContentSearchItems, 0);
    }

    [When(@"the estimator edits discount multiplier for the assembly item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheAssemblyItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForAssemblyItems, 0, SummaryGridColumns.netPrice);
    }

    [Then(@"the net price,total price on grid and total price on the footer for the assembly item is correct")]
    public void ThenTheNetPriceTotalPriceOnGridAndTotalPriceOnTheFooterForTheAssemblyItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditNetPrice(_scenarioRegionIndustry, _summaryDataForAssemblyItems, 0);
    }
  }
}

