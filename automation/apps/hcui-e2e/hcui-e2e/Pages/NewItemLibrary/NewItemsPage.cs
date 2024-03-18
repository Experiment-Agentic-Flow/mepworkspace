using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.NewItemLibrary
{
  public class NewItemsPage : BasePageModel
  {
    public NewItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

 
    private By _byItem = By.CssSelector("[data-test-isseeded='false']");
    private By _byCreateItemButton = By.Id("createContentListItem");

    #endregion By locators

    #region Methods

    public void ClickItemDisplayed(int i)
    {
      try
      {
        ActionsHelper.Click(_byItem, index: i);
        ActionsHelper.PressDownArrowKey();
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byItem, index: i);
        ActionsHelper.PressDownArrowKey();
      }
    }
    

    public void ClickCreateItemButton()
    {
      try
      {
        // click the button
        ActionsHelper.Click(_byCreateItemButton);
      }
      catch (StaleElementReferenceException)
      {
        // Retry clicking
        ActionsHelper.Click(_byCreateItemButton);
      }
    }

   public void IsCreateItemButtonVisible() => ActionsHelper.IsElementDisplayed(_byCreateItemButton);


    #endregion Methods
  }
}
