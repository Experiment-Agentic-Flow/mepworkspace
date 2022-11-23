import { Component, OnInit, ViewChild, Input, Output, EventEmitter, OnDestroy, ElementRef } from '@angular/core';
import { formatDate } from '@angular/common';
import { LabEqDbDto, LabEqDbsFacade, LabEqDbService } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import {
  TextInputComponent,
  DropdownItem,
  BsSimpleModalComponent,
  SnackbarService,
  BaseModalData,
  SnackbarEntryActionType,
  BsComboBoxComponent,
  MoreKeys,
  TextInputLogic,
  TextInputLogicMode
} from '@hcworkspace/ecui/ui-common';
import { nameof, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { TypeId } from '@hcworkspace/ecui/shared/estimates/feature';

@Component({
  selector: 'twineworkspace-labeqdb-row',
  templateUrl: './labeqdb-row.component.html',
  styleUrls: ['./labeqdb-row.component.scss']
})
export class LabEqDbRowComponent { //implements OnInit {
  // @Input() labEqDb: LabEqDbDto;
  // @Input() id: string;
  // @Input() selectedId: string;
  // @Output() rowSelected = new EventEmitter<string>();
  // @Output() nameChanged = new EventEmitter<TrackableChangeUpdate>();
  // @Output() doubleClicked = new EventEmitter<string>();
  // @ViewChild('textInput') textInput: TextInputComponent;

  // nameLogic = new TextInputLogic();
  // nameMaxLength = LabEqDbDto.constraints.name.maxLength;

  // get isSelected() : boolean {
  //   return this.labEqDb.id == this.selectedId;
  // }

  // constructor () {
  // }

  // ngOnInit(): void {
  //   this.nameLogic.value = this.labEqDb.name;
  // }

  // saveOrUpdate() {
  //   //TODO
  //   const newName = this.nameLogic.value.trim();
  //   const newDate = new Date();

  //   let change = new TrackableChangeUpdate(this.labEqDb.id, this.labEqDb.id, TypeId.LabEqDatabase, nameof<LabEqDbDto>("name"), this.labEqDb.name, newName);
  //   change.addFieldChange("lastModified", this.labEqDb.lastModified, newDate);

  //   this.labEqDb.name = newName;
  //   this.labEqDb.lastModified = newDate;

  //   this.nameChanged.emit(change);
  // }

  // onFocus(event: Event) {
  //   this.rowSelected.emit(this.labEqDb.id);
  // }

  // onClick(event: MouseEvent) {
  //   this.rowSelected.emit(this.labEqDb.id);
  //   this.textInput.doFocus();
  //   event.stopPropagation();
  // }

  // onDoubleClick(event: MouseEvent) {
  //   this.doubleClicked.emit(this.labEqDb.id);
  //   event.stopPropagation();
  // }
}