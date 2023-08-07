using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Helpers.Summary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.CustomItems;
using hcui_e2e.TestData.Summary;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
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
    private ContentSearchHelper _contentSearchHelper;
    private CustomItemHelper _customItemHelper;
    private ScenarioContext _scenarioContext;
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private SummaryPage _summaryPage;
    private SummaryHelper _summaryHelper;
    private WaitHelper _waitHelper;


    private string contentSearchData = File.ReadAllText(@"TestData/ContentSearch.json");
    private Content naElecAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private SummaryGridData _summaryDataForAssemblyItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditNetPrice.json"))[5];
    private SummaryGridData _summaryDataForContentSearchItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditNetPrice.json"))[1];
    private SummaryGridData _summaryDataForCustomItems = JsonConvert.DeserializeObject<List<SummaryGridData>>(File.ReadAllText(@"TestData/Summary/SummaryGridDataEditNetPrice.json"))[0];
    
    private string _scenarioRegionIndustry;
    private string quantity = "10";
    private int[] xyCoords = { 0, 0, 500, 0 };

    public EditItemNetPriceSteps(AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, CustomItemHelper customItemHelper,
      NavigationMenuPage navigationMenuPage, ProjectHelper projectHelper, ScenarioContext scenarioContext, SummaryHelper summaryHelper,
      SummaryPage summaryPage, WaitHelper waitHelper)
    {
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _customItemHelper = customItemHelper;
      _navigationMenuPage = navigationMenuPage;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _summaryHelper = summaryHelper;
      _summaryPage = summaryPage;           
      _waitHelper = waitHelper;

      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Given(@"the estimator creates and commits custom items with following data:")]
    public void GivenTheEstimatorCreatesAndCommitsCustomItemsWithFollowingData(Table table)
    {
      _auditTrailPage.ClickCustomItemsLink();
      var customItems = table.CreateSet<CustomItemsData>();
      foreach (var customItem in customItems)
      {
        _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, customItem);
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
      _contentSearchHelper.SearchForAssembly(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);
    }

    [When(@"the estimator edits net price for the custom item")]
    public void WhenTheEstimatorEditsNetPriceForTheCustomItem()
    {
      _summaryHelper.UpdateNetPrice(_summaryDataForCustomItems.UpdatedNetPrice, 16, false);
    }

    [Then(@"the dm,total price on grid and total price on the footer for the custom item is correct")]
    public void ThenTheDmTotalPriceOnGridAndTotalPriceOnTheFooterForTheCustomItemIsCorrect()
    {
      AssertHelper(_summaryDataForCustomItems.UpdatedDiscountMultiplier, _summaryDataForCustomItems.UpdatedTotalPrice,
        _summaryDataForCustomItems.UpdatedTotalPriceOnFooter, false);
    }

    [When(@"the estimator edits net price for the content search item")]
    public void WhenTheEstimatorEditsNetPriceForTheContentSearchItem()
    {
      _summaryHelper.UpdateNetPrice(_summaryDataForContentSearchItems.UpdatedNetPrice, 16, false);
    }

    [Then(@"the dm,total price on grid and total price on the footer for the content search item is correct")]
    public void ThenTheDmTotalPriceOnGridAndTotalPriceOnTheFooterForTheContentSearchItemIsCorrect()
    {
      AssertHelper(_summaryDataForContentSearchItems.UpdatedDiscountMultiplier,
        _summaryDataForContentSearchItems.UpdatedTotalPrice, _summaryDataForContentSearchItems.UpdatedTotalPriceOnFooter, false);
    }

    [When(@"the estimator edits net price for the assembly item")]
    public void WhenTheEstimatorEditsNetPriceForTheAssemblyItem()
    {
      _summaryHelper.UpdateNetPrice(_summaryDataForAssemblyItems.UpdatedNetPrice, 16, false);
    }

    [Then(@"the dm,total price on grid and total price on the footer for the assembly item is correct")]
    public void ThenTheDmTotalPriceOnGridAndTotalPriceOnTheFooterForTheAssemblyItemIsCorrect()
    {
      AssertHelper(_summaryDataForAssemblyItems.UpdatedDiscountMultiplier, _summaryDataForAssemblyItems.UpdatedTotalPrice,
        _summaryDataForAssemblyItems.UpdatedTotalPriceOnFooter, false);
    }

    private void AssertHelper(string discountMultiplier, string totalPrice, string totalPriceInFooter, bool scroll)
    {
      _waitHelper.PowerNap("large");
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }      
      Assert.Equal(discountMultiplier, _summaryPage.ReturnTextForDiscountMultiplier(0));
      Assert.Equal(totalPrice, _summaryPage.ReturnTextForTotalPrice(0));
      Assert.Equal(totalPriceInFooter, _summaryPage.ReturnTotalPriceInFooter());
      _projectHelper.DeleteAllProjects();
    }
  }
}

