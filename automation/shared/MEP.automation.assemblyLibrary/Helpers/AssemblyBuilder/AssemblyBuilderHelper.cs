using MEP.automation.assemblyLibrary.Pages.AssemblyBuilder;
using MEP.automation.assemblyLibrary.TestData.AssemblyLibraryData;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace MEP.automation.assemblyLibrary.Helpers.AssemblyBuilder
{
  public class AssemblyBuilderHelper : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private Spinners _spinner;
    private AssemblyBuilderPage _assemblybuilderpage;

    private AssemblyLibraryData _assemblyBuilderData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 1);
    private AssemblyLibraryData _assemblyLibraryData = AssemblyLibraryData.LoadFromJsonFile(@"TestData/AssemblyLibrary/AssemblyLibraryData.json", 0);

    public AssemblyBuilderHelper(WebDriverManager webDriverManager, WaitHelper waitHelper, Spinners spinner, AssemblyBuilderPage assemblybuilderpage) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
      _spinner = spinner;
      _assemblybuilderpage = assemblybuilderpage;
    }

    public void AddAssemblyName(string assemblyName)
    {
      _assemblybuilderpage.InsertAssemblyName(assemblyName);
    }

    public void AddItem(string itemName)
    {
      _assemblybuilderpage.SearchItem(itemName);
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblybuilderpage.SelectItemByCatalogNumber(_assemblyBuilderData.catalogNumber);
      _assemblybuilderpage.ClickAddItem();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CancelCreateAssembly()
    {
      _assemblybuilderpage.InsertAssemblyName(_assemblyLibraryData.assemblyName);
      _assemblybuilderpage.ClickCloseAssembly();
      _assemblybuilderpage.ClickLeaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void ChangeQuantity(string newQuantity)
    {
      _assemblybuilderpage.ClickQuantityInput();
      _assemblybuilderpage.ClickClearQuantityButton();
      _assemblybuilderpage.InsertNewQty(newQuantity);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CloseAssembly()
    {
      _assemblybuilderpage.ClickCloseAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CloseAssemblyDialog()
    {
      _assemblybuilderpage.InsertAssemblyName(_assemblyLibraryData.assemblyName);
      _assemblybuilderpage.ClickCloseAssembly();
      _assemblybuilderpage.ClickCloseDialogAssemblyButton();
    }

    public void DeleteItem()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assemblybuilderpage.ClickAssemblyItem();
      _assemblybuilderpage.ClickDeleteItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditAssemblyName(string assemblyNameEdited)
    {
      _assemblybuilderpage.ClearAssemblyName();
      _assemblybuilderpage.InsertAssemblyName(assemblyNameEdited);
    }

    public void SaveAssembly()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _assemblybuilderpage.ClickSaveAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void StayOnAssembly()
    {
      _assemblybuilderpage.InsertAssemblyName(_assemblyLibraryData.assemblyName);
      _assemblybuilderpage.ClickCloseAssembly();
      _assemblybuilderpage.ClickStayButton();
    }
  }
}
