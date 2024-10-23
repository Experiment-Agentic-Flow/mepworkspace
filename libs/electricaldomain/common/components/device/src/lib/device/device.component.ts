import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { getDeviceName } from '../../../../../data-access/src/lib/common.functions';
import { CircuitProtectionDeviceType, DefaultRegulation, DeviceUseCase, ProtectiveDevice, Regulation } from '../../../../../data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { loader } from '../transloco.scope';

@Component({
  selector: 'mep-electricaldomain-device',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    TranslocoDirective,
  ],
  templateUrl: './device.component.html',
  styleUrl: './device.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
  ]
})
export class DeviceComponent implements OnInit {
  @Input({ required: true }) header: string = "<SPECIFYHEADER>";
  @Input({ required: true }) deviceType!: CircuitProtectionDeviceType;
  @Input({ required: true }) isDeviceMandatory!: boolean;
  @Input({ required: true }) device!: ProtectiveDevice | null;
  @Input({ required: false }) useCase: DeviceUseCase | null | undefined;
  @Input({ required: false }) ocpdHasRcd: boolean | undefined;
  @Input({ required: false }) ocpdHasAfdd: boolean | undefined;
  @Input({ required: false }) regulation: Regulation | undefined;

  @Output() addDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();
  @Output() removeDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();

  isDeviceAdded: boolean;

  projectId: string;
  ownerId: string;
  locationId: string;

  CircuitProtectionDeviceType = CircuitProtectionDeviceType;

  constructor(private router: Router, route: ActivatedRoute, private translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService) {

    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.ownerId = route.snapshot.paramMap.get('ownerId') ?? '';
    this.locationId = route.snapshot.paramMap.get('locationId') ?? '';
    this.isDeviceAdded = false;
  }

  ngOnInit(): void {
    this.isDeviceAdded = this.device !== null;
    if (this.regulation === undefined) {
      this.regulation = DefaultRegulation;
    }
  }

  showDevice(): boolean {
    return this.isDeviceMandatory !== undefined && this.device !== undefined;
  }

  switchClickOnOff(onOff: boolean): void {
    this.isDeviceAdded = onOff;

    if (onOff) {
      this.addDevice.emit(this.deviceType);
    }
    else {
      this.removeDevice.emit(this.deviceType);
    }
  }

  isCheckedOnOff(): boolean {
    if (this.isDeviceMandatory) {
      return true;
    }

    if (this.rcdCannotBeSelected() || this.afddCannotBeSelected()) {
      return false;
    }

    return this.isDeviceAdded;
  }

  isDisabledOnOff(): boolean {
    return this.isDeviceMandatory || this.rcdCannotBeSelected() || this.afddCannotBeSelected();
  }

  showDeviceDetails(): boolean {
    return this.isDeviceMandatory || (this.isDeviceAdded && !this.rcdCannotBeSelected() && !this.afddCannotBeSelected());
  }

  rcdCannotBeSelected(): boolean {
    return this.deviceType === CircuitProtectionDeviceType.AddOnRcd &&
      this.ocpdHasRcd !== undefined && this.ocpdHasRcd;
  }

  afddCannotBeSelected(): boolean {
    return this.deviceType === CircuitProtectionDeviceType.AddOnAfdd &&
      this.ocpdHasAfdd !== undefined && this.ocpdHasAfdd;
  }

  getDeviceName(): string {
    return getDeviceName(this.device, this.translocoService.translate("common.device.auto"));
  }

  changeDevice(): void {
    this.navigationService.deviceType = this.deviceType;
    this.navigationService.deviceUseCase = this.useCase === undefined ? null : this.useCase;
    this.router.navigate(['/pd/selector'], { queryParams: { reg: this.regulation } });
    this.navigationService.selectedDevice = this.device;
  }
}