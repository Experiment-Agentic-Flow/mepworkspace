using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading;

namespace MEP.automation.project.Pages
{
  class EditProjectPopUpPage : BasePageModel
  {
    private IWebElement _name => WebDriver.FindElement(By.Id("projectName"));
    private IWebElement _saveButton => WebDriver.FindElement(By.Id("btnCreateProject"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    private IWebElement _editProjectPopUpTitle => WebDriver.FindElement(By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
    public EditProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    public void EnterProjectName(string ProjectName) => ActionsHelper.SendKeys(_name, ProjectName);
    public void EditProjectName(string ProjectName) => ActionsHelper.ClearAndSendKeys(_name, ProjectName);
    public void ClickSaveButton() => ActionsHelper.Click(_saveButton);
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);
  }
}
