
export enum FiqlComparison {    

    //Will return items that meet all of the text words 
    textSearchAnd,
    //Will return items that meet one or more of the text words, Not required yet, so no code implemented
    textSearchOr
}


export class TopazFiqlQueryService {

    constructor(){}

    getTopazSearchString(operationType: FiqlComparison, searchValue: string){
        let searchString = "";

        if (!searchValue || searchValue.trim().length === 0){
            return "";
        }    
        
        searchValue = searchValue.trim();
        searchValue = searchValue.replace(/ +/g, ' ');      
       
        if (operationType === FiqlComparison.textSearchAnd){
            const searchValueList = searchValue.toString().split(" ");           

            for (let i = 0; i < searchValueList.length; i++) {
                if (i > 0){
                    searchString = searchString + ' AND ';
                }
                searchString = searchString + searchValueList[i];
            }

            searchString = searchString;
            return searchString;
        }

        if (operationType === FiqlComparison.textSearchOr){
            const searchValueList = searchValue.toString().split(" ");           
           
            for (let i = 0; i < searchValueList.length; i++) {
                if (i > 0){
                    searchString = searchString + ' OR ';
                }
                searchString = searchString + searchValueList[i];
            }

            searchString = searchString;
            return searchString;
        }

        return "";
    }
}





 

