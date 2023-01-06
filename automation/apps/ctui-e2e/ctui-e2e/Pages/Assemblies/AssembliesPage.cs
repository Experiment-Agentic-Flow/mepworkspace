using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace ctui_e2e.Pages.Assemblies
{
  public class AssembliesPage : BasePageModel
  {
    public AssembliesPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    //By Elements
    private By _byCreateButton = By.Id("addButton");

    //IWebElements

    //IReadOnlyCollection

    //Methods
    public void WaitUntilAddFolderButtonExists() => WaitHelper.WaitUntilElementExists(_byCreateButton);
  }
}
