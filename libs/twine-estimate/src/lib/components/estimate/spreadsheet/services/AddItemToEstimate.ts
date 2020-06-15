// import { Injectable } from '@angular/core'
// // import { Location, TitleCasePipe } from '@angular/common';
// // import { HttpClient } from '@angular/common/http';
// import { EstimatingEntity } from '../data/TwineRec'
// // import { WindowProvider } from '../common/WindowProvider';
// // //OTM import { MessageService } from 'common/messaging/MessageService'
// // //OTM import { AddItemToEstimateMessages} from '../Messages'
// import { EstimateItemService } from "@hcworkspace/twine-persist";
// import { EstimateService } from "@hcworkspace/twine-persist";
// import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
// import { TakeoffServiceEstimateItem } from "../../../../models/viewmodel/takeoffservice-estimateitem";
// import { Estimate } from '../data/Estimate';
// import { EstimateItem } from '../data/EstimateItem';
// import { EstimateDataSource } from "../data/EstimateDataSource";
// // =======================================================
// //
// // This meant as very general post tool designed for our SQL estimateing/costlibrary.  
// // It is designed to not care about what kind of record is being sent, but assumes that
// // the record has a serverRoute that conytains the part of the address for that record type.
// // Also, it deals with the problems of having to wait for SQL to return the id that was created 
// // for the item.
// // And paticularly the problem that Signal R might send the data faster than SQL will 
// // return the id.  
// // It also handles the notion of incomplete items
// //


// // need to isert facade code here

// @Injectable({ providedIn: "root" })
// export class AddItemToEstimate {

//     constructor(private estimateService: EstimateService, private estimateItemService: EstimateItemService) {
      
//     }
//   //   private _failedToAddItems: FailedToAdd[];
//   //   private _pendingIncompleteItems: { entity: EstimatingEntity, typeId: string }[];

//   //   constructor(
//   //       private _httpClient: HttpClient,
//   //       //OTM private _messageService: MessageService,
//   //       private _window: WindowProvider,
//   //       private _location: Location) {

//   //       //this._pendingIncompleteItems = [];

//   //       // TODO come up with a way to retry failed adds
//   //       this._failedToAddItems = [];
//   //   }

//   //  private dateText(includeMilliSeconds: boolean = false): string {
//   //       let dateText = new Date().toISOString().replace("T", " ");
//   //       const trimTo = includeMilliSeconds ? "." : "Z";
//   //       dateText = dateText.substr(0, dateText.indexOf(trimTo));

//   //       return dateText;
//   //   }


//   //   public get pendingIncompleteItems(): { entity: EstimatingEntity, typeId: string }[] {
//   //       return this._pendingIncompleteItems;
//   //   }

//   //   public itemIsIncompletePending(entity: EstimatingEntity): boolean {
//   //       if (! this._pendingIncompleteItems.find(tuple => tuple.entity == entity))
//   //           return false;

//   //       return true;
//   //   }


//   //   public incompletePendingItemChanged(typeId: string, entity: EstimatingEntity): void {
//   //       let found = this._pendingIncompleteItems.find((tuple) => tuple.entity === entity);

//   //       // if the given record is on the incomplete list, but it is complete, go ahead it add it
//   //       if (found && !found.entity.isIncomplete) {
//   //           this._pendingIncompleteItems.remove(found);
//   //           const entityToAdd = found.entity as EstimatingEntity;
//   //           setTimeout(
//   //               () => {
//   //                   let typeName = entity.getUserFriendlyTypeName();
//   //                   const dateText = this.dateText();

//   //                   console.log(`Resolving pending Add for ${typeName} with id of ${entity.id} on ${dateText}`);

//   //                   this.addNewItem(typeId, entityToAdd);
//   //               },
//   //               0);
//   //       }
//   //   }

//   //   private addRecordToServer(serverRoute: string, item: object, success: (json: any) => void, failure: (error: any) => void) {

//   //       const url = this._location.prepareExternalUrl(`api/${serverRoute}`);
//   //       const dateText = this.dateText();

//   //       console.log("About to 'post' a new item to " + serverRoute + " at " + dateText);

//   //       this._httpClient.post(url, item).subscribe(
//   //           data => {
//   //               success(data);
//   //           },
//   //           error => {
//   //               failure(error);
//   //           }
//   //       );
//   //   }

//   //   receiveNewRecordFromServer(typeId: string, entity: EstimatingEntity, idOriginal: string, dto: any) {
//   //       //const typeId: string = entity.typeId;
//   //       const idNew = dto.id;
//   //       const existing = entity.estimate == undefined ? null : entity.estimate.getEstRecByTypeAndId(typeId, idNew);
//   //       entity.id = idOriginal;

//   //       if (existing != undefined) {
//   //           // It appears that the record we are adding to the server was added back to us via signal R while 
//   //           // we were waiting for the return from the POST.
//   //           // We need to remove one or the other, easier to remove the one added by Signal R
//   //           if (entity.estimate)
//   //               entity.estimate.removeEstRecByTypeAndId(typeId, idNew);
//   //       }

//   //       const typeName = entity.getUserFriendlyTypeName();
//   //       const dateText = this.dateText();

//   //       const msg = `'Post' returned a newly created ${typeName} with id '${idNew}' at ${dateText}`;
//   //       console.log(msg);

//   //       // let the record know it's id changed (from a negaitve pseudo-id to a real id)
//   //       entity.idChanged(idOriginal, idNew);

//   //       // let anyone else who is interested know about th e id change
//   //       //OTM 
//   //       /*
//   //       this._messageService.sendMessage({
//   //           id: "",
//   //           type: AddItemToEstimateMessages.newDbItemCreated,
//   //           content: {
//   //               typeId: typeId,
//   //               idOriginal: idOriginal,
//   //               idNew: idNew
//   //           }
//   //       });
//   //       */
//   //   }

//   //   processErrorFromServer(typeId: string, entity: EstimatingEntity, error: any) {
//   //       const tableName = entity.getUserFriendlyTypeName();
//   //       const dateText = this.dateText();
//   //       console.log("Failed add item '" + entity.id + "' to " + tableName + " at " + dateText + " : " + error);
//   //       this._failedToAddItems.push (new FailedToAdd(entity, error));
//   //   }

//     // NOTE: we send the estimate separately, to allow us to (someday) save items to a different estimate from whence they came
//     addNewItem(typeId: string, estimate: Estimate, entity: EstimatingEntity, addMethod: string): void {
//         let estimateItem = entity as EstimateItem;
    
//         estimateItem.id = estimate.getNewRecordId();
//         estimateItem.order = estimate.getNextEstimateItemOrder();

//         EstimateDataSource.addEstimateItemsToEstimate(estimate, [estimateItem]);

//         // facilitate testing
//         if (!this.estimateItemService)
//             return;

//         // send to service
//         let dto = new TakeoffServiceEstimateItemDto();
//         TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
//         // EstimateItemService accepts add as update
//         this.estimateItemService.add(dto).subscribe(result => {
//             if (result)
//                 console.log("UpdateItem Result: " + JSON.stringify(result));
//             },
//             error => {
//                 if (error)
//                     console.log("UpdateItem error: " + JSON.stringify(error));
//             }
//         );
//      }
// }

// // class FailedToAdd {
// //     constructor(public entity: EstimatingEntity, public error: any) {

// //     }
// // }

