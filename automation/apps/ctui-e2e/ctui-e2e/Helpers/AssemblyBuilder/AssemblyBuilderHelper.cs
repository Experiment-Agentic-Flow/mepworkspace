using ctui_e2e.Pages.Assemblies;
using ctui_e2e.Pages.AssemblyBuilder;
using MEP.automation.core;
using MEP.automation.core.Pages;

namespace ctui_e2e.Helpers.AssemblyBuilder
{
  public class AssemblyBuilderHelper
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderPage _assemblybuilderpage;
    private AssembliesPage _assembliespage;
    private Spinners _spinner;

    public AssemblyBuilderHelper(WebDriverManager webDriverManager, Spinners spinner)
    {
      _webDriverManager = webDriverManager;
      _assemblybuilderpage = new AssemblyBuilderPage(webDriverManager);
      _spinner = spinner;
    }

    public void AddItem(string itemName)
    {
      _assemblybuilderpage.SearchItem(itemName);
      _assemblybuilderpage.WaitUntilContentSearchSpinnerIsNotVisible();
      _assemblybuilderpage.SelectItemByDescription(itemName);
      _assemblybuilderpage.ClickAddItem();
    }

    public void AddAssemblyName(string assemblyName)
    {
      _assemblybuilderpage.InsertAssemblyName(assemblyName);
    }

    public void SaveAssembly()
    {
      _assemblybuilderpage.ClickSaveAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CloseAssembly()
    {
      _assemblybuilderpage.ClickCloseAssembly();
    }

    public void ChangeQuantity(string newQuantity)
    {
      _assemblybuilderpage.ClickQuantityInput();
      _assemblybuilderpage.ClickClearQuantityButton();
      _assemblybuilderpage.InsertNewQty(newQuantity);
    }
    
  }
}
