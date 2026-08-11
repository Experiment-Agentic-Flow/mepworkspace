import { Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CableFacade,
  InstallationMethod,
  InstallationMethodOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'mep-cable-installation-method-ui',
  imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-installation-method.ui.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cable-installation-method.ui.scss'],
})
export class CableInstallationMethodUi {
  instMethod$: Observable<InstallationMethod | undefined>;
  instMethodOpts$: Observable<InstallationMethodOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.instMethod$ = cableFacade.installMethod$;
    this.instMethodOpts$ = cableFacade.fetchedInstallationMethodOptions$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onUpdateInstMethod(event: MatSelectChange, instMethod: InstallationMethod): void {
    instMethod.id = event.value;
    this.cableFacade.instMethodUpdated(instMethod);
  }
}
