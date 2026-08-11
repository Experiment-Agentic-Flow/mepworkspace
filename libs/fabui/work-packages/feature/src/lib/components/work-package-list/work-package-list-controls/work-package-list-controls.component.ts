import { Component, InputSignal, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModusWcButton, ModusWcIcon, ModusWcButtonGroup } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcText } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-work-package-list-controls',
  standalone: true,
  imports: [RouterModule, TranslocoModule, FabuiModusWcText, ModusWcButton, ModusWcIcon, ModusWcButtonGroup],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-package-list-controls.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./work-package-list-controls.component.scss'],
})
export class WorkPackageListControlsComponent {
  readonly viewMode: InputSignal<'table' | 'group'> = input<'table' | 'group'>('table');
  readonly showViewMode: InputSignal<boolean> = input(true);
  readonly searchTerm: InputSignal<string> = input('');

  readonly paginationLoaded: InputSignal<number> = input(0);
  readonly paginationTotal: InputSignal<number> = input(0);

  readonly viewModeChange = output<'table' | 'group'>();
  readonly searchTermChange = output<string>();
  readonly showColumnChooser = output<boolean>();
  readonly columnChooserActive = signal(false);

  onViewModeChange(mode: 'table' | 'group'): void {
    this.viewModeChange.emit(mode);
  }

  onSearchTermChange(value: string): void {
    this.searchTermChange.emit(value);
  }

  onToggleColumnChooser(): boolean {
    if (this.columnChooserActive()) {
      this.columnChooserActive.set(false);
      this.showColumnChooser.emit(false);
      return false;
    }
    this.columnChooserActive.set(true);
    this.showColumnChooser.emit(true);
    return true;
  }
}
