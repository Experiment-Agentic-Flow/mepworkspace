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
    
    private By _byBOMCard = By.Id("bomCard");
    private By _byBOMTotal = By.Id("bomTotal");
    private By _byEditIcon = By.Id("editProjectDetailsButton");
    private By _byFeatureCards = By.Id("featureCards");

    #endregion

    #region Methods
   
    public void ClickBOMCard() => ActionsHelper.Click(_byBOMCard);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public void WaitUntilBOMCountIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byBOMTotal);

    public void WaitUntilFeatureCardsIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byFeatureCards);

    #endregion

  }
}

