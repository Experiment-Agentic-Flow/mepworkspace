using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class DeleteConfirmationModalPage : BasePageModel
  {
    public DeleteConfirmationModalPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byDeleteConfirmModal = By.CssSelector("div[id*='DeleteConfirmModal' i][class='modal-content flex-column']");

    #endregion // By Locators

    #region // Methods

    public bool IsDeleteConfirmModalDisplayed() => ActionsHelper.IsElementDisplayed(_byDeleteConfirmModal);

    #endregion // Methods
  }
}
