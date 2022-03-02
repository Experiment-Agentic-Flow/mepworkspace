using MEP.automation.core.Helper;
using OpenQA.Selenium;

namespace MEP.automation.core.Pages
{
  public abstract class BasePageModel
  {
    public IWebDriver WebDriver { get; set; }

    protected ActionsHelper ActionsHelper { get; private set; }

    protected WaitHelper WaitHelper { get; private set; }

    public BasePageModel(WebDriverManager webDriverContext)
    {
      this.WebDriver = webDriverContext.WebDriver;
      ActionsHelper = new ActionsHelper(webDriverContext);
      WaitHelper = new WaitHelper(webDriverContext);
    }
  }
}
