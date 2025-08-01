import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { ElectricalConnectionType, SelectionOption } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { TranslocoDirective, provideTranslocoScope } from '@jsverse/transloco';
import { componentSpecificLoader } from '../../../../transloco.scope';

@Component({
    selector: 'mep-electricaldomain-connection-type',
    imports: [CommonModule, MatChipsModule, TranslocoDirective],
    templateUrl: './connection-type.component.html',
    styleUrl: './connection-type.component.scss',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    providers: [
        provideTranslocoScope({
            scope: 'common',
            loader: componentSpecificLoader,
        }),
    ]
})
export class ConnectionTypeComponent {

  @Input({ required: true }) connectionType!: ElectricalConnectionType;
  @Input({ required: true }) connectionTypeOptions!: Array<SelectionOption<ElectricalConnectionType>>;
  @Input() isInputEnabledValue: boolean | undefined;

  @Output() outConnectionType: EventEmitter<ElectricalConnectionType> = new EventEmitter<ElectricalConnectionType>();

  onClickConnectionType(connectionType: ElectricalConnectionType): void {
    this.outConnectionType.emit(connectionType);
  }
  
  get isInputEnabled(): boolean {
    return this.isInputEnabledValue !== undefined ? this.isInputEnabledValue : true;
  }
}
