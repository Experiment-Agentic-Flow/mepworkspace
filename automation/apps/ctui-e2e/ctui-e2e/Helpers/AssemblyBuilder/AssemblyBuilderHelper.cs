using ctui_e2e.Pages.Assemblies;
using ctui_e2e.Pages.AssemblyBuilder;
using ctui_e2e.TestData.AssemblyBuilder;
using MEP.automation.core;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System.IO;

namespace ctui_e2e.Helpers.AssemblyBuilder
{
  public class AssemblyBuilderHelper
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderPage _assemblybuilderpage;
    private Spinners _spinner;
    AssemblyBuilderData _assemblyBuilderData = JsonConvert.DeserializeObject<AssemblyBuilderData>(File.ReadAllText(@"../../../TestData/AssemblyBuilder/AssemblyBuilderData.json"));
 
    public AssemblyBuilderHelper(WebDriverManager webDriverManager, Spinners spinner)
    {
      _webDriverManager = webDriverManager;
      _assemblybuilderpage = new AssemblyBuilderPage(webDriverManager);
      _spinner = spinner;
    }

    public void AddAssemblyName(string assemblyName)
    {
      _assemblybuilderpage.InsertAssemblyName(assemblyName);
    }

    public void AddItem(string itemName)
    {
      _assemblybuilderpage.SearchItem(itemName);
      _assemblybuilderpage.WaitUntilContentSearchSpinnerIsNotVisible();
      _assemblybuilderpage.SelectItemByDescription(_assemblyBuilderData.catalogNumber);
      _assemblybuilderpage.ClickAddItem();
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
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void DeleteItem()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblybuilderpage.ClickAssemblyItem();
      _assemblybuilderpage.ClickDeleteItemButton();
    }

    public void EditAssemblyName(string assemblyNameEdited)
    {
      _assemblybuilderpage.ClearAssemblyName();
      _assemblybuilderpage.InsertAssemblyName(assemblyNameEdited);
    }

    public void SaveAssembly()
    {
      _assemblybuilderpage.ClickSaveAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
