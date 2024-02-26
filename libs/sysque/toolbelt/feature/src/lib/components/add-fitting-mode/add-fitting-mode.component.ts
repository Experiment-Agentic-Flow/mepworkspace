/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
@Component({
  selector: 'sysque-add-fitting-mode',
  templateUrl: './add-fitting-mode.component.html',
  styleUrls: ['./add-fitting-mode.component.scss'],
})
export class AddFittingModeComponent implements OnInit, OnDestroy{
  warningMessage: string = '';
  alertType = AlertType.Warning;
  @Input() isManageMode: boolean = false;
  @Output() notifyDoneClick: EventEmitter<void> = new EventEmitter();

  constructor(private cdr: ChangeDetectorRef){}

  ngOnInit(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  handleStorageEvent(event: StorageEvent): void {
    if (event.key != GlobalConstants.ADD_TO_SYSTEM_ALERT) {
      return;
    }

    if (event.newValue === '') {
      return;
    }
    
    this.warningMessage = JSON.parse(event.newValue);
    this.cdr.detectChanges();
  }

  onDismissClick() {
    this.warningMessage = '';
  }

  onDoneClick() {
    this.notifyDoneClick.emit();
  }
}
