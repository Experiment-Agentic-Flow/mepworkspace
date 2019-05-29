
    // it('Test 8 - ensure that apply discount multiplier button text is correct when all rows are selected and items are grouped', () => {
    //     pricedItemsPage.selectAllRows();
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
    // });

    // it('Test 9 - ensure that apply discount multiplier button text is correct when all rows are selected and items are grouped and some rows are unselected', () => {
    //     pricedItemsPage.expandGroup("Chilled Water (Return)");
    //     pricedItemsPage.unselectRows(0, 1, 2, 3, 4, 5)
    //     expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 24 item(s)");
    // })

    // it('Test 10 - ensure that apply discount multiplier button text is correct when all rows are selected and items are ungrouped', () => {
    //     pricedItemsPage.selectAllRows();
    //     pricedItemsPage.ungroupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
    //     pricedItemsPage.unselectAllRows();
    // })

    // it('Test 11 - ensure that apply discount multiplier button text is correct when items are grouped and all rows are selected', () => {
    //     pricedItemsPage.groupColumnDragAndDrop(PricedItemsGridColumns.System);
    //     pricedItemsPage.selectAllRows();
    //     expect(pricedItemsPage.getTextDisplayedOnApplyDiscountMultiplierButton()).toEqual("Apply discount multiplier to 30 item(s)");
    // })

    // it('Test 12 - ensure that apply discount multiplier is not displayed when none of the rows are selected when groups are grouped', () => {
    //     pricedItemsPage.unselectAllRows();
    //     expect(pricedItemsPage.isApplyDiscountMultiplierButtonDisplayed()).toBeFalsy();
    // })