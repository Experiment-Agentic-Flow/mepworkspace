using MEP.automation.core;
using OpenQA.Selenium;

namespace vnui_e2e.Pages.TakeoffManager
{
  public class TakeoffManagerTablePage : BasePageModel
  {
    public TakeoffManagerTablePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Elements

    private By _byAddTakeoffButton = By.Id("createButton");
    private By _byItemDescription = By.CssSelector("table[style='table-layout: fixed;'] tbody tr td div[data-test-field='itemDescription']");
    private By _byItemTypeSelected = By.CssSelector("table[style=\"table-layout: fixed;\"] tbody tr td div dx-select-box div input[type='hidden']");

    #endregion By Elements

    #region Methods

    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoffButton);

    public string ReturnItemTypeSelectedByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemTypeSelected, "value", index);

    public List<string> ReturnListOfTakeoffItemDescription() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byItemDescription, "title");

    public string ReturnTakeoffItemDescriptionByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemDescription, "title", index);

    #endregion Methods
  }
}
