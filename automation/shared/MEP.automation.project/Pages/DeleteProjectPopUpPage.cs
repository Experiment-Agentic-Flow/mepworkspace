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
    public DeleteProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    public void ClickYesDeleteButtonInPrompt()
    {
      WaitHelper.WaitUntilElementIsVisible(By.Id("modalSubmit"));
      ActionsHelper.Click(YesDeleteButtonInModelDialog);
      Thread.Sleep(12000);
    }
    public void ClickCancelButtonInPrompt()
    {
      WaitHelper.WaitUntilElementIsVisible(By.Id("modalCancel"));
      ActionsHelper.Click(CancelButtonInModelDialog);
    }
  }
}
