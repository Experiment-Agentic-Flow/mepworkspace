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

    private By _byCancelButton = By.Id("cancelButton");
    private By _byCatalogueNumberTxtBox = By.Id("itemCatalogNumberInput");
    private By _byCreateAndCommitButton = By.Id("submitButton");
    private By _byDetailsDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byDeleteButton = By.Id("deleteButton");
    private By _byItemDescriptionTxtBox = By.Id("itemDescriptionTextArea");
    private By _byItemIsComboBox = By.CssSelector("div[class^='ng-option']");
    private By _byItemIsDropdown = By.Id("measureType");
    private By _byItemTypeTxtBox = By.Id("itemTypeInput");
    private By _byLabor = By.CssSelector("#takeoffLaborGrid div[data-test-field=\"labor\"]");
    private By _byLaborInputBox = By.Id("tbTakeoffLabor");
    private By _byManufacturerTxtBox = By.Id("itemManufacturerInput");
    private By _byPrice = By.CssSelector("div[data-test-field=\"price\"]");
    private By _byPriceInputBox = By.Id("tbTakeoffPrice");
    private By _byQuantityTxtBox = By.CssSelector("[data-test-field=\"quantity\"] > div > div.dx-texteditor-input-container > input");
    private By _bySizeOneTxtBox = By.Id("txtSizeOne");
    private By _bySizeThreeTxtBox = By.Id("txtSizeThree");
    private By _bySizeTwoTxtBox = By.Id("txtSizeTwo");
    private By _byYesDeleteButton = By.Id("modalSubmit");

    #endregion By Locators

    #region methods

    public void ClearItemDescription() => ActionsHelper.Clear(_byItemDescriptionTxtBox);

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCreateAndCommitButton() => ActionsHelper.Click(_byCreateAndCommitButton);

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickDetailsDescription(int index) => ActionsHelper.Click(_byDetailsDescription, index);

    public void ClickItemIsDropdown() => ActionsHelper.Click(_byItemIsDropdown);

    public void ClickYesDeleteButton() => ActionsHelper.Click(_byYesDeleteButton);

    public bool IsCancelButtonEnabled() => ActionsHelper.IsElementEnabled(_byCancelButton);

    public bool IsCommitButtonEnabled() => ActionsHelper.IsElementEnabled(_byCreateAndCommitButton);

    public void EnterCatalogueNumber(string catalogueNumber) => ActionsHelper.SendKeys(_byCatalogueNumberTxtBox, catalogueNumber + Keys.Tab);

    public void EnterItemDescription(string itemDescription) => ActionsHelper.SendKeys(_byItemDescriptionTxtBox, itemDescription + Keys.Tab);
    
    public void EnterItemType(string itemType) => ActionsHelper.SendKeys(_byItemTypeTxtBox, itemType + Keys.Tab);

    public void EnterLabor(string labor)
    {
      ActionsHelper.Click(_byLabor);
      ActionsHelper.SendKeys(_byLaborInputBox, labor);
    }

    public void EnterManufacturer(string manufacturer) => ActionsHelper.SendKeys(_byManufacturerTxtBox, manufacturer + Keys.Tab);

    public void EnterPrice(string price)
    {
      ActionsHelper.Click(_byPrice);
      ActionsHelper.SendKeys(_byPriceInputBox, price);
    }

    public void EnterQuantity(string quantity) => ActionsHelper.SendKeys(_byQuantityTxtBox, quantity + Keys.Tab);

    public void EnterSizeOne(string sizeOne) => ActionsHelper.SendKeys(_bySizeOneTxtBox, sizeOne + Keys.Tab);

    public void EnterSizeThree(string sizeThree) => ActionsHelper.SendKeys(_bySizeThreeTxtBox, sizeThree + Keys.Tab);

    public void EnterSizeTwo(string sizeTwo) => ActionsHelper.SendKeys(_bySizeTwoTxtBox, sizeTwo + Keys.Tab);

    public void IsQuantityTextBoxEnabled() => ActionsHelper.IsElementEnabled(_byQuantityTxtBox, Times.THREE_SECONDS);

    public void SelectItemIs(string itemIs)
    {
      ClickItemIsDropdown();
      ActionsHelper.ClickOnEqualText(_byItemIsComboBox, itemIs);
    }

    public void WaitForCancelButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCancelButton);

    public void WaitForCommitButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateAndCommitButton);

    public void WaitForItemDescriptionToBeVisible(string itemDescription) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[title='" + itemDescription + "']"));

    #endregion methods
  }
}
