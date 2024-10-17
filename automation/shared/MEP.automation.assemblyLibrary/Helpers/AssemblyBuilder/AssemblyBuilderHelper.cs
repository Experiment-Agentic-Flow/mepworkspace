//using MEP.automation.assemblyLibrary.Pages.AssemblyBuilder;
//using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
//using MEP.automation.core;
//using MEP.automation.core.Helpers;
//using MEP.automation.core.Pages;

//namespace MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder
//{
//  public class AssemblyBuilderHelper : BasePageModel
//  {
//    private WebDriverManager _webDriverManager;
//    private WaitHelper _waitHelper;
//    private Spinners _spinner;
//    private AssemblyBuilderPage _assemblyBuilderPage;

//    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
//    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);

//    public AssemblyBuilderHelper(WebDriverManager webDriverManager, WaitHelper waitHelper, Spinners spinner, AssemblyBuilderPage assemblybuilderpage) : base(webDriverManager)
//    {
//      _webDriverManager = webDriverManager;
//      _waitHelper = waitHelper;
//      _spinner = spinner;
//      _assemblyBuilderPage = assemblybuilderpage;
//    }

//    public void AddAssemblyName(string assemblyName)
//    {
//      _assemblyBuilderPage.InsertAssemblyName(assemblyName);
//    }

//    public void AddItem(string itemName)
//    {
//      _assemblyBuilderPage.SearchItem(itemName);
//      _spinner.WaitForTinyBlueSpinnerToBeVisible();
//      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
//      _assemblyBuilderPage.SelectItemByCatalogNumber(_assemblyBuilderData.catalogNumber);
//      _assemblyBuilderPage.ClickAddItem();
//      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//    }

//    public void AddItemToTakeoff(string itemName, int index, int indexForX = 99)
//    {
//      _assemblyBuilderPage.SearchItemByIndex(itemName, index);
//      _spinner.WaitForTinyBlueSpinnerToBeVisible();
//      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
//      _assemblyBuilderPage.SelectItemByCatalogNumber(_assemblyBuilderData.catalogNumber);
//      _assemblyBuilderPage.ClickAddItemByIndex(index);
//      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//      if (indexForX != 99)
//      {
//        _assemblyBuilderPage.ClickXButton(indexForX);
//      }
//      else
//      {
//        _assemblyBuilderPage.ClickXButton(index);
//      }
     
//    }

//    public void CancelCreateAssembly()
//    {
//      _assemblyBuilderPage.InsertAssemblyName(_assemblyLibraryData.assemblyName);
//      _assemblyBuilderPage.ClickCloseAssembly();
//      _assemblyBuilderPage.ClickLeaveButton();
//      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//    }

//    public void ChangeBase(int indexOfItemToChange, string newBase)
//    {
//      _assemblyBuilderPage.ClickBase(indexOfItemToChange);
//      _assemblyBuilderPage.ClickBaseDropDown();
//      switch (newBase)
//      {        
//        case "Count":
//          _assemblyBuilderPage.ClickBaseValue(0);
//          break;
//        case "Length":
//          _assemblyBuilderPage.ClickBaseValue(1);
//          break;
//        case "Absolute":
//          _assemblyBuilderPage.ClickBaseValue(2);
//          break;
//        default:
//          _assemblyBuilderPage.ClickBaseValue(0);
//          break;
//      }
//    }

//    public void ChangeHowMany(string newHowMany)
//    {
//      _assemblyBuilderPage.ClickHowManyInput();
//      _assemblyBuilderPage.ClearHowManyfield();
//      _assemblyBuilderPage.InsertNewHowMany(newHowMany);
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//    }

//    public void ChangeHowOften(int index, string newHowOften)
//    {
//      _assemblyBuilderPage.ClickHowOftenInput(index);
//      _assemblyBuilderPage.ClearHowOftenfield();
//      _assemblyBuilderPage.InsertNewHowOften(index, newHowOften);
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//    }

//    public void CloseAssembly()
//    {
//      _assemblyBuilderPage.ClickCloseAssembly();
//      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//    }

//    public void CloseAssemblyDialog()
//    {
//      _assemblyBuilderPage.InsertAssemblyName(_assemblyLibraryData.assemblyName);
//      _assemblyBuilderPage.ClickCloseAssembly();
//      _assemblyBuilderPage.ClickCloseDialogAssemblyButton();
//    }    

//    public void DeleteItem()
//    {
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//      _assemblyBuilderPage.ClickAssemblyItem();
//      _assemblyBuilderPage.ClickDeleteItemButton();
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//    }

//    public void EditAssemblyName(string assemblyNameEdited)
//    {
//      _assemblyBuilderPage.ClearAssemblyName();
//      _assemblyBuilderPage.InsertAssemblyName(assemblyNameEdited);
//    }

//    public void SaveAssembly()
//    {
//      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
//      _waitHelper.PowerNap("large");
//      _assemblyBuilderPage.ClickSaveAssembly();
//      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
//    }

//    public void StayOnAssembly()
//    {
//      _assemblyBuilderPage.InsertAssemblyName(_assemblyLibraryData.assemblyName);
//      _assemblyBuilderPage.ClickCloseAssembly();
//      _assemblyBuilderPage.ClickStayButton();
//    }
//  }
//}
