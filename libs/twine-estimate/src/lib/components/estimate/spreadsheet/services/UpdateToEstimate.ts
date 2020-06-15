// import { Injectable } from '@angular/core'
// // import { Location } from '@angular/common';
// // import { HttpClient } from '@angular/common/http';
// // //import { EstimateSpreadsheetSharedData } from '../services/EstimateSpreadsheetSharedData'
// import { EstimatingEntity } from '../data/TwineRec'
// // import { WindowProvider } from '../common/WindowProvider';
// // import { AddItemToEstimate} from '../services/AddItemToEstimate'
// // //OTM import { MessageService } from 'common/messaging/MessageService'
// // //OTM import { AddItemToEstimateMessages } from '../Messages'
// import { EstimateService } from "@hcworkspace/twine-persist";
// import { EstimateItemService } from "@hcworkspace/twine-persist";
// import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
// import { TakeoffServiceEstimateItem } from "../../../../models/viewmodel/takeoffservice-estimateitem";
// import { TypeId } from '../data/TypeId';
// import { EstimateItem } from '../data/EstimateItem';
// import { JsonPatch } from '@hcworkspace/twine-persist';

// // =======================================================
// //
// // This meant as very general post tool designed for our SQL estimating/costlibrary.  
// // It is designed to not care about what kind of record is being sent, but assumes that
// // the record has a serverRoute that conytains the part of the address for that record type.
// // Also, it deals with the problems of having to wait for SQL to return the id that was created 
// // for the item.
// // And paticularly the problem that Signal R might send the data faster than SQL will 
// // return the id.  
// // It also handles the notion of incomplete items
// //

// @Injectable({ providedIn: "root" })
// export class UpdateToEstimate {

//   constructor(private estimateService: EstimateService, private estimateItemService: EstimateItemService) {
      
//   }
  
//     // private _pendingUpdates: PendingChange[];
//     // private _failedToUpdateItems: FailedToUpdate[];

//     // constructor(
//     //     private _httpClient: HttpClient,
//     //     private _addItemToEstimate: AddItemToEstimate,
//     //     //OTM private _messageService: MessageService,
//     //     private _window: WindowProvider,
//     //     private _location: Location) {

//     //     this._pendingUpdates = [];

//     //     // TODO come up with a way to retry failed adds
//     //     this._failedToUpdateItems = [];
//     //   //OTM
//     //   /* 
//     //     this._messageService.addHandler(
//     //         AddItemToEstimateMessages.newDbItemCreated,
//     //         message => {
//     //             if (message.content)
//     //                 this.pendingIdChanged(message.content.typeId, message.content.idOriginal, message.content.idNew);
//     //         });
//     //   */
//     // }

//     // private dateText(includeMilliSeconds: boolean = false): string {
//     //     let dateText = new Date().toISOString().replace("T", " ");
//     //     const trimTo = includeMilliSeconds ? "." : "Z";
//     //     dateText = dateText.substr(0, dateText.indexOf(trimTo));

//     //     return dateText;
//     // }

//     // // The passed in "item" should only have the fields you are changing (typically just one field, but any number are allowed).
//     // // The id field is passed in as a number, do not include it in the "item" object
//     // private updateRecordToServer(serverRoute: string, id: string,
//     //     entity: EstimatingEntity,
//     //     item: object,
//     //     success: (results: any) => void,
//     //     failure: (error: any) => void) {

//     //     //const serverRoute = entity.serverRoute;
//     //     const url = this._location.prepareExternalUrl(`api/${serverRoute}/${id}`);
//     //     const dateText = this.dateText();

//     //     console.log("About to 'patch' update an item '" + id + "' to " + serverRoute + " at " + dateText);

//     //     // TODO: FIX! use angular HttpClient instead (this._httpClient).
//     //     this._httpClient.patch(url, item).subscribe(
//     //         data => {
//     //             success(data);
//     //         },
//     //         error => {
//     //             failure(error);
//     //         }
//     //     );
//     // }

//     // private receiveUpdatedRecordFromServer(typeId: string, entity: EstimatingEntity, results: any) {
//     //     const dateText = this.dateText();
//     //     let typeName = entity.getUserFriendlyTypeName();

//     //     console.log(`update of ${typeName} with id of ${entity.id} succeeded on ${dateText}`);
//     // }

//     // private processErrorFromServer(typeId: string, entity: EstimatingEntity, idOrig: string, valuesToSave: object, error: any) {
//     //     const dateText = this.dateText();
//     //     const typeName = entity.getUserFriendlyTypeName();
//     //     const errorMsg = `Failed update item ${idOrig} to ${typeName} on ${dateText} : ${error}`;
//     //     console.log(errorMsg);

//     // let pendingChange = new PendingChange(typeId, entity, idOrig, valuesToSave);
//     //     this._failedToUpdateItems.push(new FailedToUpdate(pendingChange, error));
//     // }

//     updateItem(typeId: string, entity: EstimatingEntity, changedFieldName: string, cascadedChanges: object, changeMethod: string): void {
        
//         // facilitate testing
//         if (!this.estimateItemService)
//             return;
        
//         let dto = new TakeoffServiceEstimateItemDto()

//       // test whether 'add' as an update works.
//         if (typeId == TypeId.EstimateItem) {
//             let estimateItem = entity as EstimateItem;
//             TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
//             this.estimateItemService.add(dto).subscribe(result => {
//                 if (result)
//                     console.log("UpdateItem Result: " + JSON.stringify(result));
//                 },
//                 error => { 
//                     if (error)
//                         console.log("UpdateItem error: " + JSON.stringify(error));
//                 }
//             );
//         }
//         // if (! entity)
//         //     throw "updateItem() needs an entity!";

//         // if (! entity.isIncomplete && this._addItemToEstimate.itemIsIncompletePending(entity))
//         //     this._addItemToEstimate.incompletePendingItemChanged(typeId, entity);

//         // const values = entity.createDictionaryForServer(fieldNames);
//         // //itemToSave["ChangedByUser"] = userName;// TODO need to address passing this kind of info this at some point 
//         // //itemToSave["ChangedMethod"] = changeMethod;// TODO need to address passing this kind of info this at some point
//         // //itemToSave["ChangedTime"] = new Date().toISOString();// TODO need to address passing this kind of info this at some point

//         // // make sure there are actually one ore more allowed fields being sent 
//         // const valueKeys = Object.keys(values);
//         // if (valueKeys == undefined || valueKeys.length === 0)
//         //     return;


//         // // if the the record has not yet been created on the Db yet (isPending) and does not 
//         // // have a "real" id yet (the record create might be in progress right now, or the item might be "incomplete"), 
//         // // so we will record the updates now and when the record creation completes we will be called upon to flush those pending changes
//         // if (entity.isPending || entity.isIncomplete) {
//         //     let pending = new PendingChange(typeId, entity, entity.id, values);
//         //     this._pendingUpdates.push(pending);
//         // } else {
//         //     let typeName = entity.getUserFriendlyTypeName();
//         //     let serverRoute = entity.serverRoute;
//         //     const dateText = this.dateText();

//         //     console.log(`Resolving pending Update for ${typeName} with id of ${entity.id} on ${dateText}`);

//         //     this.updateRecordToServer(serverRoute, entity.id,
//         //         entity,
//         //         values,
//         //         (results: any) => {
//         //             this.receiveUpdatedRecordFromServer(typeId, entity, results);
//         //         },
//         //         (error: any) => {
//         //             this.processErrorFromServer(typeId, entity, entity.id, values, error);//typeId, entity, entity.id, values, error);
//         //         });
//         // }
//     }

//     // // a change in id means we can pull pending updates off the queue
//     // private pendingIdChanged(typeId: string, idOriginal: string, idNew: string) {
//     //     let sendNow: PendingChange[] = [];
//     //     let stillPending: PendingChange[] = [];

//     //     // find any matching item 
//     //     this._pendingUpdates.forEach(pendingChange => {
//     //         if (pendingChange.entity.typeId == typeId && pendingChange.idOriginal == idOriginal)
//     //             sendNow.push(pendingChange);
//     //         else
//     //             stillPending.push(pendingChange);
//     //     });

//     //     this._pendingUpdates = stillPending;

//     //     sendNow.forEach(send => {
//     //         let entity = send.entity;
//     //         let valuesToUpdate = send.valuesToUpdate;
//     //         let serverRoute = entity.serverRoute;

//     //         // queue the changes
//     //         setTimeout(() => {
//     //                 this.updateRecordToServer(
//     //                     serverRoute,
//     //                     idNew,
//     //                     entity,
//     //                     valuesToUpdate,
//     //                     (results: any) => {
//     //                         this.receiveUpdatedRecordFromServer(typeId, entity, results);
//     //                     },
//     //                     (error: any) => {
//     //                         this.processErrorFromServer(typeId, entity, idNew, valuesToUpdate, error);
//     //                     });
//     //             },
//     //             0);
//     //     });
//     // }
// }

// // class PendingChange {
// //     constructor(public typeId: string, public entity: EstimatingEntity, public idOriginal: string, public valuesToUpdate: object) {
// //     }
// // }

// // class FailedToUpdate {
// //     constructor(public pendingChange: PendingChange, public error: any) {

// //     }
// // }
