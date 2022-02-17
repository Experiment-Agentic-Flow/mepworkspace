using OpenQA.Selenium;

namespace MEP.automation.project.Helper
{
    public class ProjectHelper
    {
    private IWebDriver Driver { get; }

    public ProjectHelper(IWebDriver webDriver)
    {
      Driver = webDriver;
    }

    public string GetUrl() => Driver.Url;

  }
}
