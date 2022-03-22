using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading;

namespace MEP.automation.project.Pages
{
  class DeleteProjectPopUpPage : BasePageModel
  {
    public IWebElement YesDeleteButtonInModelDialog => WebDriver.FindElement(By.Id("modalSubmit"));
    public IWebElement CancelButtonInModelDialog => WebDriver.FindElement(By.Id("modalCancel"));
    public CreateProjectPopUpPage _createProjectPopUpPage;
    public WebDriverManager _webDriverManager;
    public DeleteProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }
    public void ClickYesDeleteButtonInPrompt()
    {
      _createProjectPopUpPage = new CreateProjectPopUpPage(_webDriverManager);
      WaitHelper.WaitUntilElementIsVisible(By.Id("modalSubmit"));
      ActionsHelper.Click(YesDeleteButtonInModelDialog);
      WaitHelper.WaitUntilElementToBeClickable(_createProjectPopUpPage._createButton);
    }
    public void ClickCancelButtonInPrompt()
    {
      WaitHelper.WaitUntilElementIsVisible(By.Id("modalCancel"));
      ActionsHelper.Click(CancelButtonInModelDialog);
    }
  }
}
