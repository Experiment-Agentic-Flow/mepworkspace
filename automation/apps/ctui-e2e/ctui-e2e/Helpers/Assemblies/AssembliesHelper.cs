using MEP.automation.core;

namespace ctui_e2e.Helpers.Assemblies
{
  public class AssembliesHelper
  {
    private WebDriverManager _webDriverManager;

    public AssembliesHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }
  }
}
