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

    // *********************************                   By Locators                   *****************************************************  
    private By _byBigBlueSpinner = By.ClassName("mep-spinner");
    private By _byBOMCard = By.ClassName("card");
    private By _byEditIcon = By.Id("editProjectDetailsButton");
    private By _byFeatureCards = By.Id("featureCards");
    private By _byProjectName = By.ClassName("title");

    #endregion

    #region Methods

    // *********************************                   Methods                       *****************************************************
    public void ClickBOMCard() => ActionsHelper.Click(_byBOMCard);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);

    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);

    public void WaitUntilFeatureCardsIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byFeatureCards);

    #endregion

  }
}

