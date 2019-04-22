// TODO: Seems like a testing specific class.  Should probably move to test area.

// Class for meta data of Web API Discovery Language
export class ApiWadl {
    // Controller name in source language (C#)
    constructor(public controllerName: string) {
        this.apiEntries = [];
    }

    apiEntries: ApiEntry[];
}

export class ApiEntry {
    // API name and signature
    constructor(public name: string) {
        this.parameters = [];
        this._tsName = name.substr(0, 1).toLowerCase() + name.substr(1);
    }

    parameters: string[];
    routes: string[];
    
    get tsName(): string {
        return this._tsName;
    }
    private _tsName: string;

    matchParameters(func: string): boolean {
        // Extract args from "function (arg1, arg2) {...}"
        const left = func.indexOf("(") + 1;
        const sub = func.substr(left, func.indexOf(")") - left);

        for (let i = 0; i < this.parameters.length; i++) {
            if (sub.indexOf(this.parameters[i]) === -1)
                return false;
        }
        return true;
    }

    useRoute(func: string): boolean {
        // Check route from 'var requestTarget = this.baseRequestUri + "/" + id + "/spreadsheet"'
        for (let i = 0; i < this.routes.length; i++) {
            // {id:int}/spreadsheet
            const route = this.routes[i];
            const tokens = route.split("/");
            const token = "/" + tokens[tokens.length > 1 ? 1 : 0];

            if (func.indexOf(token) === -1)
                return false;
        }
        return true;
    }
}
