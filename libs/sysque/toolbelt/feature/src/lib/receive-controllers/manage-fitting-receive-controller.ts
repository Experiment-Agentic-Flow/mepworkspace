import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { LocalStorageService } from "libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service";
import { GlobalConstants } from "../constants/global-constants";


export class ManageModeReceiveController{
    constructor(private localStorageService: LocalStorageService) {

    }
    public updateSavedFittingList(result:Item[]): void {    
    //     debugger;
    //     this.localStorageService.updateStorage('updateSavedFittingList', JSON.stringify(result));
    //    const source= this.localStorageService.getStorage(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE)
    //     this.localStorageService.updateStorage(GlobalConstants.DOCKED_SYSTEM_STATE, source);
    }
}