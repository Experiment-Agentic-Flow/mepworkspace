/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Observable, Subject, Subscription, of, takeUntil } from 'rxjs';
import { SystemState } from '../../models/system-state';
import { GlobalConstants } from '../../constants/global-constants';
import {
  ISelectSystemFacade,
  SELECT_SYSTEM_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/select-system-facade-interface';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { ProcessingService } from '../../../../../utils/src/lib/sysque-processing/sysque-processing.service';

@Component({
  selector: 'sysque-select-system',
  templateUrl: './select-system.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectSystemComponent implements OnInit, OnDestroy {
  @Input() systemInfo$: Observable<SystemInfo[]> = of([]);
  @Input() selectedSystem: string;
  @Input() panelName: string;
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  public systemList: SystemInfo[] = [];

  disabled = false;
  key = 'name';
  showClearButton = false;
  placeholder = 'System';
  isManageMode$: Observable<boolean>;
  width = '323px';
  height = '30px';
  className = 'select-system-box';
  isManageModeSubscription: Subscription;
  systemState: SystemState;
  private readonly closed$ = new Subject<void>();

  constructor(
    @Inject(SELECT_SYSTEM_FACADE_TOKEN) private selectSystemFacade: ISelectSystemFacade,
    private cd: ChangeDetectorRef, private proccessingService: ProcessingService,
  ) {}

  public ngOnInit(): void {
    this.isManageMode$ = this.selectSystemFacade.selectManageMode();
    this.isManageModeSubscription = this.isManageMode$.subscribe((data) => {
      this.width = data ? '490px' : '323px';
    });

    window.addEventListener('storage', this.handleStorageEvent.bind(this));
    this.systemState = this.selectSystemFacade.getSystemState();
    this.selectedSystem = this.systemState?.selectedSystem ?? '';
    this.setWidth();
    this.proccessingService.systemsInfo$.pipe(takeUntil(this.closed$)).subscribe((value) => {
      this.systemList = value;
      this.cd.detectChanges();
    });
  }

  public ngOnDestroy(): void {
    if (this.isManageModeSubscription) {
      this.isManageModeSubscription.unsubscribe();
    }
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }

  public setWidth(): void {
    switch (this.panelName) {
      case 'addFittingPanel':
        this.width = '323px';
        break;
      case 'manageModePanel':
        this.width = '490px';
        break;
      case 'systemPanel':
        this.width = '-webkit-fill-available';
        break;
      default:
        this.width = '323px';
        break;
    }
  }

  public onValueChanged(e: any): void {
    this.valueChanged.emit(e);
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.key === GlobalConstants.SYSTEM_STATE) {
      const data = JSON.parse(event.newValue);
      console.log(`new system was selected: ${data.selectedSystem}`);
      if (this.selectedSystem !== data.selectedSystem) {
        this.selectedSystem = data.selectedSystem;
      }
    }

    if (event.key === GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY) {
      const data = JSON.parse(event.newValue);
      this.systemList = data.systemList;
      this.cd.detectChanges();
    }

    if (event.key === GlobalConstants.SYSTEM_CREATION_SUCCESS) {
      this.systemInfo$ = this.selectSystemFacade.selectSystemInfo();
    }
  }
}
