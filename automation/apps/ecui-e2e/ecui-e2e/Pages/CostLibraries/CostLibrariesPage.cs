using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.CostLibraries
{
  public class CostLibrariesPage : BasePageModel
  {
    public CostLibrariesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators
    private By _byAddCostLibraryButton = By.Id("add-cost-libraryButton");
    private By _byCostLibraryMoreButton = By.Id("cost-library-more-menu");
    private By _byCostLibraryDeleteButton = By.Id("bsdropdown-noroute-item-Delete");
    private By _byDeleteConfirmationModal = By.Id("logic-costLibraryDeleteConfirmModal");
    private By _byModalDeleteButton = By.Id("ok-costLibraryDeleteConfirmModalButton");
    private By _byGreenToastMessage = By.Id("snakbar");
    #endregion // By Locators

    #region // Methods
    public void ClickAddCostLibraryButton() => ActionsHelper.Click(_byAddCostLibraryButton);
    public void ClickCostLibraryMoreButton() => ActionsHelper.Click(_byCostLibraryMoreButton);
    public void WaitUntilAddCostLibraryButtonIsVisible() => ActionsHelper.IsElementVisible(_byAddCostLibraryButton);
    public void ClickCostLibraryDeleteButton() => ActionsHelper.Click(_byCostLibraryDeleteButton);
    public bool IsGreenToastDisplayed() => ActionsHelper.IsElementDisplayed(_byGreenToastMessage, Times.THREE_SECONDS);
    public void ConfirmDeleteCostLibrary()
    {
      ActionsHelper.Click(_byDeleteConfirmationModal);
      ActionsHelper.SendKeys(_byDeleteConfirmationModal, "Delete");
      ActionsHelper.Click(_byModalDeleteButton);
    }
  }
}
#endregion // Methods
