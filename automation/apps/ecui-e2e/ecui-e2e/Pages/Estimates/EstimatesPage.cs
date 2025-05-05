using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Estimates
{
  public class EstimatesPage : BasePageModel
  {
    public EstimatesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region
    private By _byCreateEstimateButton = By.Id("add-estimateButton");
    private By _byDeleteButton = By.Id("ok-bs-confirmButton");
    private By _byDeleteConfirmButton = By.Id("logic-bs-confirm");
    private By _byEstimateRow = By.Id("estimate-row");
    private By _byModalMoreButton = By.Id("Button");
    private By _byMoreDeleteButton = By.Id("bsdropdown-noroute-item-Delete");

    #endregion // By Locators

    #region // Methods
    public void ClickCreateEstimateButton() => ActionsHelper.Click(_byCreateEstimateButton);
    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);
    public void ClickModalMoreButton() => ActionsHelper.Click(_byModalMoreButton);
    public void ClickMoreDeleteButton() => ActionsHelper.Click(_byMoreDeleteButton);
    public void InputDeleteConfirmButton(string confirmText) => ActionsHelper.SendKeys(_byDeleteConfirmButton, confirmText);
    public int ReturnNumberOfEstimates() => ActionsHelper.ReturnCount(_byEstimateRow, Times.FIVE_SECONDS);
    public void WaitUntilAddEstimateButtonIsVisible() => ActionsHelper.IsElementVisible(_byCreateEstimateButton);
    #endregion // Methods
  }
}
