using MEP.automation.core;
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
    private By _byCostLibraryName = By.Id("cost-library-card-default-image");
    private By _byDeleteConfirmationModal = By.Id("logic-costLibraryDeleteConfirmModal");
    private By _byModalDeleteButton = By.Id("ok-costLibraryDeleteConfirmModalButton");
   
    #endregion // By Locators

    #region // Methods
    public void ClickAddCostLibraryButton() => ActionsHelper.Click(_byAddCostLibraryButton);
    public void ClickCostLibraryMoreButton() => ActionsHelper.Click(_byCostLibraryMoreButton);
    public void ClickOnConfirmationModal() => ActionsHelper.Click(_byDeleteConfirmationModal);
    public void EnterDeleteConfirmationText(string text) => ActionsHelper.SendKeys(_byDeleteConfirmationModal, text);
    public void ClickModalDeleteButton() => ActionsHelper.Click(_byModalDeleteButton);
    public void ClickCostLibraryDeleteButton() => ActionsHelper.Click(_byCostLibraryDeleteButton);
    public int RetunCountOfCostLibraries() => ActionsHelper.ReturnCount(_byCostLibraryName);

    public void ClickCostLibraryCardByIndex(int index) => ActionsHelper.Click(_byCostLibraryCards, index);

    #endregion // Methods
  }
}

