/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectionStrategy, Component, EventEmitter, Inject, Input, NgZone, OnDestroy, OnInit, Output } from '@angular/core';
import { Observable, Subscription, of } from 'rxjs';
import { SystemState } from '../../models/system-state';
import { GlobalConstants } from '../../constants/global-constants';
import { ISelectSystemFacade, SELECT_SYSTEM_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/select-system-facade-interface';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';

@Component({
  selector: 'sysque-select-system',
  templateUrl: './select-system.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectSystemComponent implements OnInit, OnDestroy {
  
  @Input() systemInfo$: Observable<SystemInfo[]>;
  disabled = false;
  key = "name";
  showClearButton = false;
  placeholder = "System";
  isManageMode$: Observable<boolean>;
  width = "323px";
  height = "30px";
  className = "select-system-box"
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();
  isManageModeSubscription: Subscription;
  @Input()selectedSystem: string;
  systemState: SystemState;
  constructor(@Inject(SELECT_SYSTEM_FACADE_TOKEN) private selectSystemFacade: ISelectSystemFacade, private zone: NgZone) { }

  ngOnInit(): void {
    this.isManageMode$ = this.selectSystemFacade.selectManageMode();
    this.isManageModeSubscription = this.isManageMode$.subscribe((data) => {
      this.width = data ? "490px" : "323px";
    });
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
    this.systemState = this.selectSystemFacade.getSystemState();
    this.selectedSystem = this.systemState?.selectedSystem ?? "";
  }

  onValueChanged(e: any) {
    this.valueChanged.emit(e);
  }

  ngOnDestroy(): void {
    if (this.isManageModeSubscription) {
      this.isManageModeSubscription.unsubscribe();
    }
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  handleStorageEvent(event: StorageEvent) {
    if (event.key === GlobalConstants.SYSTEM_STATE) {
      const data = JSON.parse(event.newValue);
      console.log(`new system was selected: ${data.selectedSystem}`);
      if (this.selectedSystem !== data.selectedSystem) {
        this.selectedSystem = data.selectedSystem
      }
    }

    if (event.key === GlobalConstants.SYSTEM_INFO) {
      const data = JSON.parse(event.newValue);
      this.zone.run(() => {
        this.systemInfo$ = of(data);
      });
    }

    if (event.key === GlobalConstants.SYSTEM_CREATION_SUCCESS) {
      this.systemInfo$ = this.selectSystemFacade.selectSystemInfo();
    }
  }
}