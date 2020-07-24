import { compose } from "@ngrx/store";

export enum FiqlComparison {

    // Compares for equality: field == value
    Equal,

    // Compares for inequality: field != value
    NotEqual,

    // Compares for greater than: field &gt; value
    Greater,

    // Compares for greater equal: field &gt;= value
    GreaterEqual,

    // Compares for less than: field &lt; value
    Less,


    // Compares for less equal: field &lt;= value
    LessEqual,


    // Evaluates if a field is contained in a list/array of values: field is in value[]
    In,


    // Evaluates if a field is NOT contained in a list/array of values: field is in value[]
    NotIn,


    // Evaluates if a field exists or is null. Compare against true or false: field exists true.
    Exists,


    // Evaluates if the value is contained in a field that is a list/array: value is in field[]
    Contains,


    // Combines two comparisons by logical AND. May be used only internally.
    And,


    // Combines two comparisons by logical OR. May be used only internally.
    Or,

    //Will return items that meet all of the text words 
    textSearchAnd,

    //Will return items that meet one or more of the text words 
    textSearchOr
}

export class Fiql {

    private _selector: string;
    private _comparison: FiqlComparison;
    private _searchValue: any;
    private _count = 50;
    private _offset = 0;

    get selector(): string {
        return this._selector;
    }

    set selector(value: string) {
        this._selector = value;
    }

    get comparison(): FiqlComparison {
        return this._comparison;
    }

    set comparison(value: FiqlComparison) {
        this._comparison = value;
    }

    get searchValue(): any {
        return this._searchValue;
    }

    set searchValue(value: any) {
        this._searchValue = value;
    }
    

    constructor() {
    }

    public static And(left: Fiql, right: Fiql, fiqls: Fiql[]): Fiql {
        return this.Compose(left, right, fiqls, FiqlComparison.And)
    }

    public static Or(left: Fiql, right: Fiql, fiqls: Fiql[]): Fiql {
        return this.Compose(left, right, fiqls, FiqlComparison.Or)
    }

    private static Compose(left: Fiql, right: Fiql, fiqlList: Fiql[], andor: FiqlComparison): Fiql {
        if (!fiqlList) {
            if (!left) {
                throw new Error("left cannot be null");
            }

            if (!right) {
                throw new Error("right cannot be null");
            }
            fiqlList = [left, right];
        }

        const fiqlValues = new Array<Fiql>();
        let listLength = 0;

        fiqlList.forEach(fiql => {
            if (fiql == null) {
                throw new Error("List of FIQL expressions must not contain NULL values.");
            }

            if (fiql.comparison === andor) {
                fiqlValues.concat(fiql.searchValue);
            }
            else {
                fiqlValues.push(fiql);
            }

            listLength++;
        });

        if (listLength < 2) {
            throw new Error("List of FIQL expressions must contain at least 2 items.");
        }

        return <Fiql>{
            selector: null,
            comparison: andor,
            searchValue: fiqlValues
        };
    }

    public static Not(fiql: Fiql): Fiql {
        if (fiql == null) {
            throw new Error("fiql cannot be null");
        }

        switch (fiql.comparison) {
            case FiqlComparison.Equal:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.NotEqual,
                    searchValue: fiql.searchValue
                };
            case FiqlComparison.NotEqual:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.Equal,
                    searchValue: fiql.searchValue
                };
            case FiqlComparison.Greater:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.LessEqual,
                    searchValue: fiql.searchValue
                };
            case FiqlComparison.GreaterEqual:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.LessEqual,
                    searchValue: fiql.searchValue
                };
            case FiqlComparison.Less:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.GreaterEqual,
                    searchValue: fiql.searchValue
                };
            case FiqlComparison.LessEqual:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.GreaterEqual,
                    searchValue: fiql.searchValue
                };
            case FiqlComparison.In:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.NotIn,
                    searchValue: fiql.searchValue
                };
            case FiqlComparison.NotIn:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.In,
                    searchValue: fiql.searchValue
                };
            case FiqlComparison.Exists:
                return <Fiql>{
                    selector: fiql.selector,
                    comparison: FiqlComparison.In,
                    searchValue: !fiql.searchValue
                };
            //// case FiqlComparison.Contains:
            ////     this is not negatable
            case FiqlComparison.And:
            case FiqlComparison.Or:
                const negated = new Array<Fiql>();

                fiql.searchValue.forEach(element => {
                    negated.push(this.Not(element));
                });

                return <Fiql>{
                    comparison: fiql.comparison === FiqlComparison.And ? FiqlComparison.Or : FiqlComparison.And,
                    searchValue: negated
                };

        }

        throw new Error("Non-negatable type in Fiql.Not.");
    }

    Stringify(value) {
        if (typeof value === "number" || typeof value === "boolean") {
            return value.toString();
        }

        let str = value.toString();

        //// see https://tools.ietf.org/html/draft-nottingham-atompub-fiql-00
        //// or https://github.com/jirutka/rsql-parser

        let needsDelimiters = false;

        if ((str.Length === 0) || (str.indexOf(' ') >= 0)) {
            needsDelimiters = true;
        }

        //dont understand why would need this, as done above
        // if (int.TryParse(str, out int dummi) || double.TryParse(str, out double dummd) || bool.TryParse(str, out bool dummb))
        // {
        //     needsDelimiters = true;
        // }
        if (str.indexOf('\\') >= 0) {
            str = str.Replace("\\", "\\\\");
            needsDelimiters = true;
        }

        const reservedCharacters = ['\"', '\'', '(', ')', ';', ',', '=', '!', '~', '<', '>'];

        reservedCharacters.forEach(character => {
            const startIndex = str.indexOf(character);
            
            if (startIndex >= 0) {
                str = str.substring(0, startIndex) + "\\" + str.substring(startIndex);
                needsDelimiters = true;
            }
    
        });

        if (needsDelimiters) {
            str = `'${str}'`;
        }

        return str;
    }

    public toString() {
        let operation = (this.comparison === FiqlComparison.Equal) ? "=="
            : (this.comparison === FiqlComparison.NotEqual) ? "!="
                : (this.comparison === FiqlComparison.Greater) ? "=gt="
                    : (this.comparison === FiqlComparison.GreaterEqual) ? "=ge="
                        : (this.comparison === FiqlComparison.Less) ? "=lt="
                            : (this.comparison === FiqlComparison.LessEqual) ? "=le="
                                : (this.comparison === FiqlComparison.Exists) ? "=exists="
                                    : (this.comparison === FiqlComparison.Contains) ? "=contains="
                                        : null

    
        let searchString = "";
                                       
        if (this.comparison === FiqlComparison.textSearchOr){
            const searchValueList = this._searchValue.toString().split(" ");           
           
            for (let i = 0; i < searchValueList.length; i++) {
                if (i > 0){
                    searchString = searchString + ' OR ';
                }
                searchString = searchString + searchValueList[i];
            }

            searchString = searchString;
            return searchString;
        }

        if (this.comparison === FiqlComparison.textSearchAnd){
            const searchValueList = this._searchValue.toString().split(" ");           

            for (let i = 0; i < searchValueList.length; i++) {
                if (i > 0){
                    searchString = searchString + ' AND ';
                }
                searchString = searchString + searchValueList[i];
            }

            searchString = searchString;
            return searchString;
        }

        if (operation !== null) {
            return `"${this._selector}${operation}${this.Stringify(this._searchValue)}"`;
        }

        operation = (this._comparison === FiqlComparison.In) ? "=in="
            : (this._comparison === FiqlComparison.NotIn) ? "=out="
                : null;

        if (operation != null) {
            let value = '';

            this._searchValue.forEach(v => {
                value += (value.length === 0) ? "(" : ",";
                value += this.Stringify(v);
            });

            value += ")";

            return `"${this._selector}${operation}${value}"`;
        }

        if ((this.comparison === FiqlComparison.And) || (this.comparison === FiqlComparison.Or)) {
            let value = '';

            this._searchValue.forEach(f => {
                if (value.length !== 0) {
                    value += (this._comparison === FiqlComparison.And) ? ";" : ",";
                }

                if ((f.Comparison === FiqlComparison.And) || (f.Comparison === FiqlComparison.Or)) {
                    value += "(";
                    value += f.toString();
                    value += ")";
                }
                else {
                    value += f.toString();
                }
            });


            return value;
        }

        return '';
    }

}


export class FiqlFactory {

    static GetFiql(selector: string, operationType: FiqlComparison, value: any) {
        if (!selector && operationType !== FiqlComparison.textSearchAnd && operationType !== FiqlComparison.textSearchOr) {
            throw new Error(selector);
        }

        //// Minimal sanity check. Todo: could be more thorough.
        if (selector.indexOf(' ') >= 0 || selector.indexOf('=') >= 0 ) {
            throw new Error("FIQL selector contains invalid characters: " + selector);
        }

        if (value == null) {
            if ((operationType !== FiqlComparison.Equal) && (operationType !== FiqlComparison.NotEqual)) {
                throw new Error("FIQL value must not be NULL except for checks for equality.");
            }

            operationType = FiqlComparison.Exists;
            value = false;
        }

        if ((operationType === FiqlComparison.And) || (operationType === FiqlComparison.Or)) {
            throw new Error("Invalid operation type for FIQL constructor." + operationType);
        }

        

        //// Careful when casting to IEnumerable: string is an IEnumerable as well!

        if ((operationType === FiqlComparison.In) || (operationType === FiqlComparison.NotIn)) {
            if (value = null) {
                throw new Error(`FIQL for set operation has value has invalid type. Expected IEnumerable. ${value}`);
            }

            const valueList = [];

            value.forEach(item => {
                if (item === null) {
                    throw new Error(`FIQL value list for set operation contains NULL element. ${value}`);
                }

                if ((typeof item !== "string") && (typeof item !== "number") && (typeof item !== "boolean")) {
                    throw new Error(`FIQL value list contains element of invalid type.  Expected string, int, double or bool. ${value}`);
                }

                valueList.push(item);
            });

            if (valueList.length === 0) {
                throw new Error();
            }

            value = valueList;
        }
        else {
            if ((typeof value !== "string") && (typeof value !== "number") && (typeof value !== "boolean")) {
                throw new Error(`FIQL value for comparison has invalid type. Expected string, int, double or bool. ${value}`);
            }

            if ((operationType === FiqlComparison.Exists) && (typeof value !== "boolean")) {
                throw new Error("FIQL value for '=exists=' has invalid type. Expected bool. " + value);
            }
        }

        const newFiql = new Fiql();
        newFiql.selector = selector;
        newFiql.comparison = operationType;
        newFiql.searchValue = value;        

        return newFiql;
    }


}

export class TopazFiqlService {

    getTopazSearchString(selector, operationType, searchValue){
        const returnedFiql =  FiqlFactory.GetFiql(selector, operationType, searchValue);

        return returnedFiql.toString();
    }



}



