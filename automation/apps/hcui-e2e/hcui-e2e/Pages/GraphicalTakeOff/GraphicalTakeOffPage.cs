using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.GraphicalTakeOff
{
  public class GraphicalTakeOffPage : BasePageModel
  {
    public GraphicalTakeOffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byCommitContextMenu = By.Id("commitRunMenuItem");
    private By _byCombineWindowsButton = By.Id("btnCombinePrimaryDwg");
    private By _byDeleteAnnotation = By.Id("buttonDeleteAnnotations");
    private By _bySeparateWindowsButton = By.Id("btnSplitPrimaryDwg");
    

    #endregion By locators

    #region methods

    public void ClickCommitContextMenu() => ActionsHelper.Click(_byCommitContextMenu);

    public void ClickCombineWindowsButton() => ActionsHelper.Click(_byCombineWindowsButton);
    public void ClickDeleteAnnotation() => ActionsHelper.Click(_byDeleteAnnotation);

    public void ClickSeparateWindowsButton() => ActionsHelper.Click(_bySeparateWindowsButton);


    #endregion methods
  }
}
