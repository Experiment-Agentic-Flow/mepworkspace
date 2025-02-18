import { Component, OnInit, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { SelectionOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { CableEntity, CableConfig } from "../../../../../data-access/src/lib/+state/cable.models";
import { setConfiguration } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
	selector: 'mep-cable-configuration',
  templateUrl: './cable-configuration.component.html',
  styleUrls: ['./cable-configuration.component.scss'],
  standalone: false
})
export class CableConfigurationComponent implements OnInit {
  constructor(private readonly store: Store<CableEntity>) { }

  @Input() configuration: CableConfig | undefined;
  @Input() configurationOptions: SelectionOptions<CableConfig> | undefined;

  ngOnInit(): void {
    Promise.resolve().then(() => {
      if (this.configurationOptions !== undefined && this.configurationOptions.available && this.configurationOptions.availableOptions !== undefined &&
        !this.isConfigurationPresentInConfigurationOptions()) {
        this.setConfigurationToTheFirstOptionInConfigurationOptions();
      }
    })
  }

  onUpdateConfiguration(): void {
    console.log("Entered the \"onUpdateConfiguration\" function");

    console.log("Called the \"setConfiguration\" action");
    this.store.dispatch(setConfiguration({ configuration: this.configuration! }));
  }

  isConfigurationPresentInConfigurationOptions(): boolean {
    return this.configurationOptions!.availableOptions.some(configurationOption => configurationOption.value === this.configuration);
  }

  setConfigurationToTheFirstOptionInConfigurationOptions(): void {
    let firstOptionInConfigurationOptions = this.configurationOptions!.availableOptions[0].value;

    console.log("Called the \"setConfiguration\" action");
    this.store.dispatch(setConfiguration({ configuration: firstOptionInConfigurationOptions! }));
  }
}