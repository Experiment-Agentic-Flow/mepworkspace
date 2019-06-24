import { takeoffData } from "../../common_e2e_files/test-data/takeoff-data";

export function getNumberOfRowsWithTextUsingData(requiredText: string) {
    let numberOfRows = 0;
    for(let rowIndex = 0; rowIndex <= takeoffData.length-1; rowIndex++){
        if(takeoffData[rowIndex].systemName === requiredText || takeoffData[rowIndex].materialName === requiredText 
            || takeoffData[rowIndex].itemType === requiredText || takeoffData[rowIndex].manufacturerName === requiredText){
            numberOfRows = numberOfRows + 1;
        }
    }
    return numberOfRows;
}

export function getNumberOfRowsWithSearchedTextUsingData(searchedText: string) {
    let numberOfRows = 0;
    for(let rowIndex = 0; rowIndex <= takeoffData.length-1; rowIndex++){
        if(takeoffData[rowIndex].systemName.toString().includes(searchedText)){
            numberOfRows = numberOfRows + 1;
        }         
        if(takeoffData[rowIndex].itemType.toString().includes(searchedText)){
            numberOfRows = numberOfRows + 1;
        } 
        if(takeoffData[rowIndex].itemName.toString().includes(searchedText)){
            numberOfRows = numberOfRows + 1; 
        }
        if(takeoffData[rowIndex].materialName.toString().includes(searchedText)){
            numberOfRows = numberOfRows + 1;
        }
    }
    return numberOfRows;
}