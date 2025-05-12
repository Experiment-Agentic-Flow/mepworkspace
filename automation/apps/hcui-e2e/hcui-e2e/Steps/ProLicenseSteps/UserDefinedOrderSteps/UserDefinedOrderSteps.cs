using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Pages.Assemblies;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ProLicenseSteps.UserDefinedOrderSteps
{
  [Binding]
  public class UserDefinedOrderSteps
  {
    private AssembliesPage _assembliesPage;
    private AssemblyAssertHelper _assemblyAssertHelper;
    private CommonHelper _commonHelper;
    private FavoritesListsPage _favoritesListsPage;
    private ItemsPage _itemsPage;
    private Spinners _spinner;

    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
    (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    public UserDefinedOrderSteps(AssembliesPage assembliesPage,
      AssemblyAssertHelper assemblyAssertHelper, CommonHelper commonHelper,
      FavoritesListsPage favoritesListsPage, ItemsPage itemsPage,
      Spinners spinner)
    {
      _assembliesPage = assembliesPage;
      _assemblyAssertHelper = assemblyAssertHelper;
      _commonHelper = commonHelper;
      _favoritesListsPage = favoritesListsPage;
      _itemsPage = itemsPage;
      _spinner = spinner;
    }

    [Then(@"the estimator still sees the user defined defined order in the Assembly Library after going to Assembly Library tab and also navigating away")]
    public void ThenTheEstimatorStillSeesTheUserDefinedDefinedOrderInTheAssemblyLibraryAfterGoingToAssemblyLibraryTabAndAlsoNavigatingAway()
    {
      _commonHelper.SelectMenuFromMyContent("Assembly Library");
      _itemsPage.IsOrderButtonEnabled();
      _favoritesListsPage.IsDeleteListItemButtonEnabled();

      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyNameHCUI + "2-FirstAssembly", 0);
      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyNameHCUI + "2-SecondAssembly", 1);
      _assembliesPage.SelectFolderByIndex(1);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _itemsPage.IsOrderButtonEnabled();
      _favoritesListsPage.IsDeleteListItemButtonEnabled();

      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyNameHCUI + "1-FirstAssembly", 0);
    }
  }
}
