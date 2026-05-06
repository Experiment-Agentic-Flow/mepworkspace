using MEP.automation.core.Helpers;
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  [Binding]
  public class LeftHandNavigationPanelPage : BasePageModel
  {
    public LeftHandNavigationPanelPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byDocumentManagerLink = By.Id("menuDocumentManager");
    private By _byDrawingsLink = By.Id("menuDrawings");
    private By _byJobsLink = By.Id("menuJobs");
    private By _byModelsLink = By.Id("menuModels");
    private By _byQuantityTakeoffLink = By.Id("menuQuantityTakeoff");
    private By _bySettingsLink = By.Id("menuSettings");
    private By _byTakeoffLink = By.Id("menuGraphicalTakeoff");

    #endregion By Locators

    #region Methods

    public void ClickDocumentManagerLink() => ActionsHelper.Click(_byDocumentManagerLink);

    public void ClickDrawingsLink() => ActionsHelper.Click(_byDrawingsLink);

    public void ClickJobsLink() => ActionsHelper.Click(_byJobsLink);

    public void ClickModelsLink() => ActionsHelper.Click(_byModelsLink);

    public void ClickQuantityTakeoffLink() => ActionsHelper.Click(_byQuantityTakeoffLink);

    public void ClickSettingsLink() => ActionsHelper.Click(_bySettingsLink);

    public void ClickTakeoffLink() => ActionsHelper.Click(_byTakeoffLink);

    public void IsTakeoffLinkVisible() => ActionsHelper.IsElementVisible(_byTakeoffLink);

    public void IsClickableDocumentManagerLink() => WaitHelper.WaitUntilElementIsClickable(_byDocumentManagerLink);
    #endregion Methods
  }
}
