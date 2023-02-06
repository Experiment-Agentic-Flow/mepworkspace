using ctui_e2e.Pages.Assemblies;
using ctui_e2e.Pages.AssemblyBuilder;
using MEP.automation.core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace ctui_e2e.Helpers.AssemblyBuilder
{
  public class AssemblyBuilderHelper
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderPage _assemblybuilderpage;
    private AssembliesPage _assembliespage;

    public AssemblyBuilderHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _assemblybuilderpage = new AssemblyBuilderPage(webDriverManager);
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
      _assemblybuilderpage.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void CloseAssembly()
    {
      _assemblybuilderpage.ClickCloseAssembly();
    }
    public void AssemblyIspresent(string assemblyName)
    {
      Assert.Equal(assemblyName, _assemblybuilderpage.ReturnTextForAssemblyName());
    }
  }
}
