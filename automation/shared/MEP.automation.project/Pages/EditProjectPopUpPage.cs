using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class EditProjectPopUpPage : BasePageModel
  {

    public EditProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    // *********************************                   By Elements                   *****************************************************
    private By _byPagePopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _bySaveButton = By.Id("btnCreateProject");


    // *********************************                   IWebElements                  *****************************************************
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    private IWebElement _name => WebDriver.FindElement(By.Id("projectName"));
    private IWebElement _saveButton => WebDriver.FindElement(_bySaveButton);
    

    // *********************************                   Methods                       *****************************************************
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);

    public void ClickSaveButton() => ActionsHelper.Click(_saveButton);
    
    public void EnterProjectName(string ProjectName) => ActionsHelper.ClearAndSendKeys(_name, ProjectName);
   
    public void WaitUntilPopUpInvisible() => ActionsHelper.IsElementInvisible(_byPagePopUp);

    public void WaitUntilSaveButtonVisible() => ActionsHelper.IsElementVisible(_bySaveButton);
  }
}
