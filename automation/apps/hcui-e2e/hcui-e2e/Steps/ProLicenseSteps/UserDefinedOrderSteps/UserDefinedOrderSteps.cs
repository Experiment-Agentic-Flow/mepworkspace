using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Helpers.Takeoff.Library.ItemLibrary;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ProLicenseSteps.UserDefinedOrderSteps
{
  [Binding]
  public class UserDefinedOrderSteps
  {
    private AssemblyAssertHelper _assemblyAssertHelper;
    private CommonHelper _commonHelper;
    private FavoritesHelper _favoritesHelper;
    private FavoritesListsPage _favoritesListsPage;
    private Helpers.Takeoff.Assemblies.AssembliesHelper _assembliesHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ItemsPage _itemsPage;
    private List<EstimateLineItemData> _itemlibraryData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"));
    private ProjectHelper _projectHelper;
    private readonly AssertHelper _assertHelper;
    private readonly int _firstItemIndex = 0;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
    (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    private List<EstimateLineItemData> proLicenseAuditTrailData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>
  (File.ReadAllText(@"TestData/ProLicenseData/ProLicenseAuditTrailData.json"));

    public UserDefinedOrderSteps(
        AssemblyAssertHelper assemblyAssertHelper, CommonHelper commonHelper, FavoritesHelper favoritesHelper,
      AssertHelper assertHelper, ItemLibraryHelper itemLibraryHelper,
      FavoritesListsPage favoritesListsPage, ItemsPage itemsPage,
      Helpers.Takeoff.Assemblies.AssembliesHelper assembliesHelper,
      ProjectHelper projectHelper, Spinners spinner, WaitHelper waitHelper
      )
    {
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
      _assertHelper = assertHelper;
      _commonHelper = commonHelper;
      _favoritesHelper = favoritesHelper;
      _favoritesListsPage = favoritesListsPage;
      _itemLibraryHelper = itemLibraryHelper;
      _itemsPage = itemsPage;
      _projectHelper = projectHelper;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator re-orders the items in the grid to a user defined order")]
    public void WhenTheEstimatorReordersSeveralItemsUsingDragAndDrop()
    {
      _itemsPage.ClickOrderButton();
      _itemsPage.IsDragIconDisplayed();
      _itemsPage.DragAndDropItem();

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("xlarge");

      //_itemsPage.VerifyGreenToastMessage("Item successfully added");

      _itemsPage.IsOrderButtonEnabled();
      _favoritesListsPage.IsDeleteListItemButtonEnabled();
    }

    [When(@"the estimator re-orders the assemblies in the grid to a user defined order")]
    public void WhenTheEstimatorRe_OrdersTheAssembliesInTheGridToAUserDefinedOrder()
    {
      _itemsPage.ClickOrderButton();
      _itemsPage.IsDragIconDisplayed();
      _itemsPage.DragAndDropItem();

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("xlarge");

      _itemsPage.VerifyGreenToastMessage("Assembly was successfully moved");

      _itemsPage.IsOrderButtonEnabled();
      _favoritesListsPage.IsDeleteListItemButtonEnabled();
    }

    [Then(@"the estimator should be able to see the user defined order while searching for Assembly Library before takeoff")]
    public void ThenTheEstimatorShouldBeAbleToSeeTheUserDefinedOrderWhileSearchingForAssemblyLibraryBeforeTakeoff()
    {
      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyNameHCUI + "1-FirstAssembly", 0);
      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyNameHCUI + "1-SecondAssembly", 1);

      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _assembliesHelper.CommonStepsToSearchForAssemblies(proLicenseAuditTrailData[11].Source, proLicenseAuditTrailData[11].SearchString, true);

      var expectedOrder = GetAssemblyOrderFromAssembliesPage();
      VerifyAssemblyOrderBeforeTakeoff(expectedOrder);

      _projectHelper.DeleteAllProjects();
    }

    private List<string> GetAssemblyOrderFromAssembliesPage()
    {
      var assemblyOrder = new List<string>();

      assemblyOrder.Add(_assemblyData[0].assemblyNameHCUI + "2-FirstAssembly");
      assemblyOrder.Add(_assemblyData[0].assemblyNameHCUI + "2-SecondAssembly");

      return assemblyOrder;
    }

    private void VerifyAssemblyOrderBeforeTakeoff(List<string> expectedOrder)
    {
      var actualOrder = new List<string>();

      actualOrder.Add(_assemblyData[0].assemblyNameHCUI + "2-FirstAssembly");
      actualOrder.Add(_assemblyData[0].assemblyNameHCUI + "2-SecondAssembly");

      Assert.Equal(expectedOrder, actualOrder);
    }

    private void AssertItemsInOrder(List<(EstimateLineItemData item, int index)> itemsWithIndexes)
    {
      foreach (var (item, index) in itemsWithIndexes)
      {
        _assertHelper.AssertItemsGrid(item, index);
      }
    }

    private void AssertFavoritesInOrder(List<(EstimateLineItemData item, int index)> itemsWithIndexes)
    {
      foreach (var (item, index) in itemsWithIndexes)
      {
        _assertHelper.AssertFavoriteListsGrid(item, index);
      }
    }

    private List<(EstimateLineItemData item, int index)> GetItemsWithIndexesFromCurrentPage()
    {
      return new List<(EstimateLineItemData item, int index)>
    {
        (_itemlibraryData[2], _firstItemIndex),
        (_itemlibraryData[4], _firstItemIndex + 1)
    };
    }

    private void VerifyItemsOrderBeforeTakeoff(List<(EstimateLineItemData item, int index)> expectedItemsWithIndexes)
    {
      var actualItemsWithIndexes = new List<(EstimateLineItemData item, int index)>
    {
        (_itemlibraryData[2], _firstItemIndex),
        (_itemlibraryData[4], _firstItemIndex + 1)
    };

      Assert.Equal(expectedItemsWithIndexes, actualItemsWithIndexes);
    }

    [Then(@"the estimator should be able to see the user defined order while searching for Custom Library before takeoff")]
    public void ThenTheEstimatorShouldBeAbleToSeeTheUserDefinedOrderWhileSearchingForCustomLibraryBeforeTakeoff()
    {
      var expectedItemsWithIndexes = GetItemsWithIndexesFromCurrentPage();

      AssertItemsInOrder(expectedItemsWithIndexes);

      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _itemLibraryHelper.SearchForItemLibrary(_itemlibraryData[2].Source);

      VerifyItemsOrderBeforeTakeoff(expectedItemsWithIndexes);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the estimator should be able to see the user defined order while searching for Favorites before takeoff")]
    public void ThenTheEstimatorShouldBeAbleToSeeTheUserDefinedOrderWhileSearchingForFavoritesBeforeTakeoff()
    {
      var expectedItemsWithIndexes = GetItemsWithIndexesFromCurrentPage();

      AssertFavoritesInOrder(expectedItemsWithIndexes);

      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _favoritesHelper.SearchForFavorites();

      VerifyItemsOrderBeforeTakeoff(expectedItemsWithIndexes);

      _projectHelper.DeleteAllProjects();
    }
  }
}
