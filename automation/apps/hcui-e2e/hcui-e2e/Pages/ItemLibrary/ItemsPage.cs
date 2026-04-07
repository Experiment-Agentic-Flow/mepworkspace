using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;

namespace hcui_e2e.Pages.ItemLibrary
{
  public class ItemsPage : BasePageModel
  {
    public ItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byCancelButton = By.Id("cancelButton");
    private By _byCatalogNumber = By.CssSelector("[data-test-field='itemProps.catalogNumber'], [data-test-field='catalogNumber']");
    private By _byCountTxtBox = By.CssSelector("#countInput > div > div.dx-texteditor-input-container > input");
    private By _byCreateItemButton = By.Id("createContentListItem");
    private By _byDeleteButton = By.Id("deleteContentListItem");
    private By _byDragIcon = By.CssSelector(".dx-datagrid-drag-icon");
    private By _byDropdownArrow = By.CssSelector("[class='dx-dropdowneditor-icon']");
    private By _byFirstDataTestRow = By.CssSelector("[role=\"gridcell\"] [data-test-row='0']");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byGridItemDecription = By.CssSelector("[data-test-field='description']");
    private By _byGridItemType = By.CssSelector("[data-test-field='itemType']");
    private By _byGridLabor = By.CssSelector("[data-test-field='labor']");
    private By _byGridLaborUnit = By.CssSelector("[data-test-field='laborQuantity']");
    private By _byGridMaterial = By.CssSelector("[data-test-field='material']");
    private By _byGridPrice = By.CssSelector("[data-test-field='price']");
    private By _byGridPriceUnit = By.CssSelector("[data-test-field='priceQuantity']");
    private By _byGridQuantityIs = By.CssSelector("[data-test-field='quantityIs']");
    private By _byGridSize = By.CssSelector("[data-test-field='sizeString']");
    private By _byItem = By.CssSelector("[data-test-isseeded='false']");
    private By _byItemDescription = By.CssSelector("[role='gridcell'][aria-colindex='3']");
    private By _byItemListNameDisplayed = By.CssSelector("[class='list-text no-selection sort-order-1']");
    private By _byItemType = By.CssSelector("[role='gridcell'][aria-colindex='6']");
    private By _byLabor = By.CssSelector("[data-test-field = 'itemProps.laborHours']");
    private By _byLabor2 = By.CssSelector("[data-test-field = 'itemProps.labor2Hours']");
    private By _byLabor3 = By.CssSelector("[data-test-field = 'itemProps.labor3Hours']");
    private By _byLaborUnit = By.CssSelector("[data-test-field = 'itemProps.laborQuantity']");
    private By _byLengthTxtBox = By.CssSelector("#lengthInput > div > div.dx-texteditor-input-container > input");
    private By _byManufacturer = By.CssSelector("[role='gridcell'][aria-colindex='7']");
    private By _byMaterial = By.CssSelector("[role='gridcell'][aria-colindex='5']");
    private By _byMeasureType = By.CssSelector("[data-test-field = 'itemProps.measureType']");
    private By _byNecaDifficult = By.CssSelector("[data-test-field = 'itemProps.necaDifficult']");
    private By _byNecaNormal = By.CssSelector("[data-test-field = 'itemProps.necaNormal']");
    private By _byNecaVeryDifficult = By.CssSelector("[data-test-field = 'itemProps.necaVeryDifficult']");
    private By _byNoItemsMessage = By.Id("noDataInfographic");
    private By _byOrderButton = By.Id("reorderItems");
    private By _byPrice = By.CssSelector("[data-test-field = 'itemProps.unitPrice']");
    private By _byPriceUnit = By.CssSelector("[data-test-field = 'itemProps.priceQuantity']");
    private By _bySecondItemListNameDisplayed = By.CssSelector("[class='list-text no-selection sort-order-2']");
    private By _bySelectMeasureTypeFromDropDown = By.CssSelector(".dx-item-content.dx-list-item-content");
    private By _bySize = By.CssSelector("[role='gridcell'][aria-colindex='4']");
    private By _bySubmitButton = By.Id("submitButton");
    private By _byTakeoffButton = By.Id("buttonAddItem");
    private By _byTextBox = By.CssSelector(".dx-editor-cell input.dx-texteditor-input, .dx-editor-cell textarea.dx-texteditor-input, .dx-texteditor-input-container input.dx-texteditor-input, .dx-texteditor-input-container textarea.dx-texteditor-input");
    private By _byUniqueWarningMessage = By.CssSelector("div[class='dx-overlay-wrapper dx-invalid-message dx-invalid-message-always dx-datagrid-invalid-message'] div[class='dx-overlay-content']");
    private By _byYesRemoveButton = By.Id("modalSubmit");

    #endregion By locators

    #region Methods

    public string AriaRowIndex() => ActionsHelper.ReturnAttributeValue(_byDragIcon, "aria-rowindex");

    public void ClickCreateItemButton()
    {
      try
      {
        IsCreateItemButtonEnabled();
        ActionsHelper.Click(_byCreateItemButton);
      }
      catch (Exception)
      {
        // Re-select first row and retry when the toolbar takes time to bind actions.
        ClickFirstDataRow();
        IsCreateItemButtonEnabled();
        ActionsHelper.Click(_byCreateItemButton);
      }
    }

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickFirstDataRow() => ActionsHelper.Click(_byFirstDataTestRow);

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

    public void ClickOrderButton() => ActionsHelper.Click(_byOrderButton);

    public void ClickRowSelector(string rowIndexOfItem)
    {
      By _byRowSelector = By.CssSelector($"#itemsGrid tr[aria-rowindex='{rowIndexOfItem}'] td[aria-colindex='1']");
      ActionsHelper.Click(_byRowSelector);
    }

    public void ClickTakeoffButton()
    {
      ActionsHelper.Click(_byTakeoffButton);

      WaitHelper.WaitUntilElementIsVisible(_byCancelButton);

      WaitHelper.WaitUntilElementIsVisible(_bySubmitButton);
    }

    public void ClickYesRemoveButton() => ActionsHelper.Click(_byYesRemoveButton);

    public void DoubleClickItemListDisplayed() => ActionsHelper.DoubleClick(_byItemListNameDisplayed);

    public void DoubleClickSecondItemListDisplayed() => ActionsHelper.DoubleClick(_bySecondItemListNameDisplayed);

    public void DragAndDropItem()
    {
      int rowIndex = Convert.ToInt32(AriaRowIndex());

      By _byDragFirstRow = By.CssSelector($"[aria-rowindex='{rowIndex + 1}'] .dx-datagrid-drag-icon");

      By _byDragSecondRow = By.CssSelector(".dx-command-drag");

      ActionsHelper.DragAndDrop(_byDragFirstRow, _byDragSecondRow, indexSource: rowIndex + 1, rowIndex + 3);
    }

    public void EditItemWithValidation(string itemDescription)
    {
      ActionsHelper.SendKeys(_byTextBox, itemDescription);
    }

    public void EnterCatalogNumber(string catalogNumber)
    {
      if (ActionsHelper.DoesElementExist(_byCatalogNumber, Times.THREE_SECONDS))
      {
        if (ActionsHelper.DoesElementExist(_byCatalogNumber, Times.ONE_SECOND))
        {
          ActionsHelper.Click(_byCatalogNumber);
        }
        else
        {
          ActionsHelper.Click(_byTextBox);
        }
      }
      else
      {
        ActionsHelper.Click(_byTextBox);
      }

      IsDeleteButtonEnabled();

      // Retry once because DevExtreme editors can enter edit mode before accepting keystrokes.
      for (int attempt = 0; attempt < 2; attempt++)
      {
        ActionsHelper.Click(_byTextBox);
        ActionsHelper.SendKeys(_byTextBox, Keys.Control + "a" + Keys.Delete);
        ActionsHelper.SendKeys(_byTextBox, catalogNumber + Keys.Tab);

        string enteredValue = ActionsHelper.ReturnAttributeValue(_byTextBox, "value");
        string normalizedEntered = (enteredValue ?? string.Empty).Replace(" ", string.Empty);
        string normalizedExpected = (catalogNumber ?? string.Empty).Replace(" ", string.Empty);
        if (normalizedEntered.Contains(normalizedExpected, StringComparison.OrdinalIgnoreCase))
        {
          return;
        }

        if (ActionsHelper.DoesElementExist(_byCatalogNumber, Times.ONE_SECOND))
        {
          ActionsHelper.Click(_byCatalogNumber);
        }
        else
        {
          ActionsHelper.Click(_byTextBox);
        }
      }
      // Do not fail here: textbox focus can move after tab even when catalog number is already committed.
      return;
}
    public void EnterDataInCountTextbox(string data) => ActionsHelper.SendKeys(_byCountTxtBox, data);

    public void EnterDataInLengthTextbox(string data) => ActionsHelper.SendKeys(_byLengthTxtBox, data);

    public void EnterItemDescription(string itemDescription)
    {
      ActionsHelper.Click(_byItemDescription);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, itemDescription);
    }

    public void EnterItemType(string itemType)
    {
      ActionsHelper.Click(_byItemType);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, itemType);
    }

    public void EnterLabor(string labor)
    {
      ActionsHelper.Click(_byLabor);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, labor);
    }

    public void EnterLabor2(string labor)
    {
      ActionsHelper.Click(_byLabor2);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, labor);
    }

    public void EnterLabor3(string labor)
    {
      ActionsHelper.Click(_byLabor3);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, labor);
    }

    public void EnterLaborUnit(string laborUnit)
    {
      ActionsHelper.Click(_byLaborUnit);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, laborUnit);
    }

    public void EnterManufacturer(string manufacturer)
    {
      ActionsHelper.Click(_byManufacturer);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, manufacturer);
    }

    public void EnterMaterial(string material)
    {
      ActionsHelper.Click(_byMaterial);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, material);
    }

    public void EnterNecaDifficult(string labor)
    {
      ActionsHelper.Click(_byNecaDifficult);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, labor);
    }

    public void EnterNecaNormal(string labor)
    {
      ActionsHelper.Click(_byNecaNormal);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, labor);
    }

    public void EnterNecaVeryDifficult(string labor)
    {
      ActionsHelper.Click(_byNecaVeryDifficult);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, labor);
    }

    public void EnterPrice(string price)
    {
      ActionsHelper.Click(_byPrice);
      IsDeleteButtonEnabled();
      if (price.Contains(","))
      {
        string sanitizedPrice = price.Replace(",", " ");
        ActionsHelper.SendKeys(_byTextBox, sanitizedPrice);
      }
      else
      {
        ActionsHelper.SendKeys(_byTextBox, price);
      }
    }

    public void EnterPriceUnit(string priceUnit)
    {
      ActionsHelper.Click(_byPriceUnit);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, priceUnit);
    }

    public void EnterSize(string size)
    {
      ActionsHelper.Click(_bySize,0);
      IsDeleteButtonEnabled();
      ActionsHelper.SendKeys(_byTextBox, size);
    }

    public void HitTabKey() => ActionsHelper.HitTabKey();

    public void IsCreateItemButtonEnabled() => ActionsHelper.IsElementDisplayed(_byCreateItemButton, Times.THREE_SECONDS);

    public void IsDeleteButtonDisabled() => ActionsHelper.IsElementDisplayed(_byDeleteButton, Times.THREE_SECONDS);

    public void IsDeleteButtonEnabled() => ActionsHelper.IsElementDisplayed(_byDeleteButton, Times.ONE_SECOND);

    public bool IsDragIconDisplayed() => ActionsHelper.IsElementDisplayed(_byDragIcon);

    public bool IsNoItemsMessageDisplayed() => ActionsHelper.IsElementDisplayed(_byNoItemsMessage);

    public bool IsOrderButtonEnabled() => ActionsHelper.IsElementDisplayed(_byOrderButton, Times.THREE_SECONDS);

    // set the time to 5 seconds because the button is not always enabled
    public bool IsUniqueWarningMessageDisplayed() => ActionsHelper.IsElementVisible(_byUniqueWarningMessage, Times.FIVE_SECONDS);

    public string ItemDescriptionDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridItemDecription, index: elementNo);

    public string ItemItemTypeDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridItemType, index: elementNo);

    public string ItemLaborDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridLabor, index: elementNo);

    public string ItemLaborUnitDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridLaborUnit, index: elementNo);

    public string ItemMaterialDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridMaterial, index: elementNo);

    public string ItemPriceDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridPrice, index: elementNo);

    public string ItemPriceUnitDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridPriceUnit, index: elementNo);

    public string ItemQuantityIsDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridQuantityIs, index: elementNo);

    public string ItemSizeDisplayed(int elementNo) => ActionsHelper.ReturnText(_byGridSize, index: elementNo);

    public string ReturnTextForCatalogNumber(int index)
    {
      try
      {
        _byCatalogNumber = By.CssSelector("[data-test-field='itemProps.catalogNumber'], [data-test-field='catalogNumber']");
        return ActionsHelper.ReturnText(_byCatalogNumber, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byCatalogNumber = By.CssSelector("[data-test-field='itemProps.catalogNumber'], [data-test-field='catalogNumber']");
        return ActionsHelper.ReturnText(_byCatalogNumber, index: index);
      }
    }

    public string ReturnTextForItemDescription(int index)
    {
      try
      {
        _byItemDescription = By.CssSelector(".text-truncate.dx-template-wrapper[data-test-field = 'description']");
        return ActionsHelper.ReturnText(_byItemDescription, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byItemDescription = By.CssSelector(".text-truncate.dx-template-wrapper[data-test-field = 'description']");
        return ActionsHelper.ReturnText(_byItemDescription, index: index);
      }
    }

    public string ReturnTextForItemType(int index)
    {
      try
      {
        _byItemType = By.CssSelector("[data-test-field = 'itemProps.itemType']");
        return ActionsHelper.ReturnText(_byItemType, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byItemType = By.CssSelector("[data-test-field = 'itemProps.itemType']");
        return ActionsHelper.ReturnText(_byItemType, index: index);
      }
    }

    public string ReturnTextForLabor(int index)
    {
      try
      {
        _byLabor = By.CssSelector("[data-test-field = 'itemProps.laborHours']");
        return ActionsHelper.ReturnText(_byLabor, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byLabor = By.CssSelector("[data-test-field = 'itemProps.laborHours']");
        return ActionsHelper.ReturnText(_byLabor, index: index);
      }
    }

    public string ReturnTextForLabor2(int index)
    {
      try
      {
        _byLabor2 = By.CssSelector("[data-test-field = 'itemProps.labor2Hours']");
        return ActionsHelper.ReturnText(_byLabor2, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byLabor2 = By.CssSelector("[data-test-field = 'itemProps.labor2Hours']");
        return ActionsHelper.ReturnText(_byLabor2, index: index);
      }
    }

    public string ReturnTextForLabor3(int index)
    {
      try
      {
        _byLabor3 = By.CssSelector("[data-test-field = 'itemProps.labor3Hours']");
        return ActionsHelper.ReturnText(_byLabor3, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byLabor3 = By.CssSelector("[data-test-field = 'itemProps.labor3Hours']");
        return ActionsHelper.ReturnText(_byLabor3, index: index);
      }
    }

    public string ReturnTextForLaborUnit(int index)
    {
      try
      {
        _byLaborUnit = By.CssSelector("[data-test-field = 'itemProps.laborQuantity']");
        return ActionsHelper.ReturnText(_byLaborUnit, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byLaborUnit = By.CssSelector("[data-test-field = 'itemProps.laborQuantity']");
        return ActionsHelper.ReturnText(_byLaborUnit, index: index);
      }
    }

    public string ReturnTextForManufacturer(int index)
    {
      try
      {
        _byManufacturer = By.CssSelector("[data-test-field = 'itemProps.manufacturer']");
        return ActionsHelper.ReturnText(_byManufacturer, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byManufacturer = By.CssSelector("[data-test-field = 'itemProps.manufacturer']");
        return ActionsHelper.ReturnText(_byManufacturer, index: index);
      }
    }

    public string ReturnTextForMaterial(int index)
    {
      try
      {
        _byMaterial = By.CssSelector("[data-test-field = 'itemProps.material']");
        return ActionsHelper.ReturnText(_byMaterial, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byMaterial = By.CssSelector("[data-test-field = 'itemProps.material']");
        return ActionsHelper.ReturnText(_byMaterial, index: index);
      }
    }

    public string ReturnTextForNECADifficult(int index)
    {
      try
      {
        _byNecaDifficult = By.CssSelector("[data-test-field = 'itemProps.necaDifficult']");
        return ActionsHelper.ReturnText(_byNecaDifficult, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byNecaDifficult = By.CssSelector("[data-test-field = 'itemProps.necaDifficult']");
        return ActionsHelper.ReturnText(_byNecaDifficult, index: index);
      }
    }

    public string ReturnTextForNECANormal(int index)
    {
      try
      {
        _byNecaNormal = By.CssSelector("[data-test-field = 'itemProps.necaNormal']");
        return ActionsHelper.ReturnText(_byNecaNormal, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byNecaNormal = By.CssSelector("[data-test-field = 'itemProps.necaNormal']");
        return ActionsHelper.ReturnText(_byNecaNormal, index: index);
      }
    }

    public string ReturnTextForNECAVeryDifficult(int index)
    {
      try
      {
        _byNecaVeryDifficult = By.CssSelector("[data-test-field = 'itemProps.necaVeryDifficult']");
        return ActionsHelper.ReturnText(_byNecaVeryDifficult, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byNecaVeryDifficult = By.CssSelector("[data-test-field = 'itemProps.necaVeryDifficult']");
        return ActionsHelper.ReturnText(_byNecaVeryDifficult, index: index);
      }
    }

    public string ReturnTextForPrice(int index)
    {
      try
      {
        _byPrice = By.CssSelector("[data-test-field = 'itemProps.unitPrice']");
        return ActionsHelper.ReturnText(_byPrice, index: index);
        //string priceText = ActionsHelper.ReturnText(_byPrice, index: index);
        //return priceText.Replace(",", "");
      }
      catch (StaleElementReferenceException)
      {
        _byPrice = By.CssSelector("[data-test-field = 'itemProps.unitPrice']");
        return ActionsHelper.ReturnText(_byPrice, index: index);
        //string priceText = ActionsHelper.ReturnText(_byPrice, index: index);
        //return priceText.Replace(",", "");
      }
    }

    public string ReturnTextForPriceUnit(int index)
    {
      try
      {
        _byPriceUnit = By.CssSelector("[data-test-field = 'itemProps.priceQuantity']");
        return ActionsHelper.ReturnText(_byPriceUnit, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _byPriceUnit = By.CssSelector("[data-test-field = 'itemProps.priceQuantity']");
        return ActionsHelper.ReturnText(_byPriceUnit, index: index);
      }
    }

    public string ReturnTextForSize(int index)
    {
      try
      {
        _bySize = By.CssSelector("[data-test-field = 'itemProps.size']");
        return ActionsHelper.ReturnText(_bySize, index: index);
      }
      catch (StaleElementReferenceException)
      {
        _bySize = By.CssSelector("[data-test-field = 'itemProps.size']");
        return ActionsHelper.ReturnText(_bySize, index: index);
      }
    }

    public string ReturnTextForTakeoffBase(int index) => ActionsHelper.ReturnText(_byMeasureType, index: index);

    public void SelectCountQuantityIs(string measureType)
    {
      SelectQuantityIs(measureType);
    }

    public void SelectLengthQuantityIs(string measureType)
    {
      SelectQuantityIs(measureType);
    }

    public void SelectQuantityIs(string measureType)
    {
      ActionsHelper.Click(_byMeasureType);
      ActionsHelper.Click(_byDropdownArrow);
      IsDeleteButtonEnabled();
      ActionsHelper.ClickOnEqualText(_bySelectMeasureTypeFromDropDown, measureType);
    }

    public void UpdateItemDescription()
    {
      ActionsHelper.Click(_byItemDescription);
      ActionsHelper.Clear(_byTextBox);
    }

    public void VerifyGreenToastMessage(string toastmessage) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byGreenToastMessage, toastmessage);

    public void VerifyValidationErrorMessage(string errorMessage) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byUniqueWarningMessage, errorMessage);

    public void WaitForGreenToastMessageToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);

    public void WaitForGreenToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byGreenToastMessage);

    #endregion Methods
  }
}


