using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using System;

namespace liveCount_e2e.Pages
{
  [Binding]
  public class DeleteJobPopUpPage : BasePageModel
  {
    public DeleteJobPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    //Elements
    private IWebElement ConfirmJobDelete => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement CancelJobDelete => WebDriver.FindElement(By.Id("modalCancel"));

    //Methods
    public void ClickConfirmJobDelete() => ActionsHelper.Click(ConfirmJobDelete);
    public void ClickCancelJobDelete() => ActionsHelper.Click(CancelJobDelete);

  }
}

