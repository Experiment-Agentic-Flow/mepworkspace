using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Assemblies;
using hcui_e2e.Helpers.AssemblyBuilder;
using hcui_e2e.Pages.AssemblyBuilder;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using TechTalk.SpecFlow;
using Xunit;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;

namespace hcui_e2e.Steps.ProLicenseSteps.AssemblyBuilderSteps
{
  [Binding]
  public class EditAssemblySteps
  {
    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
      (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    private AssembliesHelper _assembliesHelper;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private AssemblyAssertHelper _assemblyAssertHelper;
    private WebDriverManager _webDriverManager;

    public EditAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesHelper assembliesHelper,
      AssemblyAssertHelper assemblyAssertHelper, AssemblyBuilderPage assemblyBuilderPage)
    {
      _webDriverManager = webDriverManager;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesHelper = assembliesHelper;
      _assemblyAssertHelper = assemblyAssertHelper;
      _assemblyBuilderPage = assemblyBuilderPage;
    }

    [Given(@"the estimator clicks on close button")]
    public void GivenTheEstimatorClicksOnCloseButton()
    {
      _assemblyBuilderHelper.CloseAssembly();
    }

    [Given(@"the estimator clicks on save button")]
    public void GivenTheEstimatorClicksOnSaveButton()
    {
      _assemblyBuilderHelper.SaveAssembly();
    }

    [Given(@"the estimator opens the assembly")]
    public void GivenTheEstimatorOpensTheAssembly()
    {
      _assembliesHelper.OpenAssembly();
    }

    [Given(@"the estimator opens the assembly clicking the edit button")]
    public void GivenTheEstimatorOpensTheAssemblyClickingTheEditButton()
    {
      _assembliesHelper.OpenAssemblyClickingEditButton();
    }

    [When(@"the estimator adds an item")]
    public void WhenTheEstimatorAddsAnItem()
    {
      _assemblyBuilderHelper.AddItem(_assemblyData[1].itemName);
    }

    [When(@"the estimator changes the name of the assembly")]
    public void WhenTheEstimatorChangesTheNameOfTheAssembly()
    {
      _assemblyBuilderHelper.EditAssemblyName(_assemblyData[0].assemblyNameEdited);
    }

    [When(@"the estimator changes the quantity of the existing item")]
    public void WhenTheEstimatorChangesTheQuantityOfTheExistingItem()
    {
      _assemblyBuilderHelper.ChangeHowMany(_assemblyData[1].newQuantity);
    }

    [When(@"the estimator deletes the item")]
    public void WhenTheEstimatorDeletesTheItem()
    {
      _assemblyBuilderHelper.DeleteItem();
    }

    [Then(@"the assembly is saved successfully with the new name")]
    public void ThenTheAssemblyIsSavedSuccessfullyWithTheNewName()
    {
      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyNameEdited, 0);
    }

    [Then(@"the count of items is correct")]
    public void ThenTheCountOfItemsIsCorrect()
    {
      Assert.Equal(2, _assemblyBuilderPage.ReturnNumberOfItemsFromAssembly());
      _assembliesHelper.ClickCloseAssembly();
    }

    [Then(@"the edited assembly is saved successfully")]
    public void ThenTheEditedAssemblyIsSavedSuccessfully()
    {
      _assemblyAssertHelper.AssemblyNamePresent(_assemblyData[0].assemblyName, 0);
    }

    [Then(@"the estimator opens the assembly")]
    public void ThenTheEstimatorOpensTheAssembly()
    {
      _assembliesHelper.OpenAssembly();
    }

    [Then(@"the quantity is correct")]
    public void ThenTheQuantityIsCorrect()
    {
      Assert.Equal(_assemblyData[1].newQuantity, _assemblyBuilderPage.ReturnTextForQuanity());
      _assembliesHelper.ClickCloseAssembly();
    }
  }
}
