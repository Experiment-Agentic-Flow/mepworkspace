import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountAICategory } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService } from '@jsverse/transloco';
import { take } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-automate-search-category',
  templateUrl: './automate-search-category.component.html',
  styleUrl: './automate-search-category.component.scss',
  standalone: false,
})
export class AutomateSearchCategoryComponent {
  AICategories: { id: string; name: string; checked: boolean }[] = [
    {
      id: AutocountAICategory.OutletsAndReceptacles,
      name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.outletsAndReceptacles`),
      checked: true,
    },
  ];

  @Input() selectedDrawingIds: string[] = [];
  @Output() onClose = new EventEmitter<void>();

  showInProgressSpinner: boolean = false;
  showScanSchedulesPopup: boolean = false;
  areCheckedCategories = false;
  private readonly automateTakeoffInternalTestingEnabled = this.featureFlagsApi.getFlagStatus(
    'LC_2DCanvas_AutomateTakeoffInternalTesting'
  );

  constructor(
    private drawingsFacade: DrawingsFacade,
    private autocountApi: AutocountApi,
    private featureFlagsApi: FeatureFlagsApi,
    private translocoService: TranslocoService,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures
  ) {
    if (this.sharedGraphicalTakeoffFeatures.aiTakeoffAll()) {
      this.AICategories.push({
        id: AutocountAICategory.SwitchesAndSensors,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.switchesAndSensors`),
        checked: true,
      });
      this.AICategories.push({
        id: AutocountAICategory.LightingFixtures,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.lightingFixtures`),
        checked: true,
      });
      this.AICategories.push({
        id: AutocountAICategory.FireAlarm,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.fireAlarm`),
        checked: true,
      });
      this.AICategories.push({
        id: AutocountAICategory.Communications,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.communications`),
        checked: true,
      });
      this.AICategories.push({
        id: AutocountAICategory.MotorsAndControls,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.motorsAndControls`),
        checked: true,
      });
      this.AICategories.push({
        id: AutocountAICategory.MotorizedAndHVACEquipment,
        name: this.translocoService.translate(
          `${featureScopeName}.runAIOnDrawings.categories.motorizedAndHVACEquipment`
        ),
        checked: true,
      });
      this.AICategories.push({
        id: AutocountAICategory.PowerDistributionEquipment,
        name: this.translocoService.translate(
          `${featureScopeName}.runAIOnDrawings.categories.powerDistributionEquipment`
        ),
        checked: true,
      });
    }

    if (this.automateTakeoffInternalTestingEnabled()) {
      this.AICategories.push({
        id: AutocountAICategory.UnsupportedClasses,
        name: 'Unsupported Classes (Testing Only)',
        checked: true,
      });
    }

    this.setCheckedCategories();
  }

  onScanSchedulesClicked() {
    this.showScanSchedulesPopup = true;
  }

  categorySelectionChanged() {
    this.setCheckedCategories();
  }

  runAIForSelectedDrawings() {
    let selectedDrawings: Drawing[] = [];

    this.drawingsFacade.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
      selectedDrawings = drawings.filter((x) => this.selectedDrawingIds.includes(x.id));
    });

    const selectedDrawingsUrl: string[] = selectedDrawings.map((x) => x.pngPath).filter((x) => !!x);
    const selectedCategories = this.AICategories.filter((x) => x.checked).map((x) => x.id);

    if (selectedDrawingsUrl.length === 0 || selectedCategories.length === 0) {
      this.onClose.emit();
      return;
    }

    this.autocountApi.runAIForSelectedDrawings(selectedDrawings[0].estimateId, selectedDrawingsUrl, selectedCategories);

    this.onClose.emit();
  }

  onCancel() {
    this.onClose.emit();
  }

  onSchedulePopupCancelButtonClicked() {

  }

  onProcessSchedulesClicked() {
    //Stil to implement getting list of schedule keys and using on auto takeff.
    //For now just closing the popup.
    this.showInProgressSpinner = false;
    this.showScanSchedulesPopup = false;
  }

  private setCheckedCategories() {
    this.areCheckedCategories = this.AICategories.some((x) => x.checked);
  }
}
