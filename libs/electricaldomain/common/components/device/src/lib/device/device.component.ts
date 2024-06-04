import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { ProtectiveDevice } from '../../../../../data-access/src/lib/common.models';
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
export class DeviceComponent {
  @Input({ required: true }) header: string = "<SPECIFYHEADER>";
  @Input({ required: true }) idPrefix: string = "<SPECIFYIDPREFIX>";
  @Input({ required: true }) translocoService!: TranslocoService;
  @Input({ required: true }) isDeviceMandatory!: boolean;
  @Input({ required: true }) device!: ProtectiveDevice | null;

  isDeviceAdded: boolean;

  constructor() {
    this.isDeviceAdded = false;
  }

  showDevice(): boolean {
    return this.isDeviceMandatory !== undefined && this.device !== undefined;
  }

  switchClickOnOff(onOff: boolean): void {
    this.isDeviceAdded = onOff;
  }

  isCheckedOnOff(): boolean {
    return this.isDeviceMandatory || this.isDeviceAdded;
  }

  isDisabledOnOff(): boolean {
    return this.isDeviceMandatory;
  }

  getDeviceName(): string {
    if (this.device == null) {
      return "";
    }

    let pdName = "";
    let manufacturerIsNull = this.device.manufacturer === null;
    let familyIsNull = this.device.family === null;
    let typeIsNull = this.device.type === null;
    let protectionIsNull = this.device.protection === null;

    if (!manufacturerIsNull) {
      pdName += this.device.manufacturer;
    }

    if (!familyIsNull) {
      if (!manufacturerIsNull) {
        pdName += " ";
      }

      pdName += this.device.family;
    }

    if (!typeIsNull) {
      if (!familyIsNull) {
        pdName += " ";
      }

      pdName += this.device.type;
    }

    if (!protectionIsNull) {
      if (!typeIsNull) {
        pdName += " ";
      }

      pdName += this.device.protection;
    }

    if (!protectionIsNull) {
      pdName += " ";
    }

    pdName += this.device.isAutoRating
      ? this.translocoService.translate("common.device.autoRating")
      : (this.device.rating + " A");

    return pdName;
  }

  changeDevice(): void {
    console.log("Change device action.")
  }
}
