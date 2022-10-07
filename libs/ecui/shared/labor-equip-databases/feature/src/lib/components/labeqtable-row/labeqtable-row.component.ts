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
  selector: 'twineworkspace-table-row',
  templateUrl: './labeqtable-row.component.html',
  styleUrls: ['./labeqtable-row.component.scss']
})
export class LabEqTableRowComponent implements OnInit {
  @Input() item: Object;
  @Input() id: string;
  @Input() selectedId: string;
  @Output() rowSelected = new EventEmitter<string>();
  @Output() doubleClicked = new EventEmitter<string>();

  get isSelected() : boolean {
    return this.item["id"] == this.selectedId;
  }

  constructor () {
  }

  ngOnInit(): void {
  }

  onFocus(event: Event) {
    this.rowSelected.emit(this.item["id"]);
  }

  onClick(event: MouseEvent) {
    this.rowSelected.emit(this.item["id"]);
    event.stopPropagation();
  }

  onDoubleClick(event: MouseEvent) {
    this.doubleClicked.emit(this.item["id"]);
    event.stopPropagation();
  }
}