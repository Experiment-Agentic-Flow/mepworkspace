import { takeoffData } from "../../../../../test-data/takeoff-data";
import { formatNumber } from "@angular/common";

export function getAlldDuplicateItems() {
    return takeoffData.reduce((rolledUpRows, obj) => {
        const itemType = obj['itemType'];
        const itemName = obj['itemName'];
        const sizeId = obj['sizeId'];

        const key = itemType + ' ' + itemName + ' ' + sizeId;

        if (!rolledUpRows[key]) {
            rolledUpRows[key] = [];
        }
        rolledUpRows[key].push(obj);
        return rolledUpRows;
    }, {});
}

export function verifyNumberOfDisplayedRows() {
    let noOfRows = 0;
    const rolledUpRows = this.getAlldDuplicateItems();
    Object.keys(rolledUpRows).forEach((key) => {
        noOfRows = noOfRows + 1;
    })
    return noOfRows;
}

export function verifyDataForRolledUpDataRow(rowNumber) {
    let rolledUpQuantity = 0;
    const rolledUpDataForRow = [];

    const rolledUpRows = this.getAlldDuplicateItems();
    const key = Object.keys(rolledUpRows)[rowNumber];
    const objArray = rolledUpRows[key];

    const itemType = objArray[0]['itemType'];
    const itemName = objArray[0]['itemName'];
    const size = objArray[0]['sizeId'];
    const manufacturer = objArray[0]['manufacturerName'];

    for (let index = 0; index <= objArray.length - 1; index++) {
        const obj = objArray[index];
        rolledUpQuantity = obj['quantity'] + rolledUpQuantity;        
    }

    let price = objArray[0]['unitPrice'];
    let discountMultiplier = objArray[0]['discountMultiplier'];
    let netPrice = objArray[0]['netPrice'];    
    let labor = objArray[0]['unitLabor'];

    console.log('discountMultiplier = '+discountMultiplier);
    if(discountMultiplier === null){
        console.log('in if loop')
        discountMultiplier = '';
    } else{
        console.log('in else loop')
        discountMultiplier = discountMultiplier.toFixed(3);
    }
    if(price !== null || labor !== null || netPrice !== null ){        
        price = price.toFixed(2);
        labor = labor.toFixed(3);
        netPrice = netPrice.toFixed(2);
    }

    const rolledUpTotalPrice = rolledUpQuantity * objArray[0]['netPrice'];
    const rolledUpTotalLabor = rolledUpQuantity * objArray[0]['unitLabor'];   

    const finalRolledUpQuantity = rolledUpQuantity + ' ';
    rolledUpDataForRow.push(
        itemType, 
        itemName, 
        size, 
        manufacturer, 
        finalRolledUpQuantity.toString(), 
        price, 
        discountMultiplier, 
        netPrice, 
        labor, 
        formatNumber(rolledUpTotalPrice,'en-US','1.2-2'), 
        rolledUpTotalLabor.toFixed(3) 
    )

    return rolledUpDataForRow;
    
}



