using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;

namespace MEP.automation.core.Pages
  {
  public abstract class PageBase
    {
    public IWebDriver WebDriver { get; set; }

    public PageBase(WebDriverContext webDriverContext)
      {
      this.WebDriver = webDriverContext.WebDriver;
      }
    }
  }
