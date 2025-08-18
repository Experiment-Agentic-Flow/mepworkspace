using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class Favorites_TakeoffSteps
  {
    private AssertHelper _assertHelper;
    private CommonHelper _commonHelper;
    private FavoritesHelper _favoritesHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<EstimateLineItemData> estimateLineItems = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private List<EstimateLineItemData> item = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private List<EstimateLineItemData> itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private List<EstimateLineItemData> favoritesData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/FavoritesLists/FavoritesLists.json"));
    private WebDriverManager _webDriverManager;

    private List<EstimateLineItemData> proLicenseAuditTrailData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
   (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseAuditTrailData.json"));

    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;
    private string _scenarioRegionIndustry;
    private string quantity = "10";
    private ContentSearchPage _contentSearchPage;

    public Favorites_TakeoffSteps(
      AssertHelper assertHelper,
      CommonHelper commonHelper, ContentSearchPage contentSearchPage, Spinners spinners,
      FavoritesHelper favoritesHelper,
      ItemLibraryHelper itemLibraryHelper, ProjectHelper projectHelper,
      ScenarioContext scenarioContext,
      WebDriverManager webDriverManager
      )
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _contentSearchPage = contentSearchPage;
      _favoritesHelper = favoritesHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _webDriverManager = webDriverManager;
    }

    [When(@"the estimator take off a favorite Assembly item")]
    public void WhenTheEstimatorTakeOffAFavoritesAssemblyItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _favoritesHelper.SearchForFavorites();
      _commonHelper.Takeoff(item[8], quantity, true);
    }

    [When(@"the estimator takeoff a favorite item")]
    public void WhenTheEstimatorTakeOffAFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _favoritesHelper.SearchForFavorites();
      _commonHelper.Takeoff(item[9], quantity);
    }

    [When(@"the estimator takeoff a length and count based Assembly from Favorites in Full screen Takeoff")]
    public void WhenTheEstimatorTakeoffALengthAndCountBasedAssemblyFromFavoritesInFullScreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountBasedAssemblyFromFavoritesInFullscreen();
    }

    [Then(@"the length and count based Assembly is displayed in the audit trail")]
    public void ThenTheLengthAndCountBasedAssemblyIsDisplayedInTheAuditTrail()
    {
      _assertHelper.VerifyEstimateLineItemDataInTheAuditTrailAndTearDown(_scenarioRegionIndustry, estimateLineItems[11], 0);
    }

    [When(@"the estimator takeoff a Trimble Recommended list")]
    public void WhenTheEstimatorTakeoffATrimbleRecommendedList()
    {
      _commonHelper.CommonStepsToTakeoffATrimbleRecommendedListInFullscreen(estimateLineItems[12]);
    }

    [Then(@"the Trimble Recommended list item is displayed in the audit trail")]
    public void ThenTheTrimbleRecommendedListItemIsDisplayedInTheAuditTrail()
    {
      WaitForSpinnersToBeInvisible();

      var drilldownText = _contentSearchPage.ReturnTextFrom5Drilldown();
      WaitForSpinnersToBeInvisible();
      _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimate-takeoff");

      int dataIndex = drilldownText == "Pipe" ? 12 : drilldownText == "Valves" ? 13 : -1;

      if (dataIndex != -1)
      {
        _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, estimateLineItems[dataIndex], 0, false, "", true);
      }

      _projectHelper.DeleteAllProjects();
    }

    private void WaitForSpinnersToBeInvisible()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
