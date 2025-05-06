using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssemblyBuilder;
using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.favoritesHelper;
using hcui_e2e.Pages.Assemblies;
using hcui_e2e.Pages.AssemblyBuilder;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ProLicenseSteps.AssemblyBuilderSteps
{
  [Binding]
  public class CreateAssemblySteps
  {
    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
      (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    private List<ToastMessage> toastMessageDataList = JsonConvert.DeserializeObject<List<ToastMessage>>(File.ReadAllText(@"TestData/ToastMessage.json"));

    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AssembliesPage _assembliesPage;
    private AssemblyAssertHelper _assemblyAssertHelper;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private CommonHelper _commonHelper;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private FavoritesHelper _favoritesHelper;
    private Spinners _spinner;

    public CreateAssemblySteps(AssertHelper assertHelper, AssembliesPage assembliesPage, AssembliesHelper assembliesHelper, AssemblyAssertHelper assemblyAssertHelper, AssemblyBuilderHelper assemblyBuilderHelper,
       AssemblyBuilderPage assemblyBuilderPage, CommonHelper commonHelper,
      FavoritesHelper favoritesHelper, WebDriverManager webDriverManager,
      Spinners Spinner)
    {
      _assertHelper = assertHelper;
      _assembliesPage = assembliesPage;
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assemblyBuilderPage = assemblyBuilderPage;
      _commonHelper = commonHelper;
      _favoritesHelper = favoritesHelper;
      _spinner = Spinner;
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(webDriverManager);
    }

    [Given(@"the estimator adds an item")]
    public void GivenTheEstimatorAddsAnItem()
    {
      _assemblyBuilderHelper.AddItem(_assemblyData[1].itemName);
    }

    [Given(@"the estimator clicks on create assembly button")]
    public void GivenTheEstimatorClicksOnCreateAssemblyButton()
    {
      _assembliesHelper.AddAssembly(0);
    }

    [Given(@"the estimator enters a name for the assembly")]
    public void GivenTheEstimatorEntersANameForTheAssembly()
    {
      _assemblyBuilderHelper.AddAssemblyName(_assemblyData[0].assemblyName);
    }

    [When(@"the estimatior clicks on leave button")]
    public void WhenTheEstimatiorClicksOnLeaveButton()
    {
      _assemblyBuilderHelper.CancelCreateAssembly();
    }

    [When(@"the estimatior clicks on stay button")]
    public void WhenTheEstimatiorClicksOnStayButton()
    {
      _assemblyBuilderHelper.StayOnAssembly();
    }

    [When(@"the estimatior clicks on x button")]
    public void WhenTheEstimatiorClicksOnXButton()
    {
      _assemblyBuilderHelper.CloseAssemblyDialog();
    }

    [When(@"the estimator clicks on close button")]
    public void WhenTheEstimatorClicksOnCloseButton()
    {
      _assemblyBuilderHelper.CloseAssembly();
    }

    [When(@"the estimator clicks on save button")]
    public void WhenTheEstimatorClicksOnSaveButton()
    {
      _assemblyBuilderHelper.SaveAssembly();
    }

    [When(@"an assembly is added that has base absolute")]
    public void WhenAnAssemblyIsAddedThatHasBaseAbsolute()
    {
      _waitHelper.WaitUntilUrlContains("all-estimates");
      _commonHelper.SelectMenuFromMyContent("Assembly Library");
      _waitHelper.WaitUntilUrlContains("assemblies");
      _assembliesHelper.AddFolder(_assemblyData[0].folderName);
      _assembliesHelper.AddAssembly(0);
      _assemblyBuilderHelper.AddAssemblyName(_assemblyData[0].assemblyName);
      _assemblyBuilderHelper.AddItem(_assemblyData[1].itemName);
      _assemblyBuilderHelper.AddItem(_assemblyData[1].itemName);
      _assemblyBuilderHelper.ChangeHowOften(0, "99");
      _assemblyBuilderHelper.ChangeHowMany("99");
      _assemblyBuilderHelper.ChangeBase(0, "Absolute", 0);
      _assemblyBuilderHelper.SaveAssembly();
      _assemblyBuilderHelper.CloseAssembly();
    }

    [Then(@"the absolute assembly is saved successfully")]
    public void ThenTheAbsoluteAssemblyIsSavedSuccessfully()
    {
      _assembliesHelper.OpenAssembly();
      Assert.Equal("Absolute", _assemblyBuilderPage.ReturnTextForBase(0));
      Assert.Equal("1.00", _assemblyBuilderPage.ReturnTextForHowOften(0));
      Assert.Equal("99.00", _assemblyBuilderPage.ReturnTextForHowMany(0));
      Assert.True(_assemblyBuilderPage.IsHowOftenDisabled(0));
      _assemblyBuilderPage.ClickItemRow(1);
      _assemblyBuilderPage.MoveToDeleteButton();
      Assert.False(_assemblyBuilderPage.IsDeleteItemButtonDisabled());
      // This Assert is commented out because the method ReturnTextForTooltipDeleteAssemblyItemButton is not able to interact with the element in the page, this will be updated /removed in the future
      //Assert.Equal("Last non-Absolute item cannot be deleted", _assemblyBuilderPage.ReturnTextForTooltipDeleteAssemblyItemButton(0));
    }

    [Then(@"the assembly is saved successfully")]
    public void ThenTheAssemblyIsSavedSuccessfully()
    {
      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyName, 0);
    }

    [Then(@"the estimator cancels creation of the assembly")]
    public void ThenTheEstimatorCancelsCreationOfTheAssembly()
    {
      _assemblyAssertHelper.NoAssemblyMessagePresent(_assemblyData[0].noAssemblyMessage);
    }

    [Then(@"the estimator remains with the assembly opened")]
    public void ThenTheEstimatorRemainsWithTheAssemblyOpened()
    {
      _assemblyAssertHelper.AssemblyBuilderPageOpened();
    }

    [Given(@"the estimator creates multiple Assemblies in the folder")]
    public void GivenTheEstimatorCreatesMultipleAssembliesInTheFolder()
    {
      _commonHelper.SelectMenuFromMyContent("Assembly Library");
      _favoritesHelper.DeleteAllLists(toastMessageDataList[4]);
      _assembliesHelper.CreateFolder(_assemblyData[0].assemblyNameHCUI + "1", 0);
      _assemblyBuilderHelper.CreateAnAssembly(_assemblyData[0].assemblyNameHCUI + "1-FirstAssembly", _assemblyData[1].itemName);
      _favoritesHelper.CreateList(_assemblyData[0].assemblyNameHCUI + "2", toastMessageDataList[3]);
      _assembliesHelper.AddAssembly(0);
      _assemblyBuilderHelper.CreateAnAssembly(_assemblyData[0].assemblyNameHCUI + "2-FirstAssembly", _assemblyData[1].itemName);
      _assembliesPage.ClickCreateAssembly();
      _assemblyBuilderHelper.CreateAnAssembly(_assemblyData[0].assemblyNameHCUI + "2-SecondAssembly", _assemblyData[1].itemName);
    }
  }
}
