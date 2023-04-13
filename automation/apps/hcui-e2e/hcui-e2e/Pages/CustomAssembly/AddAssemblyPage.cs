using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.CustomAssembly
{
  public class AddAssemblyPage : BasePageModel
  {
    public AddAssemblyPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAddButton = By.Id("addButton");
    private By _byCustomItemLink = By.CssSelector(".aseembly-item-search-toolbar #estimateTakeoffCustomItem");
    private By _bySelectFirstRow = By.CssSelector("[data-test-field=\"itemType\"]");
    private By _byAddCustomItem = By.CssSelector(".custom-items-search-panel > div > button");
    private By _byClosePanel = By.CssSelector("mep-slider-panel[id='estimateTakeoffAssemblyItemSearch'] i[class='ticons ticons-content_close']");
    private By _byItemDescription = By.CssSelector("[data-test-field=\"itemDescription\"]");
    private By _byEstimateTakeoffSearch = By.Id("estimateTakeoffSearch");

    #endregion

    #region Methods

    public void WaitForCusomItemLinkToBeClickable() => WaitHelper.WaitUntilElementIsClickable(_byCustomItemLink);
    public void ClickCustomItemLink() => ActionsHelper.Click(_byCustomItemLink);

    public void ClickAddButton() => ActionsHelper.Click(_byAddButton);
     public void ClickFirstDataRow() => ActionsHelper.Click(_bySelectFirstRow);

    public void ClickAddCustomItem() => ActionsHelper.Click(_byAddCustomItem);

    public void ClickClosePanel() => ActionsHelper.Click(_byClosePanel);

    public void WaitforAssemblyDescriptionToBeVisible() => WaitHelper.WaitUntilAllElementsAreVisible(_byItemDescription);

    public void WaitforLibraryLinkToBeVisible() => WaitHelper.WaitUntilAllElementsAreVisible(_byEstimateTakeoffSearch);

    public void ClickCustomItem() => ActionsHelper.Click(_byEstimateTakeoffSearch);
    #endregion


  }

}
