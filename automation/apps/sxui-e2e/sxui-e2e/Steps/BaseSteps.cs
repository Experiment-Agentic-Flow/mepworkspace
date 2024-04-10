using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;

namespace sxui_e2e.Steps;

public abstract class BaseSteps
{
  public BaseSteps(WebDriverManager webDriverManager)
  {
    WebDriver = webDriverManager.WebDriver;
    Spinners = new Spinners(webDriverManager);
    Toast = new Toast(webDriverManager);
  }

  public IWebDriver WebDriver { get; set; }
  protected Spinners Spinners { get; private set; }

  protected Toast Toast { get; private set; }
}
