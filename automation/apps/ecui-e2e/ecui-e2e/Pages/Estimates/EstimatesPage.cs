using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Estimates
{
  public class EstimatesPage : BasePageModel
  {
    public EstimatesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byCreateEstimateButton = By.Id("add-estimateButton");
    private By _byModalMoreButton = By.Id("Button");
    private By _byMoreDeleteButton = By.Id("bsdropdown-noroute-item-Delete");
    private By _byDeleteButton = By.Id("ok-bs-confirmButton");
    private By _byDeleteConfirmButton = By.Id("logic-bs-confirm");

    #endregion // By Locators

    #region // Methods

    public void ClickCreateEstimateButton() => ActionsHelper.Click(_byCreateEstimateButton);
    
    public void WaitUntilAddEstimateButtonIsVisible() => ActionsHelper.IsElementVisible(_byCreateEstimateButton);
    public void ClickDeleteEstimateButton()
    {
      ActionsHelper.Click(_byModalMoreButton);
      Thread.Sleep(3000);
      ActionsHelper.Click(_byMoreDeleteButton);
      ActionsHelper.SendKeys(_byDeleteConfirmButton, "Delete");
      ActionsHelper.Click(_byDeleteButton);
    }
    #endregion // Methods
  }
}
