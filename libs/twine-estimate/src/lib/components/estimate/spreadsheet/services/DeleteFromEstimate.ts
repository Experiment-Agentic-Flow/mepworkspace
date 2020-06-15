// import { Injectable } from '@angular/core'
// import { EstimatingEntity } from '../data/TwineRec'
// import { EstimateService } from "@hcworkspace/twine-persist";
// import { EstimateItemService } from "@hcworkspace/twine-persist";
// import { TypeId } from '../data/TypeId';
// import { EstimateItem } from '../data/EstimateItem';


// @Injectable({ providedIn: "root" })
// export class DeleteFromEstimate {

//     constructor(private estimateItemService: EstimateItemService) {
//     }

//     deleteItem(typeId: string, entity: EstimatingEntity, changeMethod: string): void {
        
//         // facilitate testing
//         if (!this.estimateItemService)
//             return;
        
//         if (typeId == TypeId.EstimateItem) {
//             let estimateItem = entity as EstimateItem;
//             let request = { estimateId: estimateItem.estimate.id, itemId: estimateItem.id };
//             this.estimateItemService.delete(request).subscribe(result => {
//                 if (result)
//                     console.log("DeleteItem Result: " + JSON.stringify(result));
//                 },
//                 error => {
//                     if (error)
//                         console.log("DeleteItem error: " + JSON.stringify(error));
//                 }
//             );
//         }
//     }
// }
