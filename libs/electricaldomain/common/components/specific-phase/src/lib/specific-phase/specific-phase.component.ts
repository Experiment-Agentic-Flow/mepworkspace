import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, Output, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { SelectionOption, SpecificPhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { TranslocoDirective, provideTranslocoScope } from '@jsverse/transloco';
import { componentSpecificLoader } from 'libs/electricaldomain/common/components/transloco.scope';

@Component({
    selector: 'mep-electricaldomain-specific-phase',
    imports: [CommonModule, MatChipsModule, TranslocoDirective],
    templateUrl: './specific-phase.component.html',
    styleUrl: './specific-phase.component.scss',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    providers: [
        provideTranslocoScope({
            scope: 'common',
            loader: componentSpecificLoader,
        }),
    ]
})
export class SpecificPhaseComponent {
  @Input({ required: true }) specificPhase!: SpecificPhase;
  @Input({ required: true }) specificPhaseOptions!: Array<SelectionOption<SpecificPhase>>;
  @Input() isInputEnabledValue: boolean | undefined;

  @Output() outSpecificPhase: EventEmitter<SpecificPhase> = new EventEmitter<SpecificPhase>();

  onClickSpecificPhase(specificPhase: SpecificPhase): void {
    this.outSpecificPhase.emit(specificPhase);
  }

  get isInputEnabled(): boolean {
    return this.isInputEnabledValue != undefined ? this.isInputEnabledValue : true;
  }
}
