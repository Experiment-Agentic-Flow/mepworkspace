using ctui_e2e.Helpers;
using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Helpers.AssemblyBuilder;
using ctui_e2e.Pages.AssemblyBuilder;
using ctui_e2e.TestData.AssemblyBuilder;
using MEP.automation.core;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace ctui_e2e.Steps.AssemblyBuilderSteps
{
  [Binding]
  public class EditAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderHelper _assemblyBuilderHelper;
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AssemblyBuilderData _assemblyBuilderDataNames;
    private AssemblyBuilderPage _assemblyBuilderPage;
    private AssemblyBuilderData _assemblyBuilderData = JsonConvert.DeserializeObject<AssemblyBuilderData>(File.ReadAllText(@"../../../TestData/AssemblyBuilder/AssemblyBuilderData.json"));

    public EditAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesHelper assembliesHelper, AssertHelper assertHelper, AssemblyBuilderData assemblyBuilderDataNames, AssemblyBuilderPage assemblyBuilderPage)
    {
      _webDriverManager = webDriverManager;
      _assemblyBuilderHelper = assemblyBuilderHelper;
      _assembliesHelper = assembliesHelper;
      _assertHelper = assertHelper;
      _assemblyBuilderDataNames = assemblyBuilderDataNames;
      _assemblyBuilderPage = assemblyBuilderPage;
    }

    [Given(@"the estimator clicks on save button")]
    public void GivenTheEstimatorClicksOnSaveButton()
    {
      _assemblyBuilderHelper.SaveAssembly();
    }

    [Given(@"the estimator clicks on close button")]
    public void GivenTheEstimatorClicksOnCloseButton()
    {
      _assemblyBuilderHelper.CloseAssembly();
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

    [When(@"the estimator changes the quantity of the existing item")]
    public void WhenTheEstimatorChangesTheQuantityOfTheExistingItem()
    {
      _assemblyBuilderHelper.ChangeQuantity(_assemblyBuilderData.newQuantity);
    }

    [When(@"the estimator changes the name of the assembly")]
    public void WhenTheEstimatorChangesTheNameOfTheAssembly()
    {
      _assemblyBuilderHelper.EditAssemblyName(_assemblyBuilderDataNames.assemblyNameEdited);
    }

    [When(@"the estimator adds an item")]
    public void WhenTheEstimatorAddsAnItem()
    {
      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
    }

    [When(@"the estimator deletes the item")]
    public void WhenTheEstimatorDeletesTheItem()
    {
      _assemblyBuilderHelper.DeleteItem();
    }

    [Then(@"the edited assembly is saved successfully")]
    public void ThenTheEditedAssemblyIsSavedSuccessfully()
    {
      _assertHelper.AssertHelper_AssembliesGrid(_assemblyBuilderDataNames.assemblyName);
    }

    [Then(@"the assembly is saved successfully with the new name")]
    public void ThenTheAssemblyIsSavedSuccessfullyWithTheNewName()
    {
      _assertHelper.AssertHelper_AssembliesGrid(_assemblyBuilderDataNames.assemblyNameEdited);
      _assembliesHelper.DeleteAllFolders();
    }

    [Then(@"the estimator opens the assembly")]
    public void ThenTheEstimatorOpensTheAssembly()
    {
      _assembliesHelper.OpenAssembly();
    }

    [Then(@"the quantity is correct")]
    public void ThenTheQuantityIsCorrect()
    {
      Assert.Equal(_assemblyBuilderData.newQuantity, _assemblyBuilderPage.ReturnTextForQuanity());
      _assembliesHelper.ClickCloseAssemblyAndDeleteFolders();
    }

    [Then(@"the count of items is correct")]
    public void ThenTheCountOfItemsIsCorrect()
    {
      Assert.Equal(2, _assemblyBuilderPage.ReturnNumberOfItemsFromAssembly());
      _assembliesHelper.ClickCloseAssemblyAndDeleteFolders();
    }
  }
}
