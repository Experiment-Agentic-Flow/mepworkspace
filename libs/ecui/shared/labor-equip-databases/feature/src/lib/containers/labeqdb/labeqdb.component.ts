import { Component, OnInit, ViewChild, OnDestroy, ElementRef, Input } from '@angular/core';
import { LabEqDbDto, LabEqDbService, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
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
  selector: 'twineworkspace-labeqdb-table',
  templateUrl: './labeqdb.component.html',
  styleUrls: ['./labeqdb.component.scss']
})
export class LabEqDbTableComponent implements OnInit {
  @ViewChild('newLabEqDbModal') newLabEqDbModal: BsComponentModalComponent;
  @ViewChild('findTextInput') findTextInput: TextInputComponent;

  allLabEqDbs: LabEqDbDto[] = [];
  selectedLabEqDbId: string;
  databasesLoaded = false;
  unsubscribe = new Subject<void>();
  nameMaxLength = LabEqDbDto.constraints.name.maxLength;
  featureRateTablesAndCrews = false;
  showFind = false;
  findLogic = new TextInputLogic();
  matchCase = false;
  matchWholeWord = false;
  
  constructor(
    //public labEqDbService: LabEqDbService,
    public labEqDbFacade: LabEqDbsFacade,
    private readonly _snackbarService: SnackbarService,
    private navigationFacade: NavigationFacade,
    private translation: TranslocoService,
    private licenseFacade: LicenseFacade,
    private readonly router: Router)
  {
    // do this first
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (flagLoaded && data != undefined) {
            this.featureRateTablesAndCrews = data.Twine_LaborRate ?? false;
          }
        });
      });
    }
  }

  ngOnInit() {

    // if (this.findTextInput) {
    //   this.findTextInput.textInput = this.findLogic;
    // }

    //TODO: load allLabEqDbs
    //this.allLabEqDbs = [];
    this.databasesLoaded = true;

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.translation.translate('labeqdb.title');
      });
  }

  toggleFind() {
    this.showFind = !this.showFind;
    if (this.showFind) {
      setTimeout(() => {
        this.findTextInput.doFocus();
      }, 1);
    }
  }

  onSelectRow(id: string) {
    this.selectedLabEqDbId = id;
  }

  onDoubleClickRow(id: string) {
    this.selectedLabEqDbId = id;
    this.editSelectedLabEqDb();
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
    
    if (name.length > this.nameMaxLength)
      return "Name must be " + this.nameMaxLength + " characters or less";
    
    const db = new LabEqDbDto();
    db.id = Guid.create().toString();
    db.name = name;
    db.lastModified = new Date();
    this.allLabEqDbs.push(db);
    this.selectedLabEqDbId = db.id;

    //TODO: save it in the db

    return "";
  }

  // buttonBarKeyDown(event: KeyboardEvent) {
  //   if (event.key == ' ')
  //     event.preventDefault();
  //   // event.stopPropagation();
  // }

  // buttonBarKeyUp(event: KeyboardEvent) {
  //   if (event.key == ' ')
  //     event.preventDefault();
  //   // event.stopPropagation();
  // }

  onNewLabEqCloseKeyDown(event) {
    switch (event.key) {
      case "Enter":
      case " ":
        this.onNewLabEqDbCancel();
        break;
    }
  }

  onNewLabEqNameKeyDown(event) {
    switch (event.key) {
      case "Enter":
        this.onNewLabEqDbOK();
        break;

      case "Escape":
        this.onNewLabEqDbCancel();
        break;
    }
  }

  onRenameLabEq(change: TrackableChangeUpdate) {
    const labEq = this.allLabEqDbs.find(db => db.id === change.idOfRecord);

    const toValues = change.toValues;
    Object.keys(change.toValues).forEach(key => {
        //TODO: update the record
        const value = change.toValues[key];
    });
  }

  onClick() {
    this.selectedLabEqDbId = undefined;
  }

  findTextIn(findIn: string, text: string): boolean {
    if (!this.matchCase && !this.matchWholeWord) {
      text = text.toLowerCase();
      return findIn.toLowerCase().includes(text);
    }
    else if (this.matchCase && !this.matchWholeWord) {
      return findIn.includes(text);
    }
    else if (this.matchWholeWord) {
      if (! this.matchCase) {
        findIn = findIn.toLowerCase();
        text = text.toLowerCase();
      }

      const ixFind = findIn.indexOf(text);
      if (ixFind < 0)
        return false;

      if ((ixFind === 0 || !findIn[ixFind - 1].isAlphaNumeric())
          && (ixFind + text.length === findIn.length || !findIn[ixFind + text.length].isAlphaNumeric())) {
            return true;
      }
    }

    return false;
  }

  doFindPrevious(text: string) {
    if (!text || !this.allLabEqDbs || !this.allLabEqDbs.length) {
      return;
    }

    if (!this.selectedLabEqDbId)
      this.selectedLabEqDbId = this.allLabEqDbs.last().id;

    //find the current selection
    let index = this.allLabEqDbs.findIndex(db => db.id == this.selectedLabEqDbId)
    let start = index;
    let found = false;

    //search from start to beginning
    --index;
    while (index >= 0) {
      if (this.findTextIn(this.allLabEqDbs[index].name, text)) {
        found = true;
        break;
      }

      --index;
    }

    if (! found) {
      //search from the end back to start
      index = this.allLabEqDbs.length - 1;
      while (index >= start) {
        if (this.findTextIn(this.allLabEqDbs[index].name, text)) {
          found = true;
          break;
        }
  
        --index;
      }
    }

    if (found) {
      this.selectedLabEqDbId = this.allLabEqDbs[index].id;
    }
  }

  doFindNext(text: string) {
    if (!text || !this.allLabEqDbs || !this.allLabEqDbs.length) {
      return;
    }

    if (!this.selectedLabEqDbId)
      this.selectedLabEqDbId = this.allLabEqDbs[0].id;

    //find the current selection
    let index = this.allLabEqDbs.findIndex(db => db.id == this.selectedLabEqDbId)
    let start = index;
    let found = false;

    //search from start to the end
    ++index;
    while (index < this.allLabEqDbs.length) {
      if (this.findTextIn(this.allLabEqDbs[index].name, text)) {
        found = true;
        break;
      }

      ++index;
    }

    if (! found) {
      //search from 0 back to start
      index = 0;
      while (index <= start) {
        if (this.findTextIn(this.allLabEqDbs[index].name, text)) {
          found = true;
          break;
        }
  
        ++index;
      }
    }

    if (found) {
      this.selectedLabEqDbId = this.allLabEqDbs[index].id;
    }
  }

  findTextOnKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case "F3":
      case "Enter":
        if (event.shiftKey)
          this.doFindPrevious(this.findLogic.value);
        else
          this.doFindNext(this.findLogic.value);
        break;
      }
  }

  onFindPrevious() {
    this.doFindPrevious(this.findLogic.value);
  }

  onFindNext() {
    this.doFindNext(this.findLogic.value);
  }

  onmatchcaseClick() {
    this.matchCase = !this.matchCase;
  }

  onmatchwholewordClick() {
    this.matchWholeWord = !this.matchWholeWord;
  }

  get haveAnyDatabases() {
    return this.allLabEqDbs && this.allLabEqDbs.length;
  }

  duplicateSelectedLabEqDb() {
    //TODO: duplicate the selected labeqdb
  }

  deleteSelectedLabEqDb() {
    //TODO: delete the selected labeqdb
    if (this.selectedLabEqDbId) {
      const index = this.allLabEqDbs.findIndex(db => db.id === this.selectedLabEqDbId);
      this.allLabEqDbs.findAndRemove(db => db.id === this.selectedLabEqDbId);
      if (index < this.allLabEqDbs.length) {
        this.selectedLabEqDbId = this.allLabEqDbs[index].id;
      } else if (this.allLabEqDbs.length) {
        this.selectedLabEqDbId = this.allLabEqDbs.last().id;
      } else {
        this.selectedLabEqDbId = undefined;
      }
    }
  }
  
  editSelectedLabEqDb() {
    if (this.selectedLabEqDbId)
      this.router.navigate(['labor/tables', this.selectedLabEqDbId]);
  }

  private blankOutNewLabEqDbName() {
    const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
    if (input) {
      input.value = "";
    }
  }

  private setNewLabEqDbError(error: string) {
    const div = document.getElementById("new-labeqdb-name-input-error") as HTMLElement;
    const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;

    if (div) {
      if (error) {
        div.style.backgroundColor = "white";
      }
      else {
        div.style.backgroundColor = "transparent";
      }

      div.innerText = error;
    }

    if (input) {
      if (error) {
        input.style.borderBottomColor = "red";
      }
      else {
        input.style.borderBottomColor = "#009AD9";
      }
    }
  }

  onShowCreateModal() {
    this.newLabEqDbModal.show();
    const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
    if (input)
      input.focus();
  }

  onChangeNewLabEqDbName() {
    const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
    let error = "";
    if (input) {
      const name = input.value.trim();
      const unique = this.isLabEqDbNameUnique(name);
      if (! unique) {
        error = "Name must be unique";
      }
      else if (name.length > this.nameMaxLength) {
        error = "Name must be " + this.nameMaxLength + " characters or less";
      }
    }

    this.setNewLabEqDbError(error);
  }

  onNewLabEqDbOK() {
    const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
    if (input) {
      const error = this.addLabEqDb(input.value.trim());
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
