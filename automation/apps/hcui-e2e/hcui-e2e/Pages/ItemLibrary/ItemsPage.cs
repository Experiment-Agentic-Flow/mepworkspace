using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.ItemLibrary
{
  public class ItemsPage : BasePageModel
  {

    public ItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byCatalogueNumber = By.Id("txtCatalogNumber");
    private By _byCreateItemButton = By.Id("createButton");
    private By _byCreateNewCustomItembutton = By.Id("btnCreateNewCustomItem");
    private By _byFolderNameDisplayed = By.CssSelector("[class=\"folder-text sort-order-1\"]");
    private By _byItemDescription = By.Id("txtItemDescription");
    private By _byItemListNameDisplayed = By.CssSelector("[class=\"list-text no-selection sort-order-1\"]");
    private By _byItemType = By.CssSelector("ng-select[id='txtItemType'] input[type='text']");
    private By _byLabor = By.Id("txtLabor");
    private By _byLaborUnit = By.Id("txtLaborQuantity");
    private By _byManufacturer = By.CssSelector("ng-select[id='txtManufacturer'] input[type='text']");
    private By _byMaterial = By.CssSelector("ng-select[id='txtMaterial'] input[type='text']");
    private By _byPrice = By.Id("txtPrice");
    private By _byPriceUnit = By.Id("txtPriceQuantity");
    private By _byQuantityIs = By.Id("quantity-is");
    private By _byLengthBased = By.Id("length-based");
    private By _bySizeOne = By.Id("txtSizeOne");
    private By _bySizeThree = By.Id("txtSizeThree");
    private By _bySizeTwo = By.Id("txtSizeTwo");

    #endregion

    #region Methods

    public void DoubleClickItemListDisplayed() => ActionsHelper.DoubleClick(_byItemListNameDisplayed);

    public void DoubleClickFolderDisplayed() => ActionsHelper.DoubleClick(_byFolderNameDisplayed);

    public void ClickCreateItemButton() => ActionsHelper.Click(_byCreateItemButton);

    public void ClickAddNewCustomItemButton() => ActionsHelper.Click(_byCreateNewCustomItembutton);

    public void EnterItemDescription(string itemDescription)
    {
      ActionsHelper.Clear(_byItemDescription);
      ActionsHelper.SendKeys(_byItemDescription, itemDescription);
    }

    public void EnterPrice(string Price)
    {
      ActionsHelper.Clear(_byPrice);
      ActionsHelper.SendKeys(_byPrice, Price);
    }

    public void EnterLabor(string Labor)
    {
      ActionsHelper.Clear(_byLabor);
      ActionsHelper.SendKeys(_byLabor, Labor);
    }

    public void EnterPriceUnit(string PriceUnit)
    {
      ActionsHelper.Clear(_byPriceUnit);
      ActionsHelper.SendKeys(_byPriceUnit, PriceUnit);
    }

    public void EnterLaborUnit(string LaborUnit)
    {
      ActionsHelper.Clear(_byLaborUnit);
      ActionsHelper.SendKeys(_byLaborUnit, LaborUnit);
    }

    public void EnterSizeOne(string Size)
    {
      ActionsHelper.Clear(_bySizeOne);
      ActionsHelper.SendKeys(_bySizeOne, Size);
    }

    public void EnterSizeTwo(string Size)
    {
      ActionsHelper.Clear(_bySizeTwo);
      ActionsHelper.SendKeys(_bySizeTwo, Size);
    }

    public void EnterSizeThree(string Size)
    {
      ActionsHelper.Clear(_bySizeThree);
      ActionsHelper.SendKeys(_bySizeThree, Size);

    }
    public void EnterMaterial(string Material)
    {
      ActionsHelper.Click(_byMaterial);
      ActionsHelper.SendKeys(_byMaterial, Material);
      ActionsHelper.HitTabKey(_byMaterial);
    }
    public void EnterItemType(string ItemType)
    {
      ActionsHelper.Click(_byItemType);
      ActionsHelper.SendKeys(_byItemType, ItemType);
      ActionsHelper.HitTabKey(_byItemType);
    }
    public void EnterManufacturer(string Manufacturer)
    {
      ActionsHelper.Click(_byManufacturer);
      ActionsHelper.SendKeys(_byManufacturer, Manufacturer);
      ActionsHelper.HitTabKey(_byManufacturer);
    }
    public void SelectCountQuantityIs(string CountBasedQuantityIs)
    {
      ActionsHelper.ClickOnEqualText(_byQuantityIs, CountBasedQuantityIs);
    }

    public void SelectLengthQuantityIs(string LengthBasedQuantityIs)
    {
      ActionsHelper.Click(_byQuantityIs);
      ActionsHelper.ClickOnEqualText(_byLengthBased, LengthBasedQuantityIs);
    }

    public void EnterCatalogueNumber(string catalogueNumber)
    {
      ActionsHelper.Clear(_byCatalogueNumber);
      ActionsHelper.SendKeys(_byCatalogueNumber, catalogueNumber);
    }

    #endregion

  }
}
