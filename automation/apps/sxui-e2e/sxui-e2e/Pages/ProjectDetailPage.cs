using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class ProjectDetailPage : BasePageModel
  {
    public ProjectDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byBOMTotal = By.Id("bomTotal");
    private By _byButtonCreateNewBOM = By.Id("createNewBom");
    private By _byEditIcon = By.Id("editProjectDetailsButton");

    #endregion By Locators

    #region Methods

    public void ClickCreateNewBOMButton() => ActionsHelper.Click(_byButtonCreateNewBOM);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public void WaitUntilBOMCountIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byBOMTotal);

    #endregion Methods
  }
}
