import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'mep-autocount-enable-ai',
  imports: [SharedUserInterfaceToggleButtonModule, IconButtonComponent, TranslocoPipe],
  template: `
    <details #detailsEl>
      <summary>
        <label (click)="$event.preventDefault(); toggleSetting()">
          <mep-toggle-button id="addMissedSymbolsToggle" [value]="autocountAiEnabled()" />
          <span>{{ 'autoCount.enableAiAutoCount' | transloco }}</span>
          <span class="beta-badge">{{ 'autoCount.beta' | transloco }}</span>
        </label>

        <mep-icon-button
          class="info-icon"
          [icon]="{ modusIcon: 'info_outlined' }"
          [size]="24"
          dataTestId="autocount-enable-ai-info-icon"
          (click)="detailsEl.open = true"
        />
        <mep-icon-button
          class="collapse-icon"
          [icon]="{ modusIcon: 'expand_more' }"
          [size]="24"
          dataTestId="autocount-enable-ai-collapse-icon"
          (click)="detailsEl.open = false"
        />
      </summary>

      <p [innerHtml]="'autoCount.testOutAiAutoCount' | transloco"></p>

      <small>
        <span>*</span>
        <span>{{ 'autoCount.thisFeatureIsStillInBeta' | transloco }}</span>
      </small>
    </details>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './autocount-enable-ai.component.scss',
})
export class AutoCountEnableAiComponent {
  private readonly autoCountFacade = inject(AutocountFacade);

  readonly autocountAiEnabled = this.autoCountFacade.autocountAiEnabled;

  toggleSetting() {
    this.autoCountFacade.autocountAiToggleSetting.update((value) => !value);
  }
}
