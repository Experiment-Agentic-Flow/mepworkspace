//using MEP.automation.assemblyLibrary.Helpers;
//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder;
//using MEP.automation.assemblyLibrary.Pages.AssemblyBuilder;
//using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
//using MEP.automation.core;
//using TechTalk.SpecFlow;
//using Xunit;

//namespace ctui_e2e.Steps.AssemblyBuilderSteps
//{
//  [Binding]
//  public class EditAssemblySteps
//  {
//    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);
//    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
//    private AssembliesHelper _assembliesHelper;
//    private AssemblyBuilderHelper _assemblyBuilderHelper;
//    private AssemblyBuilderPage _assemblyBuilderPage;
//    private AssertHelper _assertHelper;
//    private WebDriverManager _webDriverManager;

//    public EditAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assemblyBuilderHelper, AssembliesHelper assembliesHelper, AssertHelper assertHelper, AssemblyBuilderPage assemblyBuilderPage)
//    {
//      _webDriverManager = webDriverManager;
//      _assemblyBuilderHelper = assemblyBuilderHelper;
//      _assembliesHelper = assembliesHelper;
//      _assertHelper = assertHelper;
//      _assemblyBuilderPage = assemblyBuilderPage;
//    }

//    [Given(@"the estimator clicks on close button")]
//    public void GivenTheEstimatorClicksOnCloseButton()
//    {
//      _assemblyBuilderHelper.CloseAssembly();
//    }

//    [Given(@"the estimator clicks on save button")]
//    public void GivenTheEstimatorClicksOnSaveButton()
//    {
//      _assemblyBuilderHelper.SaveAssembly();
//    }

//    [Given(@"the estimator opens the assembly")]
//    public void GivenTheEstimatorOpensTheAssembly()
//    {
//      _assembliesHelper.OpenAssembly();
//    }

//    [Given(@"the estimator opens the assembly clicking the edit button")]
//    public void GivenTheEstimatorOpensTheAssemblyClickingTheEditButton()
//    {
//      _assembliesHelper.OpenAssemblyClickingEditButton();
//    }

//    [When(@"the estimator adds an item")]
//    public void WhenTheEstimatorAddsAnItem()
//    {
//      _assemblyBuilderHelper.AddItem(_assemblyBuilderData.itemName);
//    }

//    [When(@"the estimator changes the name of the assembly")]
//    public void WhenTheEstimatorChangesTheNameOfTheAssembly()
//    {
//      _assemblyBuilderHelper.EditAssemblyName(_assemblyLibraryData.assemblyNameEdited);
//    }

//    [When(@"the estimator changes the quantity of the existing item")]
//    public void WhenTheEstimatorChangesTheQuantityOfTheExistingItem()
//    {
//      _assemblyBuilderHelper.ChangeHowMany(_assemblyBuilderData.newQuantity);
//    }

//    [When(@"the estimator deletes the item")]
//    public void WhenTheEstimatorDeletesTheItem()
//    {
//      _assemblyBuilderHelper.DeleteItem();
//    }

//    [Then(@"the assembly is saved successfully with the new name")]
//    public void ThenTheAssemblyIsSavedSuccessfullyWithTheNewName()
//    {
//      _assertHelper.AssemblyNamePresent(_assemblyLibraryData.assemblyNameEdited);
//    }

//    [Then(@"the count of items is correct")]
//    public void ThenTheCountOfItemsIsCorrect()
//    {
//      Assert.Equal(2, _assemblyBuilderPage.ReturnNumberOfItemsFromAssembly());
//      _assembliesHelper.ClickCloseAssembly();
//    }

//    [Then(@"the edited assembly is saved successfully")]
//    public void ThenTheEditedAssemblyIsSavedSuccessfully()
//    {
//      _assertHelper.AssemblyNamePresent(_assemblyLibraryData.assemblyName);
//    }

//    [Then(@"the estimator opens the assembly")]
//    public void ThenTheEstimatorOpensTheAssembly()
//    {
//      _assembliesHelper.OpenAssembly();
//    }

//    [Then(@"the quantity is correct")]
//    public void ThenTheQuantityIsCorrect()
//    {
//      Assert.Equal(_assemblyBuilderData.newQuantity, _assemblyBuilderPage.ReturnTextForQuanity());
//      _assembliesHelper.ClickCloseAssembly();
//    }
//  }
//}
