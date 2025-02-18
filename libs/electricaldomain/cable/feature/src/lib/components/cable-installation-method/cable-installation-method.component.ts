import { Component, OnInit, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, InstallationMethod, InstallationMethodOptions, InstallationMethodSelectionOption } from "../../../../../data-access/src/lib/+state/cable.models";
import { setInstallationMethod } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
	selector: 'mep-cable-installation-method',
  templateUrl: './cable-installation-method.component.html',
  styleUrls: ['./cable-installation-method.component.scss', '../cable/cable.component.scss'],
  standalone: false
})
export class CableInstallationMethodComponent implements OnInit {
  constructor(private readonly store: Store<CableEntity>) {}

  @Input() installationMethod: InstallationMethod  | undefined;
  @Input() installationMethodOptions: InstallationMethodOptions | undefined;

  ngOnInit(): void {
    Promise.resolve().then( () => {
      if(!this.isInstallationMethodPresentInInstallationMethodOptions()){
        this.setInstallationMethodToTheFirstOptionInInstallationMethodOptions();
      }
    })
  }

  showInstallationMethodForm(): boolean {
      return this.installationMethod !== undefined && 
        this.installationMethodOptions !== undefined && this.installationMethodOptions.id !== undefined && 
        this.installationMethodOptions.id.availableOptions !== undefined &&
        this.installationMethodOptions.id.availableOptions.length >= 1;
  }

  onUpdateInstallationMethod(): void {
    console.log("Entered the \"onUpdateInstallationMethod\" function");

    console.log("Called the \"setInstallationMethod\" action");
    this.store.dispatch(setInstallationMethod({installationMethod: this.installationMethod!}));
  }

  isInstallationMethodPresentInInstallationMethodOptions(): boolean {
    return this.installationMethodOptions!.id.availableOptions.some(installationMethodSelectionOption => installationMethodSelectionOption.value === this.installationMethod!.id);
  }

  setInstallationMethodToTheFirstOptionInInstallationMethodOptions(): void {
    let firstOptionInInstallationMethodOptions = {
      id: this.installationMethodOptions!.id.availableOptions[0].value
    } as InstallationMethod;

    console.log("Called the \"setInstallationMethod\" action");
    this.store.dispatch(setInstallationMethod({installationMethod: firstOptionInInstallationMethodOptions!}));
  }

  // The Installation Method Select Title, acts as a Tooltip.
  installationMethodSelectTitle(): string {
    var selectedInstallationMethodOption = this.getSelectedInstallationMethodOption();

    return selectedInstallationMethodOption !== undefined ? selectedInstallationMethodOption.description : "";
  }

  getSelectedInstallationMethodOption(): InstallationMethodSelectionOption | undefined {
    return this.installationMethodOptions!.id.availableOptions.find(installationMethodSelectionOption => installationMethodSelectionOption.value === this.installationMethod!.id);
  }
}
