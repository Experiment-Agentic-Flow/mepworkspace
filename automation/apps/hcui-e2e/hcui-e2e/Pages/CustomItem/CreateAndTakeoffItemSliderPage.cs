using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.CustomItem
{
  public class CreateAndTakeoffItemSliderPage : BasePageModel
  {
    public CreateAndTakeoffItemSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators
    private By _byItemDescriptionTxtBox = By.Id("txtItemDescription");
    private By _byCatalogueNumberTxtBox = By.Id("txtCatalogNumber");
    private By _byItemIsDropdown = By.Id("measureTypeSelect");
    private By _byItemIsComboBox = By.CssSelector("div[class^='ng-option']");
    private By _byQuantityTxtBox = By.CssSelector("#quantityInput > div > div.dx-texteditor-input-container > input");
    private By _bySizeOneTxtBox = By.Id("txtSizeOne");
    private By _bySizeTwoTxtBox = By.Id("txtSizeTwo");
    private By _bySizeThreeTxtBox = By.Id("txtSizeThree");
    private By _byItemTypeTxtBox = By.Id("itemTypeInput");
    private By _byManufacturerTxtBox = By.Id("manufacturerInput");
    private By _byPrice = By.CssSelector("div[data-test-field='price']");
    private By _byPriceInputBox = By.CssSelector("#tbPrice > div > div.dx-texteditor-input-container > input");
    private By _byLabor = By.CssSelector("#takeoffLaborGrid div[data-test-field=\"labor\"]");
    private By _byLaborInputBox = By.CssSelector("#tbLabor > div > div.dx-texteditor-input-container > input");
    private By _byCreateAndCommitButton = By.Id("submitButton");
    private By _byCancelButton = By.Id("cancelButton");
    #endregion

    #region methods
    public void EnterItemDescription(string itemDescription) => ActionsHelper.SendKeys(_byItemDescriptionTxtBox, itemDescription);
    public void EnterCatalogueNumber(string catalogueNumber) => ActionsHelper.SendKeys(_byCatalogueNumberTxtBox, catalogueNumber);
    public void ClickItemIsDropdown() => ActionsHelper.Click(_byItemIsDropdown);
    public void SelectItemIs(string itemIs)
    {
      ClickItemIsDropdown();
      ActionsHelper.ClickOnEqualText(_byItemIsComboBox, itemIs);
    }
    public void EnterQuantity(string quantity) => ActionsHelper.SendKeys(_byQuantityTxtBox, quantity);
    public void EnterSizeOne(string sizeOne) => ActionsHelper.SendKeys(_bySizeOneTxtBox, sizeOne);
    public void EnterSizeTwo(string sizeTwo) => ActionsHelper.SendKeys(_bySizeTwoTxtBox, sizeTwo);
    public void EnterSizeThree(string sizeThree) => ActionsHelper.SendKeys(_bySizeThreeTxtBox, sizeThree);
    public void EnterItemType(string itemType) => ActionsHelper.SendKeys(_byItemTypeTxtBox, itemType);
    public void EnterManufacturer(string manufacturer) => ActionsHelper.SendKeys(_byManufacturerTxtBox, manufacturer);
    public void EnterPrice(string price)
    {
      ActionsHelper.Click(_byPrice);
      ActionsHelper.SendKeys(_byPriceInputBox, price);
    }
    public void EnterLabor(string labor)
    {
      ActionsHelper.Click(_byLabor);
      ActionsHelper.SendKeys(_byLaborInputBox, labor);
    }
    public void ClickCreateAndCommitButton() => ActionsHelper.Click(_byCreateAndCommitButton);
    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);
    public void WaitForItemDescriptionToBeVisible(string itemDescription) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("div[title='" + itemDescription + "']"), Times.THIRTY_SECONDS);
    #endregion
  }
}
