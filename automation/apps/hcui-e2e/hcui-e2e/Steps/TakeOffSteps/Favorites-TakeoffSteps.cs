using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Helpers.Takeoff.TakeoffFavoritesHelper;
using hcui_e2e.TestData;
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
    private ContentSearchHelper _contentSearchHelper;
    private TakeoffFavoritesHelper _takeoffFavoritesHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private List<EstimateLineItemData> item = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/Takeoff.json"));
    private string quantity = "10";

    public Favorites_TakeoffSteps(
      AssertHelper assertHelper,
      CommonHelper commonHelper, Spinners spinners,
      ContentSearchHelper contentSearchHelper,
      ScenarioContext scenarioContext,
      ItemLibraryHelper itemLibraryHelper, ProjectHelper projectHelper,
      TakeoffFavoritesHelper takeoffFavoritesHelper
      )
    {
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _scenarioContext = scenarioContext;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinners;
      _takeoffFavoritesHelper = takeoffFavoritesHelper;
    }

    [Then(@"the favorite Assembly item is displayed in the audit trail")]
    public void ThenTheFavoriteAssemblyItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[6], 0);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the favorite Trade Service item is displayed in the audit trail")]
    public void ThenTheFavoriteTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, contentData[5], 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator take off a favorite Assembly item")]
    public void WhenTheEstimatorTakeOffAFavoritesAssemblyItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _takeoffFavoritesHelper.SearchForFavorites();
      _commonHelper.TakeoffContent(item[8], quantity, true);
    }

    [When(@"the estimator takeoff a favorite item")]
    public void WhenTheEstimatorTakeOffAFavoritesItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _takeoffFavoritesHelper.SearchForFavorites();
      _commonHelper.TakeoffContent(item[9], quantity, true);
    }
  }
}
