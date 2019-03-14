


export class DivisionDto {       
    static nameof = (name: keyof DivisionDto) => name;
            
    static readonly errors = {
            
        nameIsNotUnique: "a02cefee-8232-4826-ad14-0859468c210a",    
        nameMinLength: "923d45f9-fe0f-43d1-85f4-0744441dc4bb",    
        nameMaxLength: "7c6c7e51-1aa3-4628-9ea3-0ed319be2dc8",    
        cantDeleteDefaultDiv: "86B57717-0F48-48D0-817C-6309616BAB54",    
        cantDeleteWithUsers: "53BFF727-6A62-41C4-8732-9ECEB4A71042",
    }        
    static readonly consts = {
            
        corpHeadQ: "DivisionsController_CorpHQ",
    }        
    static readonly constraints = {
            
        nameMaxLength: "250",
    }

    static typeId: string = "5734E1F6-3640-40B6-B002-B67EAF8B691F";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    name?: string;
    sortOrder?: number;
    streetAddress?: string;
    locality?: string;
    region?: string;
    postalCode?: string;
    country?: string;
    email?: string;
    isDefault?: boolean;
}


