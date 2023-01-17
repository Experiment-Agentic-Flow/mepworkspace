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
using hcui_e2e.Helpers.Summary;
using hcui_e2e.TestData.CustomItems;
using Newtonsoft.Json;
using System.Collections.Generic;
using hcui_e2e.TestData.Summary;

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
    private SummaryHelper _summaryHelper;

    string contentSearchData = File.ReadAllText(@"TestData/ContentSearch.json");
    SummaryGridData _summaryDataForCustomItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[0];
    SummaryGridData _summaryDataForContentSearchItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[1];
    SummaryGridData _summaryDataForAssemblyItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridData.json"))[5];



    public EditItemDicsountMultiplierSteps(ScenarioContext scenarioContext, CustomItemHelper customItemHelper, AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, SummaryPage summaryPage, NavigationMenuPage navigationMenuPage, SummaryHelper summaryHelper)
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

    [When(@"the estimator edits discount multiplier for the custom item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheCustomItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForCustomItems, 0, SummaryGridColumns.discountMultiplier);
    }

    [Then(@"the net price,total price on grid and total price on the footer for the custom item is correct")]
    public void ThenTheNetPriceTotalPriceOnGridAndTotalPriceOnTheFooterForTheCustomItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditDM(_scenarioRegionIndustry, _summaryDataForCustomItems, 0);
    }

    [When(@"the estimator edits discount multiplier for the content search item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheContentSearchItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForContentSearchItems, 0, SummaryGridColumns.discountMultiplier);
    }

    [Then(@"the net price,total price on grid and total price on the footer for the content search item is correct")]
    public void ThenTheNetPriceTotalPriceOnGridAndTotalPriceOnTheFooterForTheContentSearchItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditDM(_scenarioRegionIndustry, _summaryDataForContentSearchItems,0);
    }

    [When(@"the estimator edits discount multiplier for the assembly item")]
    public void WhenTheEstimatorEditsDiscountMultiplierForTheAssemblyItem()
    {
      _summaryHelper.EnterNewValueInGridCell(_scenarioRegionIndustry, _summaryDataForAssemblyItems, 0, SummaryGridColumns.discountMultiplier);
    }

    [Then(@"the net price,total price on grid and total price on the footer for the assembly item is correct")]
    public void ThenTheNetPriceTotalPriceOnGridAndTotalPriceOnTheFooterForTheAssemblyItemIsCorrect()
    {
      _summaryHelper.AssertionHelperEditDM(_scenarioRegionIndustry, _summaryDataForAssemblyItems, 0);
    }
  }
}
