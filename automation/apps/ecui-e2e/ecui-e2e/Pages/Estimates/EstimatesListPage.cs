using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Estimates
{
  public class EstimatesListPage : BasePageModel
  {
    public EstimatesListPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byCreateEstimateButton = By.Id("add-estimateButton");
    private By _byMoreDeleteEstimateButton = By.Id("bsdropdown-noroute-item-Delete");
    private By _byModalText = By.Id("name-text-bs-confirmn");
    private By _byModalDeleteButton = By.Id("name-text-bs-confirm");

    #endregion // By Locators

    #region // Methods

    public void ClickCreateEstimateButton() => ActionsHelper.Click(_byCreateEstimateButton);
    
    public void WaitUntilAddEstimateButtonIsVisible() => ActionsHelper.IsElementVisible(_byCreateEstimateButton, 3000);
    public void ClickDeleteEstimateButton(){
      ActionsHelper.Click(_byMoreDeleteEstimateButton);
      ActionsHelper.SendKeys(_byModalText, "delete");
      ActionsHelper.Click(_byModalDeleteButton);
    }
    #endregion // Methods
  }
}
