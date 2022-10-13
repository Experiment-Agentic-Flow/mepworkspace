using MEP.automation.core;
using OpenQA.Selenium;


namespace sxui_e2e.Pages
{
  public class ProjectDetailPage : BasePageModel
  {
    public ProjectDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {

    }

    // *********************************                   By Elements                   *****************************************************   
    private By _byEditIcon = By.Id("editProjectDetailsButton");    
    private By _byFeatureCards = By.Id("featureCards");       


    // *********************************                   IWebElements                  *****************************************************    
    public IWebElement FeatureCards => WebDriver.FindElement(_byFeatureCards);    
   

    // *********************************                   Methods                       *****************************************************
    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);
   
    public void WaitUntilFeatureCardsIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byFeatureCards);
    
  }
}
