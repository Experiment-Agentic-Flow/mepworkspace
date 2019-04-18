

import { PermissionDto } from './Permission';

export class RoleDto {       

            
    static readonly errors = {
            
        nameIsNull: "d0e55fad-07c8-4feb-a414-32a714ec1aca",    
        nameIsNotUnique: "a02cefee-8232-4826-ad14-0859468c210a",    
        cantChangeLastTwineAdmin: "071b21a1-40df-435c-aa7c-381993118f1c",    
        cannotDeleteSystemRole: "84825955-3853-4efd-a63a-6c9d20bf279d",
    }        
    static readonly nameKeys = {
            
        twineAdmin: "Role_Name_TwineAdmin",    
        twineViewer: "Role_Name_TwineViewer",    
        projectOwner: "Role_Name_ProjectOwner",    
        editor: "Role_Name_Editor",    
        costLibraryAdmin: "Role_Name_CostLibraryAdmin",
    }        
    static readonly constraints = {
            
        nameMaxLength: "50",    
        descriptionMaxLength: "256",
    }

    static typeId: string = "6348F791-B2F4-4D21-B50A-7D4A20D6AD02";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    accountId?: string;
    name?: string;
    nameKey?: string;
    description?: string;
    permissions?: PermissionDto[];
}


