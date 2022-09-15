import { Component, OnInit, ViewChild, OnDestroy, ElementRef, Input } from '@angular/core';
import { LabEqDbsFacade } from '@hcworkspace/ecui/labor-equip-databases/data-access';
import { LabEqDbDto, LabEqDbService } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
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
  BsComponentModalComponent
} from '@hcworkspace/ecui/ui-common';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'twineworkspace-labeqdb-table',
  templateUrl: './labeqdb.component.html',
  styleUrls: ['./labeqdb.component.scss']
})
export class LabEqDbTableComponent implements OnInit {
  @ViewChild('newLabEqDbModal') newLabEqDbModal: BsComponentModalComponent;

  allLabEqDbs: LabEqDbDto[];
  selectedLabEqDbId: string;
  databasesLoaded = false;
  unsubscribe = new Subject<void>();
  nameMaxLength = LabEqDbDto.constraints.name.maxLength;
  
  constructor(
    public LabEqDbService: LabEqDbService,
    public LabEqDbfacade: LabEqDbsFacade,
    private readonly _snackbarService: SnackbarService,
    private navigationFacade: NavigationFacade,
    private translation: TranslocoService
  ) {  }

  ngOnInit() {

    //TODO: load allLabEqDbs
    this.allLabEqDbs = [];
    this.databasesLoaded = true;

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.translation.translate('labeqdb.title');
      });
  }

  onSelectRow(id: string) {
    this.selectedLabEqDbId = id;
  }

  isLabEqDbNameUnique(name: string): boolean {
    const found = this.allLabEqDbs.find(db => db.name === name);
    return found === undefined;
  }

  addLabEqDb(name: string): string {
    if (!name)
      return "Name must not be blank";
    
    if (! this.isLabEqDbNameUnique(name))
      return "Name must be unique";
    
    const db = new LabEqDbDto();
    db.id = Guid.create().toString();
    db.name = name;
    db.lastModified = new Date();
    this.allLabEqDbs.push(db);
    this.selectedLabEqDbId = db.id;

    //TODO: save it in the db

    return "";
  }

  onChanged(change: TrackableChangeUpdate) {
    const toValues = change.toValues;
    Object.keys(change.toValues).forEach(key => {
        //TODO: update the record
        const value = change.toValues[key];
    });
  }

  editSelectedLabEqDb() {
    //TODO: navigate to the selected labeqdb's tables page
  }

  deleteSelectedLabEqDb() {
    //TODO: delete the selected labeqdb
    this.allLabEqDbs.findAndRemove(db => db.id === this.selectedLabEqDbId);
  }

  duplicateSelectedLabEqDb() {
    //TODO: duplicate the selected labeqdb
  }

  private blankOutNewLabEqDbName() {
    const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
    if (input) {
      input.value = "";
    }
  }

  private setNewLabEqDbError(error: string) {
    const div = document.getElementById("new-labeqdb-name-input-error") as HTMLElement;
    if (div) {
      if (error)
        div.style.backgroundColor = "white";
      else
        div.style.backgroundColor = "transparent";

      div.innerText = error;
    }
  }

  onNewLabEqDbOK() {
    const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
    if (input) {
      const error = this.addLabEqDb(input.value);
      if (error) {
        this.setNewLabEqDbError(error);
      } else {
        this.setNewLabEqDbError("");
        this.blankOutNewLabEqDbName();
        this.newLabEqDbModal.hide();
      }
    }
  }

  onNewLabEqDbCancel() {
    this.blankOutNewLabEqDbName();
    this.setNewLabEqDbError("");
    this.newLabEqDbModal.hide();
  }

  get newLabEqDbModalStyle(): { [key: string]: string } {
    let width = 600;
    let height = 200;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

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
      this._snackbarService.show('labeqdbs', messageType, message, actionType, (data) => action(data), data);
    } else {
      this._snackbarService.show('labeqdbs', messageType, message, actionType);
    }
  }
  */

  get snackBarIsOpen(): boolean {
    return false;
    // return (
    //   this._snackbarService.entry !== undefined &&
    //   this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
    // );
  }
}
