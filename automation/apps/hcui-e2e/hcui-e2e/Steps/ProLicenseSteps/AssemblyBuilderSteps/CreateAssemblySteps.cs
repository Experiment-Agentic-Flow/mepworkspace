using hcui_e2e.Helpers.Common;
using MEP.automation.assemblyLibrary.Helpers;
using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder;
using MEP.automation.assemblyLibrary.Pages.AssemblyBuilder;
using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ProLicenseSteps.AssemblyBuilderSteps
{
  [Binding]
  public class CreateAssemblySteps
  {
    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);
    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private AssembliesHelper _assembliesHelper;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssertHelper _assertHelper;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private CommonHelper _commonHelper;

    public CreateAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesHelper assembliesHelper,
      AssertHelper assertHelper, AssemblyBuilderPage assemblyBuilderPage, CommonHelper commonHelper)
    {
      _webDriverManager = webDriverManager;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
      _waitHelper = new WaitHelper(webDriverManager);
      _assemblyBuilderPage = assemblyBuilderPage;
      _commonHelper = commonHelper;
    }

    [Given(@"the estimator adds an item")]
    public void GivenTheEstimatorAddsAnItem()
    {
      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
    }

    [Given(@"the estimator clicks on create assembly button")]
    public void GivenTheEstimatorClicksOnCreateAssemblyButton()
    {
      _assembliesHelper.AddAssembly(0);
    }

    [Given(@"the estimator enters a name for the assembly")]
    public void GivenTheEstimatorEntersANameForTheAssembly()
    {
      _assemblyBuilderHelper.AddAssemblyName(_assemblyLibraryData.assemblyName);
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
      _assembliesHelper.AddFolder(_assemblyLibraryData.folderName);
      _assembliesHelper.AddAssembly(0);
      _assemblyBuilderHelper.AddAssemblyName(_assemblyLibraryData.assemblyName);
      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
      _assemblyBuilderHelper.ChangeHowOften(0, "99");
      _assemblyBuilderHelper.ChangeHowMany("99");
      _assemblyBuilderHelper.ChangeBase(0, "Absolute");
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
      Assert.Equal("Last non-Absolute item cannot be deleted", _assemblyBuilderPage.ReturnTextForTooltipDeleteAssemblyItemButton(0));
    }


    [Then(@"the assembly is saved successfully")]
    public void ThenTheAssemblyIsSavedSuccessfully()
    {
      _assertHelper.AssemblyNamePresent(_assemblyLibraryData.assemblyName);
    }

    [Then(@"the estimator cancels creation of the assembly")]
    public void ThenTheEstimatorCancelsCreationOfTheAssembly()
    {
      _assertHelper.NoAssemblyMessagePresent(_assemblyLibraryData.noAssemblyMessage);
    }

    [Then(@"the estimator remains with the assembly opened")]
    public void ThenTheEstimatorRemainsWithTheAssemblyOpened()
    {
      _assertHelper.AssemblyBuilderPageOpened();
    }
  }
}
