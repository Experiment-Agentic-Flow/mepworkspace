using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.project.Pages
  {
  public class CreateProjectPopUpPage : PageBase
    {
    private WebDriverContext _webDriverContext;
    public CreateProjectPopUpPage(WebDriverContext webDriverContext) : base(webDriverContext)
      {
      _webDriverContext = webDriverContext;
      }
    private IWebElement Name => WebDriver.FindElement(By.Id("projectName"));
    private IWebElement CreateButton => WebDriver.FindElement(By.Id("btnCreateProject"));
    private IWebElement CancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    private IWebElement CreateProjectPopUpTitle => WebDriver.FindElement(By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
    //Methods
    public bool IsCreateProjectPopUpDisplayed()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);

      actionsHelper.MoveToElement(CreateProjectPopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
      return CreateProjectPopUpTitle.Displayed;
      }
    public string GetCreateProjectPopUpTitle()
      {
      return CreateProjectPopUpTitle.Text;
      }
    public void EnterProjectName(string ProjectName)
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.SendKeys(Name, ProjectName);
      }
    public void ClickCreateButton()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.Click(CreateButton);
      }
    public void ClickCancelButton()
      {
      ActionsHelper actionsHelper = new ActionsHelper(_webDriverContext);
      actionsHelper.Click(CancelButton);
      }
    }
  }
