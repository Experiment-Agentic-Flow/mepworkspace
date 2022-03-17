using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Estimates
{
  class EditEstimatePopUpPage : BasePageModel
  {
    public EditEstimatePopUpPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    //Elements
    private IWebElement _saveButton => WebDriver.FindElement(By.Id("btnCreateNewEstimate"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelNewEstimate"));

    //Methods
    public void ClickSaveButton()
    {
      ActionsHelper.Click(_saveButton);
    }
    public void ClickCancelButton()
    {
      ActionsHelper.Click(_cancelButton);
    }
  }
}
