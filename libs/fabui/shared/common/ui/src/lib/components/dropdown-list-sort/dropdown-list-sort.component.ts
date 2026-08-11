import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { ModusWcIcon, ModusWcDropdownMenu, ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';

export type FabuiSortDirection = 'asc' | 'desc';

export interface IFabuiSortField {
  key: string;
  label: string;
}

export interface IFabuiSortStateItem {
  key: string;
  direction: FabuiSortDirection;
}

@Component({
  selector: 'fabui-dropdown-list-sort',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoModule, ModusWcIcon, ModusWcDropdownMenu, ModusWcButton],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './dropdown-list-sort.component.html',
  styleUrls: ['./dropdown-list-sort.component.scss'],
})
export class FabuiDropdownListSortComponent {
  readonly fields = input<IFabuiSortField[]>([]);
  readonly state = input<IFabuiSortStateItem[] | null | undefined>([]);
  readonly stateChange = output<IFabuiSortStateItem[]>();

  private readonly selectedState = signal<Map<string, FabuiSortDirection>>(new Map());

  constructor() {
    effect(() => {
      this.syncSelectionFromInput();
    });
  }

  onDirectionSelect(fieldKey: string, direction: FabuiSortDirection): void {
    if (!this.hasField(fieldKey)) {
      return;
    }

    const currentState = this.selectedState();
    const activeDirection = currentState.get(fieldKey);
    if (activeDirection === direction) {
      const nextState = new Map(currentState);
      nextState.delete(fieldKey);
      this.selectedState.set(nextState);
      this.stateChange.emit(this.buildState());
      return;
    }

    const nextState = new Map(currentState);
    nextState.set(fieldKey, direction);
    this.selectedState.set(nextState);
    this.stateChange.emit(this.buildState());
  }

  isActive(fieldKey: string, direction: FabuiSortDirection): boolean {
    return this.selectedState().get(fieldKey) === direction;
  }

  private hasField(fieldKey: string): boolean {
    for (const field of this.fields()) {
      if (field.key === fieldKey) {
        return true;
      }
    }

    return false;
  }

  private syncSelectionFromInput(): void {
    const fieldsByKey = new Set<string>();
    for (const field of this.fields()) {
      fieldsByKey.add(field.key);
    }

    const nextState = new Map<string, FabuiSortDirection>();

    for (const item of this.state() ?? []) {
      if (!fieldsByKey.has(item.key)) {
        continue;
      }

      nextState.set(item.key, item.direction);
    }

    this.selectedState.set(nextState);
  }

  private buildState(): IFabuiSortStateItem[] {
    const currentState = this.selectedState();
    const nextState: IFabuiSortStateItem[] = [];

    for (const field of this.fields()) {
      if (!currentState.has(field.key)) {
        continue;
      }

      nextState.push({
        key: field.key,
        direction: currentState.get(field.key) as FabuiSortDirection,
      });
    }

    return nextState;
  }
}
