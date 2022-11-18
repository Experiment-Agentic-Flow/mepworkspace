// This component is now built into LabEqDbTablesComponent
//
// import { Component, OnInit, ViewChild, OnDestroy, ElementRef, Input } from '@angular/core';
// import { LabEqDbDto, LabEqDbService, LabEqDbsFacade, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
// import { Subject, Subscription } from 'rxjs';
// import { takeUntil, filter } from 'rxjs/operators';
// import { TranslocoService } from '@ngneat/transloco';
// import {
//   SidePanelComponent,
//   BsSimpleModalComponent,
//   SnackbarService,
//   SnackbarEntryMessageType,
//   SnackbarEntryActionType,
//   BreadcrumbItem,
//   TrackableChangeUpdate,
//   BsComponentModalComponent,
//   TextInputLogic,
//   TextInputLogicMode,
//   TextInputComponent,
//   FindState
// } from '@hcworkspace/ecui/ui-common';
// import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
// import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
// import { Guid } from 'guid-typescript';
// import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
// import { Router } from '@angular/router';
// import { FieldUtils, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";

// @Component({
//   selector: 'twineworkspace-labeqdb-table',
//   templateUrl: './labeqdb.component.html',
//   styleUrls: ['./labeqdb.component.scss']
// })
// export class LabEqDbTableComponent implements OnInit {
//   @ViewChild('newLabEqDbModal') newLabEqDbModal: BsComponentModalComponent;
//   @ViewChild('findTextInput') findTextInput: TextInputComponent;

//   allLabEqDbs: LabEqDbDto[] = [];
//   selectedLabEqDbId: string;
//   databasesLoaded = false;
//   unsubscribe = new Subject<void>();
//   nameMaxLength = LabEqDbDto.constraints.name.maxLength;
//   featureRateTablesAndCrews = false;
//   findState: FindState;
//   private translationLanguageChanged: TranslationLanguageChanged;
//   labEqType = LabEqType.Labor;
  
//   constructor(
//     //public labEqDbService: LabEqDbService,
//     public labEqDbsFacade: LabEqDbsFacade,
//     private readonly _snackbarService: SnackbarService,
//     private navigationFacade: NavigationFacade,
//     private translation: TranslocoService,
//     private licenseFacade: LicenseFacade,
//     private readonly router: Router)
//   {
//     // do this first
//     if (this.licenseFacade) {
//       this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
//         this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
//           if (flagLoaded && data != undefined) {
//             this.featureRateTablesAndCrews = data.Twine_LaborRate ?? false;
//           }
//         });
//       });
//     }
  initialize() {
    this.allLabEqDbs$ = this.labEqDbFacade.allLabEqDbs$;
  }

//     this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

//     this.findState = new FindState(translation);
//     this.initializeFindState(this.findState);
//   }

//   ngOnInit() {
//     this.labEqDbsFacade.loadAllLabEqDbs(this.labEqType);
//     this.labEqDbsFacade.allLabEqDbs$.subscribe((allLabEqDbs) => {
//         if (allLabEqDbs) {
//           this.allLabEqDbs = allLabEqDbs;
//         }
        
//         this.databasesLoaded = true;
//       });
//   }

//   ngOnDestroy(): void {
//     this.translationLanguageChanged.destroy();
//     //this.snackbarService.clearEntry();
//     }

//   languageChanged() {
//     // TODO
//   }

//   onSelectRow(id: string) {
//     this.selectedLabEqDbId = id;
//   }

//   onDoubleClickRow(id: string) {
//     this.selectedLabEqDbId = id;
//     this.editSelectedLabEqDb();
//   }

//   isLabEqDbNameUnique(name: string): boolean {
//     const found = this.allLabEqDbs.find(db => db.name === name);
//     return found === undefined;
//   }

//   addLabEqDb(name: string): string {
//     if (!name)
//       return "Name must not be blank";
    
//     if (! this.isLabEqDbNameUnique(name))
//       return "Name must be unique";
    
//     if (name.length > this.nameMaxLength)
//       return "Name must be " + this.nameMaxLength + " characters or less";
    
//     const db = new LabEqDbDto();
//     db.id = Guid.create().toString();
//     db.name = name;
//     db.lastModified = new Date();
//     this.allLabEqDbs.push(db);
//     this.selectedLabEqDbId = db.id;

//     //TODO: save it in the db

//     return "";
//   }

//   // buttonBarKeyDown(event: KeyboardEvent) {
//   //   if (event.key == ' ')
//   //     event.preventDefault();
//   //   // event.stopPropagation();
//   // }

//   // buttonBarKeyUp(event: KeyboardEvent) {
//   //   if (event.key == ' ')
//   //     event.preventDefault();
//   //   // event.stopPropagation();
//   // }

//   onNewLabEqCloseKeyDown(event) {
//     switch (event.key) {
//       case "Enter":
//       case " ":
//         this.onNewLabEqDbCancel();
//         break;
//     }
//   }

//   onNewLabEqNameKeyDown(event) {
//     switch (event.key) {
//       case "Enter":
//         this.onNewLabEqDbOK();
//         break;

//       case "Escape":
//         this.onNewLabEqDbCancel();
//         break;
//     }
//   }

//   onRenameLabEq(change: TrackableChangeUpdate) {
//     const labEq = this.allLabEqDbs.find(db => db.id === change.idOfRecord);

//     const toValues = change.toValues;
//     Object.keys(change.toValues).forEach(key => {
//         //TODO: update the record
//         const value = change.toValues[key];
//     });
//   }

//   onClick() {
//     this.selectedLabEqDbId = undefined;
//   }

//   get selectedLabEqDb(): LabEqDbDto {
//     return this.allLabEqDbs.firstOrDefault(ledb => ledb.id == this.selectedLabEqDbId);
//       }

//   initializeFindState(findState: FindState) {
//     findState.getRowCount = () => { 
//       return this.allLabEqDbs.length;
//     };

//     findState.getColumnCount = () => { 
//       return 1;
//     };

//     findState.getFindStartAt = () => {
//     if (!this.selectedLabEqDbId)
//         return undefined;

//       const rowIndex = this.allLabEqDbs.indexOf(this.selectedLabEqDb); 
//       return { rowIndex: rowIndex, columnIndex: 0 };
//     };

//     findState.getCellTextAt = (rowIndex: number, columnIndex: number) => { 
//       return this.allLabEqDbs[rowIndex]?.name ?? ""; 
//     };

//     findState.textWasFound = (rowIndex: number, columnIndex: number) => { 
//       this.selectedLabEqDbId = this.allLabEqDbs[rowIndex].id; 
//     };
//   }

  //   if (found) {
  //     this.selectedLabEqDbId = this.allLabEqDbs[index].id;
  //   }
  // }

//   get haveAnyDatabases() {
//     return this.allLabEqDbs && this.allLabEqDbs.length;
//   }

//   duplicateSelectedLabEqDb() {
//     //TODO: duplicate the selected labeqdb
//   }

//   deleteSelectedLabEqDb() {
//     //TODO: delete the selected labeqdb
//     if (this.selectedLabEqDbId) {
//       const index = this.allLabEqDbs.findIndex(db => db.id === this.selectedLabEqDbId);
//       this.allLabEqDbs.findAndRemove(db => db.id === this.selectedLabEqDbId);
//       if (index < this.allLabEqDbs.length) {
//         this.selectedLabEqDbId = this.allLabEqDbs[index].id;
//       } else if (this.allLabEqDbs.length) {
//         this.selectedLabEqDbId = this.allLabEqDbs.last().id;
//       } else {
//         this.selectedLabEqDbId = undefined;
//       }
//     }
//   }
  
//   editSelectedLabEqDb() {
//     if (this.selectedLabEqDbId)
//       this.router.navigate(['labor/tables', this.selectedLabEqDbId]);
//   }

//   private blankOutNewLabEqDbName() {
//     const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
//     if (input) {
//       input.value = "";
//     }
//   }

//   private setNewLabEqDbError(error?: { errorCode: string, errorArgs: object}) {
//     const div = document.getElementById("new-labeqdb-name-input-error") as HTMLElement;
//     const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;

//     if (div) {
//       if (error && error.errorCode) {
//         div.style.backgroundColor = "white";
//         div.innerText = this.translation.translate("errorMessages." + error.errorCode, error.errorArgs);
//       }
//       else {
//         div.style.backgroundColor = "transparent";
//         div.innerText = "";
//       }
//     }

//     if (input) {
//       if (error) {
//         input.style.borderBottomColor = "red";
//       }
//       else {
//         input.style.borderBottomColor = "#009AD9";
//       }
//     }
//   }

//   onCreateClicked() {
//     let labEqDbDto = new LabEqDbDto();
//     labEqDbDto.id = FieldUtils.createGuidString();
//     this.router.navigate(['labor/tables', labEqDbDto.id]);

//     // this.newLabEqDbModal.show();
//     // const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
//     // if (input)
//     //   input.focus();
//   }

//   onChangeNewLabEqDbName() {
//     const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
//     const error = { errorCode: "", errorArgs: {} };    
//     if (input) {
//       const name = input.value.trim();
//       const unique = this.isLabEqDbNameUnique(name);
//       if (! unique) {
//         error.errorCode = "nameAlreadyExists2";
//       }
//       else if (name.length > this.nameMaxLength) {
//         error.errorCode = "fieldMustBeFewerChars";
//         error.errorArgs = { maxLength: this.nameMaxLength };
//       }
//     }

//     this.setNewLabEqDbError(error);
//   }

//   onNewLabEqDbOK() {
//     const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
//     if (input) {
//       const error = this.addLabEqDb(input.value.trim());
//       if (error) {
//         this.setNewLabEqDbError();
//       } else {
//         this.setNewLabEqDbError();
//         this.blankOutNewLabEqDbName();
//         this.newLabEqDbModal.hide();
//       }
//     }
//   }

//   onNewLabEqDbCancel() {
//     this.blankOutNewLabEqDbName();
//     this.setNewLabEqDbError();
//     this.newLabEqDbModal.hide();
//   }

//   get newLabEqDbModalStyle(): { [key: string]: string } {
//     let width = 600;
//     let height = 200;
//     return {
//       width: width + 'px',
//       left: 'calc(50% - ' + width / 2 + 'px)',
//       height: height + 'px',
//       top: 'calc(50% - ' + height / 2 + 'px)',
//     };
//   }

//   // Snackbar stuff
//   /*
//   showSnackbar(
//     message: string,
//     messageType: SnackbarEntryMessageType,
//     actionType: SnackbarEntryActionType,
//     data?: any,
//     action?: any
//   ) {
//     if (data && actionType !== SnackbarEntryActionType.None) {
//       this._snackbarService.show('labeqdbs', messageType, message, actionType, (data) => action(data), data);
//     } else {
//       this._snackbarService.show('labeqdbs', messageType, message, actionType);
//     }
//   }
//   */

//   get snackBarIsOpen(): boolean {
//     return false;
//     // return (
//     //   this._snackbarService.entry !== undefined &&
//     //   this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
//     // );
//   }
// }
