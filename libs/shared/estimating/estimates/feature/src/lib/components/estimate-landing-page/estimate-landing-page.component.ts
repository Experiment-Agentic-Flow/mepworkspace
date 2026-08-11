import { Component, computed, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { MepTileComponent } from '@hcworkspace/shared/user-interface/mep-tile';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-estimate-landing-page',
  templateUrl: './estimate-landing-page.component.html',
  styleUrls: ['./estimate-landing-page.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MepTileComponent, FormsModule, TranslocoDirective],
})
export class EstimateLandingPageComponent {
  private selectedEstimate = this.estimatesApi.selectedEstimate;
  private hasDesignationsPermission = this.featureFlagsApi.getFlagStatus('TruEst_Designations');

  estimateName = computed(() => this.selectedEstimate()?.name || '');

  constructor(
    private readonly estimatesApi: EstimatesApi,
    private readonly router: Router,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  tiles = computed(() => {
    const baseTiles = [
      {
        icon: '/assets/images/menu/icon-drawings.svg',
        titleKey: 'estimateLandingPage.tiles.drawings.title',
        descriptionKey: 'estimateLandingPage.tiles.drawings.description',
        subDescriptionsKeys: [
          'estimateLandingPage.tiles.drawings.subDescriptions.uploadPdf',
          'estimateLandingPage.tiles.drawings.subDescriptions.versionTracking',
        ],
        buttonTextKey: 'estimateLandingPage.tiles.drawings.buttonText',
        action: () => this.onAddDrawings(),
      },
      {
        icon: '/assets/estimation/images/wbs-outline.svg',
        titleKey: 'estimateLandingPage.tiles.workBreakdowns.title',
        descriptionKey: 'estimateLandingPage.tiles.workBreakdowns.description',
        subDescriptionsKeys: [
          'estimateLandingPage.tiles.workBreakdowns.subDescriptions.createStructure',
          'estimateLandingPage.tiles.workBreakdowns.subDescriptions.phaseTracking',
        ],
        buttonTextKey: 'estimateLandingPage.tiles.workBreakdowns.buttonText',
        action: () => this.onSetupWorkBreakdowns(),
      },
    ];

    if (this.hasDesignationsPermission()) {
      baseTiles.push({
        icon: '/assets/images/icon-designations_20.svg',
        titleKey: 'estimateLandingPage.tiles.designations.title',
        descriptionKey: 'estimateLandingPage.tiles.designations.description',
        subDescriptionsKeys: [
          'estimateLandingPage.tiles.designations.subDescriptions.detectFromSchedules',
          'estimateLandingPage.tiles.designations.subDescriptions.updatePrices',
        ],
        buttonTextKey: 'estimateLandingPage.tiles.designations.buttonText',
        action: () => this.onCreateDesignation(),
      });
    }

    baseTiles.push({
      icon: '/assets/images/menu/icon-takeoff.svg',
      titleKey: 'estimateLandingPage.tiles.takeoff.title',
      descriptionKey: 'estimateLandingPage.tiles.takeoff.description',
      subDescriptionsKeys: [
        'estimateLandingPage.tiles.takeoff.subDescriptions.materialDatabase',
        'estimateLandingPage.tiles.takeoff.subDescriptions.countObjects',
      ],
      buttonTextKey: 'estimateLandingPage.tiles.takeoff.buttonText',
      action: () => this.onPerformTakeoff(),
    });

    return baseTiles;
  });

  translateKeys(keys: string[], translateFn: (key: string) => string): string[] {
    return keys.map((key) => translateFn(key));
  }

  onAddDrawings(): void {
    this.router.navigate(['/drawings']);
  }

  onSetupWorkBreakdowns(): void {
    const estimate = this.selectedEstimate();
    if (estimate?.version === 2) {
      this.router.navigate(['/estimatewbs']);
    } else {
      this.router.navigate(['/mycontent/companywbs']);
    }
  }

  onCreateDesignation(): void {
    this.router.navigate(['/designations']);
  }

  onPerformTakeoff(): void {
    // Default to graphical-takeoff, could be made configurable
    this.router.navigate(['/graphical-takeoff']);
  }
}
