import { takeoffData } from "../../../../../test-data/takeoff-data";
import { formatNumber } from "@angular/common";

export function getAlldDuplicateItems(dataArray) {
    return dataArray.reduce((rolledUpRows, obj) => {
        const itemType = obj['itemType'];
        const itemName = obj['itemName'];
        const sizeId = obj['sizeId'];

        const key = itemName + ' ' + sizeId;

        if (!rolledUpRows[key]) {
            rolledUpRows[key] = [];
        }
        rolledUpRows[key].push(obj);
        return rolledUpRows;
    },{});
}

export function verifyNumberOfDisplayedRows(dataArray) {
    let noOfRows = 0;
    const rolledUpRows = this.getAlldDuplicateItems(dataArray);
    Object.keys(rolledUpRows).forEach((key) => {
        noOfRows = noOfRows + 1;
    })
    return noOfRows;
}

export function verifyDataForRolledUpDataRow(dataArray,rowIndex) {
    let rolledUpQuantity = 0;
    const rolledUpDataForRow = [];

    //const rolledUpRows = getAlldDuplicateItems(dataArray);
    // const key = Object.keys(rolledUpRows).filter((requiredKey)=>{
    //     return requiredKey === reqIitemType + ' ' + reqItemName + ' ' + requSizeId;
    // })[0];

    const rolledUpRows = this.getAlldDuplicateItems(dataArray);
    const sortedRolledUpRows = Object.keys(rolledUpRows).sort().reduce((result, key) => {
        result[key] = rolledUpRows[key];
        return result;
    }, {});

    const reqKey = Object.keys(sortedRolledUpRows)[rowIndex];
    const objArray = sortedRolledUpRows[reqKey];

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
    let labor = objArray[0]['unitLabor'];

    if(price !== null || labor !== null){        
        price = formatNumber(price,'en-US','1.2-2');
        labor = formatNumber(labor,'en-US','1.3-3');
    }

    const netPrice = formatNumber(parseFloat(price.replace(/,/g,'')) * objArray[0]['discountMultiplier'],'en-US','1.2-2');    
    

    if(discountMultiplier === null){
        discountMultiplier = '';
    } else{
        discountMultiplier = discountMultiplier.toFixed(3);
    }
    

    const rolledUpTotalPrice = rolledUpQuantity * parseFloat(netPrice.replace(/,/g,''));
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

export function sortRolledUpRows(dataArray) {
    const rolledUpRows = this.getAlldDuplicateItems(dataArray);
    return Object.keys(rolledUpRows).sort().reduce((result, key) => {
        result[key] = rolledUpRows[key];
        return result;
    }, {});
}

