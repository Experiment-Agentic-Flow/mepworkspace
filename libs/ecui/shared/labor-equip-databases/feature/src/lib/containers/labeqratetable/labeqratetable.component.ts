import { Component, OnInit, ViewChild, OnDestroy, ElementRef, Input } from '@angular/core';
import { LabEqRateTableDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import {
  SidePanelComponent,
  BsSimpleModalComponent,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  BreadcrumbItem,
  TrackableChangeUpdate,
  BsComponentModalComponent,
  TextInputLogic,
  TextInputLogicMode,
  TextInputComponent
} from '@hcworkspace/ecui/ui-common';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Guid } from 'guid-typescript';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Router } from '@angular/router';

@Component({
  selector: 'twineworkspace-labeq-rate-table',
  templateUrl: './labeqratetable.component.html',
  styleUrls: ['./labeqratetable.component.scss']
})
export class LabEqRateTableComponent implements OnInit {
  //@ViewChild('newLabEqRateTableModal') newLabEqRateTableModal: BsComponentModalComponent;
  @ViewChild('findTextInput') findTextInput: TextInputComponent;

  allLabEqRateTables: LabEqRateTableDto[] = [];
  selectedLabEqRateTableId: string;
  rateTablesLoaded = false;
  featureRateTablesAndCrews = false;
  unsubscribe = new Subject<void>();
  /*
  nameMaxLength = LabEqRateTableDto.constraints.name.maxLength;
  showFind = false;
  findLogic = new TextInputLogic();
  matchcase = false;
  matchwholeword = false;
  */
  constructor(
    //public labEqDbService: LabEqRateTableService,
    //public labEqDbFacade: LabEqRateTablesFacade,
    private readonly _snackbarService: SnackbarService,
    private navigationFacade: NavigationFacade,
    private translation: TranslocoService,
    private licenseFacade: LicenseFacade,
    private readonly router: Router)
  {
    // do this first
    // if (this.licenseFacade) {
    //   this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
    //     this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
    //       if (flagLoaded && data != undefined) {
    //         this.featureRateTablesAndCrews = data.Twine_LaborRate ?? false;
    //       }
    //     });
    //   });
    // }
    this.featureRateTablesAndCrews = true;
  }

  ngOnInit() {

    // if (this.findTextInput) {
    //   this.findTextInput.textInput = this.findLogic;
    // }

    //TODO: load allLabEqRateTables
    //this.allLabEqRateTables = [];
    this.rateTablesLoaded = true;

    // this.translation.events$
    //   .pipe(filter(e => e.type === 'translationLoadSuccess'))
    //   .pipe(takeUntil(this.unsubscribe))
    //   .subscribe(() => {
    //     this.translation.translate('labeqratetable.title');
    //   });
  }

  // toggleFind() {
  //   this.showFind = !this.showFind;
  // }

  // onSelectRow(id: string) {
  //   this.selectedLabEqRateTableId = id;
  // }

  // isLabEqRateTableNameUnique(name: string): boolean {
  //   const found = this.allLabEqRateTables.find(db => db.name === name);
  //   return found === undefined;
  // }

  // addLabEqRateTable(name: string): string {
  //   if (!name)
  //     return "Name must not be blank";
    
  //   if (! this.isLabEqRateTableNameUnique(name))
  //     return "Name must be unique";
    
  //   const db = new LabEqRateTableDto();
  //   db.id = Guid.create().toString();
  //   db.name = name;
  //   db.lastModified = new Date();
  //   this.allLabEqRateTables.push(db);
  //   this.selectedLabEqRateTableId = db.id;

  //   //TODO: save it in the db

  //   return "";
  // }

  // onCloseKeyDown(event) {
  //   switch (event.key) {
  //     case "Enter":
  //     case " ":
  //       this.onNewLabEqRateTableCancel();
  //       break;
  //   }
  // }

  // onNewLabEqNameKeyDown(event) {
  //   switch (event.key) {
  //     case "Enter":
  //       this.onNewLabEqRateTableOK();
  //       break;

  //     case "Escape":
  //       this.onNewLabEqRateTableCancel();
  //       break;
  //   }
  // }

  // onRenameLabEq(change: TrackableChangeUpdate) {
  //   const labEq = this.allLabEqRateTables.find(db => db.id === change.idOfRecord);

  //   const toValues = change.toValues;
  //   Object.keys(change.toValues).forEach(key => {
  //       //TODO: update the record
  //       const value = change.toValues[key];
  //   });
  // }

  // onClick() {
  //   this.selectedLabEqRateTableId = undefined;
  // }

  // findTextIn(findIn: string, text: string): boolean {
  //   if (!this.matchcase && !this.matchwholeword) {
  //     text = text.toLowerCase();
  //     return findIn.toLowerCase().includes(text);
  //   }
  //   else if (this.matchcase && !this.matchwholeword) {
  //     return findIn.includes(text);
  //   }
  //   else if (this.matchwholeword) {
  //     if (! this.matchcase) {
  //       findIn = findIn.toLowerCase();
  //       text = text.toLowerCase();
  //     }

  //     const ixFind = findIn.indexOf(text);
  //     if (ixFind < 0)
  //       return false;

  //     if ((ixFind === 0 || !findIn[ixFind - 1].isAlphaNumeric())
  //         && (ixFind + text.length === findIn.length || !findIn[ixFind + text.length].isAlphaNumeric())) {
  //           return true;
  //     }
  //   }

  //   return false;
  // }

  // doFindPrevious(text: string) {
  //   if (!text || !this.allLabEqRateTables || !this.allLabEqRateTables.length) {
  //     return;
  //   }

  //   if (!this.selectedLabEqRateTableId)
  //     this.selectedLabEqRateTableId = this.allLabEqRateTables.last().id;

  //   //find the current selection
  //   let index = this.allLabEqRateTables.findIndex(db => db.id == this.selectedLabEqRateTableId)
  //   let start = index;
  //   let found = false;

  //   //search from start to beginning
  //   --index;
  //   while (index >= 0) {
  //     if (this.findTextIn(this.allLabEqRateTables[index].name, text)) {
  //       found = true;
  //       break;
  //     }

  //     --index;
  //   }

  //   if (! found) {
  //     //search from the end back to start
  //     index = this.allLabEqRateTables.length - 1;
  //     while (index >= start) {
  //       if (this.findTextIn(this.allLabEqRateTables[index].name, text)) {
  //         found = true;
  //         break;
  //       }
  
  //       --index;
  //     }
  //   }

  //   if (found) {
  //     this.selectedLabEqRateTableId = this.allLabEqRateTables[index].id;
  //   }
  // }

  // doFindNext(text: string) {
  //   if (!text || !this.allLabEqRateTables || !this.allLabEqRateTables.length) {
  //     return;
  //   }

  //   if (!this.selectedLabEqRateTableId)
  //     this.selectedLabEqRateTableId = this.allLabEqRateTables[0].id;

  //   //find the current selection
  //   let index = this.allLabEqRateTables.findIndex(db => db.id == this.selectedLabEqRateTableId)
  //   let start = index;
  //   let found = false;

  //   //search from start to the end
  //   ++index;
  //   while (index < this.allLabEqRateTables.length) {
  //     if (this.findTextIn(this.allLabEqRateTables[index].name, text)) {
  //       found = true;
  //       break;
  //     }

  //     ++index;
  //   }

  //   if (! found) {
  //     //search from 0 back to start
  //     index = 0;
  //     while (index <= start) {
  //       if (this.findTextIn(this.allLabEqRateTables[index].name, text)) {
  //         found = true;
  //         break;
  //       }
  
  //       ++index;
  //     }
  //   }

  //   if (found) {
  //     this.selectedLabEqRateTableId = this.allLabEqRateTables[index].id;
  //   }
  // }

  // findTextOnKeyUp(event: KeyboardEvent) {
  //   switch (event.key) {
  //     case "F3":
  //     case "Enter":
  //       if (event.shiftKey)
  //         this.doFindPrevious(this.findLogic.value);
  //       else
  //         this.doFindNext(this.findLogic.value);
  //       break;
  //     }
  // }

  // onFindPrevious() {
  //   this.doFindPrevious(this.findLogic.value);
  // }

  // onFindNext() {
  //   this.doFindNext(this.findLogic.value);
  // }

  // onmatchcaseClick() {
  //   this.matchcase = !this.matchcase;
  // }

  // onmatchwholewordClick() {
  //   this.matchwholeword = !this.matchwholeword;
  // }

  // get haveAnyDatabases() {
  //   return this.allLabEqRateTables && this.allLabEqRateTables.length;
  // }

  // duplicateSelectedLabEqRateTable() {
  //   //TODO: duplicate the selected labeqratetable
  // }

  // deleteSelectedLabEqRateTable() {
  //   //TODO: delete the selected labeqratetable
  //   if (this.selectedLabEqRateTableId) {
  //     const index = this.allLabEqRateTables.findIndex(db => db.id === this.selectedLabEqRateTableId);
  //     this.allLabEqRateTables.findAndRemove(db => db.id === this.selectedLabEqRateTableId);
  //     if (index < this.allLabEqRateTables.length) {
  //       this.selectedLabEqRateTableId = this.allLabEqRateTables[index].id;
  //     } else if (this.allLabEqRateTables.length) {
  //       this.selectedLabEqRateTableId = this.allLabEqRateTables.last().id;
  //     } else {
  //       this.selectedLabEqRateTableId = undefined;
  //     }
  //   }
  // }
  
  // editSelectedLabEqRateTable() {
  //   if (this.selectedLabEqRateTableId)
  //     this.router.navigate(['labor/tables', this.selectedLabEqRateTableId]);
  // }

  // private blankOutNewLabEqRateTableName() {
  //   const input = document.getElementById("new-labeqratetable-name-input") as HTMLInputElement;
  //   if (input) {
  //     input.value = "";
  //   }
  // }

  // private setNewLabEqRateTableError(error: string) {
  //   const div = document.getElementById("new-labeqratetable-name-input-error") as HTMLElement;
  //   if (div) {
  //     if (error)
  //       div.style.backgroundColor = "white";
  //     else
  //       div.style.backgroundColor = "transparent";

  //     div.innerText = error;
  //   }
  // }

  // onShowCreateModal() {
  //   this.newLabEqRateTableModal.show();
  //   const input = document.getElementById("new-labeqratetable-name-input") as HTMLInputElement;
  //   if (input)
  //     input.focus();
  // }

  // onChangeNewLabEqRateTableName() {
  //   const input = document.getElementById("new-labeqratetable-name-input") as HTMLInputElement;
  //   let error = "";
  //   if (input) {
  //     const name = input.value;
  //     const unique = this.isLabEqRateTableNameUnique(name);
  //     if (! unique) {
  //       error = "Name must be unique";
  //     }
  //   }

  //   this.setNewLabEqRateTableError(error);
  // }

  // onNewLabEqRateTableOK() {
  //   const input = document.getElementById("new-labeqratetable-name-input") as HTMLInputElement;
  //   if (input) {
  //     const error = this.addLabEqRateTable(input.value);
  //     if (error) {
  //       this.setNewLabEqRateTableError(error);
  //     } else {
  //       this.setNewLabEqRateTableError("");
  //       this.blankOutNewLabEqRateTableName();
  //       this.newLabEqRateTableModal.hide();
  //     }
  //   }
  // }

  // onNewLabEqRateTableCancel() {
  //   this.blankOutNewLabEqRateTableName();
  //   this.setNewLabEqRateTableError("");
  //   this.newLabEqRateTableModal.hide();
  // }

  // get newLabEqRateTableModalStyle(): { [key: string]: string } {
  //   let width = 600;
  //   let height = 200;
  //   return {
  //     width: width + 'px',
  //     left: 'calc(50% - ' + width / 2 + 'px)',
  //     height: height + 'px',
  //     top: 'calc(50% - ' + height / 2 + 'px)',
  //   };
  // }

  // Snackbar stuff
  /*
  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('labeqratetables', messageType, message, actionType, (data) => action(data), data);
    } else {
      this._snackbarService.show('labeqratetables', messageType, message, actionType);
    }
  }
  */

  // get snackBarIsOpen(): boolean {
  //   return false;
  //   // return (
  //   //   this._snackbarService.entry !== undefined &&
  //   //   this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
  //   // );
  // }
}
