using ctui_e2e.Pages.Assemblies;
using ctui_e2e.Pages.AssemblyBuilder;
using MEP.automation.core;
using MEP.automation.core.Pages;

namespace ctui_e2e.Helpers.AssemblyBuilder
{
  public class AssemblyBuilderHelper : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderPage _assemblybuilderpage;
    private AssembliesPage _assembliespage;
    private Spinners _spinner;

    public AssemblyBuilderHelper(WebDriverManager webDriverManager, AssemblyBuilderPage assemblyBuilderPage, Spinners spinner) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _assemblybuilderpage = assemblyBuilderPage;
      _spinner = spinner;
    }

    public void AddItem(string itemName)
    {
      _assemblybuilderpage.SearchItem(itemName);
      _assemblybuilderpage.WaitUntilContentSearchSpinnerIsNotVisible();
      _assemblybuilderpage.SelectItemByDescription(itemName);
      _assemblybuilderpage.ClickAddItem();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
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
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
    
  }
}
