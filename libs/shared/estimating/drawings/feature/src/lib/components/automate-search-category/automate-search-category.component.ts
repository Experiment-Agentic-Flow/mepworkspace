import {
  Component,
  ComponentRef,
  computed,
  EventEmitter,
  Input,
  Output,
  Signal,
  signal,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import {
  AiDrawing,
  AiScheduleItem,
  AutocountAICategory,
  orderedElectricalAutocountAiCategories,
  orderedMechanicalSheetMetalAutocountAiCategories,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AISchedule, AIScheduleStatus, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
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
  @Input() selectedDrawingIds: string[] = [];
  @Output() onClose = new EventEmitter<void>();

  isLoaded = signal(false);
  loadedSchedules: Signal<AISchedule[]>;
  aiScheduleReaderComponentRef: ComponentRef<any> | null = null;

  readonly trimbleCategories = computed(() => {
    const categories: { id: AutocountAICategory; name: string; checked: boolean }[] = [];

    if (this.sharedGraphicalTakeoffFeatures.aiTakeoffReceptacles()) {
      categories.push({
        id: AutocountAICategory.OutletsAndReceptacles,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.outletsAndReceptacles`),
        checked:
          this.sharedGraphicalTakeoffFeatures.aiTakeoffReceptacles() ||
          this.sharedGraphicalTakeoffFeatures.aiTakeoffAll(),
      });
    }

    if (this.sharedGraphicalTakeoffFeatures.aiTakeoffAll()) {
      categories.push({
        id: AutocountAICategory.SwitchesAndSensors,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.switchesAndSensors`),
        checked: true,
      });
      categories.push({
        id: AutocountAICategory.LightingFixtures,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.lightingFixtures`),
        checked: true,
      });
      categories.push({
        id: AutocountAICategory.FireAlarm,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.fireAlarm`),
        checked: true,
      });
      categories.push({
        id: AutocountAICategory.Communications,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.communications`),
        checked: true,
      });
      categories.push({
        id: AutocountAICategory.MotorsAndControls,
        name: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.motorsAndControls`),
        checked: true,
      });
      categories.push({
        id: AutocountAICategory.MotorizedAndHVACEquipment,
        name: this.translocoService.translate(
          `${featureScopeName}.runAIOnDrawings.categories.motorizedAndHVACEquipment`
        ),
        checked: true,
      });
      categories.push({
        id: AutocountAICategory.PowerDistributionEquipment,
        name: this.translocoService.translate(
          `${featureScopeName}.runAIOnDrawings.categories.powerDistributionEquipment`
        ),
        checked: true,
      });
    }

    return categories;
  });

  readonly companyCategories = this.autocountApi.AISymbolCategories;

  readonly categories = computed(() => {
    const defaultCategories = this.trimbleCategories();
    const companyCategories = this.companyCategories().map((catName) => ({
      id: catName,
      name: this.translateCategoryName(catName),
      checked: true,
    }));

    const orderedCategories =
      this.industry === Industry.Electrical
        ? orderedElectricalAutocountAiCategories
        : orderedMechanicalSheetMetalAutocountAiCategories;

    return orderedCategories
      .map((categoryId) => {
        const category =
          defaultCategories.find((c) => c.id === categoryId) || companyCategories.find((c) => c.id === categoryId);
        return category;
      })
      .filter(Boolean);
  });

  loadSchedulesInProgress: boolean = false;
  selectedScheduleItems: AiScheduleItem[] = [];
  showInProgressSpinner: boolean = false;
  areCheckedCategories = false;

  readonly industry = this.estimatesApi.selectedEstimateIndustry();

  constructor(
    private drawingsFacade: DrawingsFacade,
    private autocountApi: AutocountApi,
    private translocoService: TranslocoService,
    readonly sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private viewContainerRef: ViewContainerRef,
    private schedulesApi: SchedulesApi,
    private toastService: MepToastService,
    private estimatesApi: EstimatesApi
  ) {
    this.setCheckedCategories();
    this.loadSchedules();

    this.loadedSchedules = this.schedulesApi.loadedSchedules;

    this.autocountApi.loadAISymbolCategories();

    schedulesApi.createAiDesignationsSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.scheduleProcessing();
    });

    schedulesApi.createAiDesignationsFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.scheduleProcessing();
    });

    schedulesApi.loadSchedulesSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.loadSchedulesInProgress = false;
      this.closePopUp();
    });

    schedulesApi.loadSchedulesFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.loadSchedulesInProgress = false;
      this.closePopUp();
    });
  }

  async loadAiScheduleReader() {
    if (this.isLoaded()) return;

    try {
      this.viewContainerRef.clear();
      const { AiScheduleReaderComponent } = await import('@hcworkspace/shared/estimating/schedules/feature');

      this.aiScheduleReaderComponentRef = this.viewContainerRef.createComponent(AiScheduleReaderComponent);
      this.aiScheduleReaderComponentRef.instance.cancelButtonClicked.subscribe(() =>
        this.onSchedulePopupCancelButtonClicked()
      );
      this.aiScheduleReaderComponentRef.instance.processButtonClicked.subscribe((event) =>
        this.onProcessSchedulesClicked(event)
      );
      this.aiScheduleReaderComponentRef.instance.showInProgressSpinner = false;
      this.aiScheduleReaderComponentRef.instance.title = this.translocoService.translate(
        `${featureScopeName}.schedules.title`
      );
      this.aiScheduleReaderComponentRef.instance.description = this.translocoService.translate(
        `${featureScopeName}.schedules.description`
      );
      this.aiScheduleReaderComponentRef.instance.processButtonText = this.translocoService.translate(
        `${featureScopeName}.schedules.processSchedulesButtonText`
      );
      this.aiScheduleReaderComponentRef.instance.showScheduleCategories = true;
      this.aiScheduleReaderComponentRef.instance.listCategories = ['Estimating:Schedules'];
      this.isLoaded.set(true);
    } catch (e) {
      console.error('Failed to load AiScheduleReaderComponent', e);
    }
  }

  onScanSchedulesClicked() {
    this.loadAiScheduleReader();
  }

  categorySelectionChanged() {
    this.setCheckedCategories();
  }

  runAIForSelectedDrawings() {
    if (this.sharedGraphicalTakeoffFeatures.aiTakeoffSchedules()) {
      this.runAIForSelectedDrawingsV2();
      return;
    }

    let selectedDrawings: Drawing[] = [];

    this.drawingsFacade.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
      selectedDrawings = drawings.filter((x) => this.selectedDrawingIds.includes(x.id));
    });

    const selectedDrawingsUrl: string[] = selectedDrawings.map((x) => x.pngPath).filter((x) => !!x);

    const selectedCategories = this.categories()
      .filter((x) => x.checked)
      .map((x) => x.id);

    if (selectedDrawingsUrl.length === 0 || selectedCategories.length === 0) {
      this.onClose.emit();
      return;
    }

    this.autocountApi.runAIForSelectedDrawings(selectedDrawings[0].estimateId, selectedDrawingsUrl, selectedCategories);
    this.onClose.emit();
  }

  runAIForSelectedDrawingsV2() {
    let selectedDrawings: Drawing[] = [];

    this.drawingsFacade.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
      selectedDrawings = drawings.filter((x) => this.selectedDrawingIds.includes(x.id));
    });

    const selectedDrawingsUrls: AiDrawing[] = selectedDrawings
      .map((x) => {
        return { pngDrawingUrl: x.pngPath, pdfDrawingUrl: x.pdfPath };
      })
      .filter((x) => !!x.pngDrawingUrl);

    const selectedDrawingsUrl: string[] = selectedDrawings.map((x) => x.pngPath).filter((x) => !!x);

    const selectedCategories = this.categories()
      .filter((x) => x.checked)
      .map((x) => x.id);

    if (
      selectedDrawingsUrl.length === 0 ||
      (selectedCategories.length === 0 && this.selectedScheduleItems.length === 0)
    ) {
      this.onClose.emit();
      return;
    }

    const selectedScheduleItems = this.selectedScheduleItems.map((item) => {
      return { key: item.key, category: item.category || ScheduleCategory.Uncategorized };
    });

    this.autocountApi.runAIForSelectedDrawingsV2(
      selectedDrawings[0].estimateId,
      selectedDrawingsUrls,
      selectedCategories,
      selectedScheduleItems
    );

    this.onClose.emit();
  }

  onCancel() {
    this.onClose.emit();
  }

  onSchedulePopupCancelButtonClicked() {
    this.aiScheduleReaderComponentRef.destroy();
    this.isLoaded.set(false);
  }

  onProcessSchedulesClicked(schedules: AISchedule[]) {
    this.aiScheduleReaderComponentRef.instance.showInProgressSpinner = true;
    const listCategories = 'Estimating:Schedules';
    const estimateId = this.estimatesApi.selectedEstimateId();

    const batchSchedules = schedules.map((schedule) => ({
      designations: schedule.designations.map((designation) => ({
        ...designation,
        scheduleCategory: schedule.category,
        key: designation.key,
      })),
      contentList: {
        description: schedule.name,
        parentId: null,
        entityId: estimateId,
      } as ContentList,
      drawingId: schedule.drawingId,
    }));

    this.schedulesApi.createAiDesignationsAndContentList(estimateId, listCategories, batchSchedules);
  }

  scheduleProcessing() {
    if (this.schedulesApi.aiSchedulesPending().length === this.schedulesApi.aiSchedulesCreated().length) {
      this.loadSchedulesInProgress = false;
      this.closePopUp();
      this.schedulesApi.createSchedulesComplete();
      if (this.schedulesApi.aiSchedulesCreated().some((schedule) => schedule.status === AIScheduleStatus.failure)) {
        this.toastService.error(this.translocoService.translate(`${featureScopeName}.schedules.saveSchedulesFailed`));
      }
    }
  }

  private loadSchedules() {
    if (!this.schedulesApi.schedulesLoaded()) {
      this.loadSchedulesInProgress = true;
      const estimateId = this.estimatesApi.selectedEstimateId();
      const listCategories = ['Estimating:Schedules'];
      this.schedulesApi.loadSchedules(estimateId, listCategories);
    }
  }

  private setCheckedCategories() {
    this.areCheckedCategories = this.categories().some((x) => x.checked) || this.selectedScheduleItems.length > 0;
  }

  onScheduleSelectionChanged(selectedSchedules: AISchedule[]) {
    this.selectedScheduleItems = [];

    selectedSchedules.forEach((schedule) => {
      schedule.designations.forEach((designation) => {
        this.selectedScheduleItems.push({
          key: designation.key,
          category: schedule.category,
        });
      });
    });

    this.setCheckedCategories();
  }

  closePopUp() {
    if (this.aiScheduleReaderComponentRef) {
      this.aiScheduleReaderComponentRef.instance.showInProgressSpinner = false;
      this.aiScheduleReaderComponentRef.destroy();
    }

    this.isLoaded.set(false);
  }

  private translateCategoryName(categoryRaw: string): string {
    const translationMap: Record<string, string> = {
      // Electrical
      [AutocountAICategory.OutletsAndReceptacles]: 'outletsAndReceptacles',
      [AutocountAICategory.SwitchesAndSensors]: 'switchesAndSensors',
      [AutocountAICategory.LightingFixtures]: 'lightingFixtures',
      [AutocountAICategory.FireAlarm]: 'fireAlarm',
      [AutocountAICategory.Communications]: 'communications',
      [AutocountAICategory.MotorsAndControls]: 'motorsAndControls',
      [AutocountAICategory.MotorizedAndHVACEquipment]: 'motorizedAndHVACEquipment',
      [AutocountAICategory.PowerDistributionEquipment]: 'powerDistributionEquipment',
      [AutocountAICategory.ConduitsAndRaceways]: 'conduitsAndRaceways',
      [AutocountAICategory.Security]: 'security',

      // Mechanical
      [AutocountAICategory.Pipes]: 'pipes',
      [AutocountAICategory.PipeFittings]: 'pipeFittings',
      [AutocountAICategory.Ducts]: 'ducts',
      [AutocountAICategory.DuctFittings]: 'ductFittings',
      [AutocountAICategory.Valves]: 'valves',
      [AutocountAICategory.Dampers]: 'dampers',
      [AutocountAICategory.TrapsAndDrains]: 'trapsAndDrains',
      [AutocountAICategory.ControlsAndSensors]: 'controlsAndSensors',
      [AutocountAICategory.PlumbingFixtures]: 'plumbingFixtures',
      [AutocountAICategory.TerminalUnits]: 'terminalUnits',
      [AutocountAICategory.FireProtectionSystems]: 'fireProtectionSystems',
      [AutocountAICategory.MechanicalEquipment]: 'mechanicalEquipment',
      [AutocountAICategory.TanksAndStorage]: 'tanksAndStorage',
      [AutocountAICategory.Insulation]: 'insulation',

      // Shared
      [AutocountAICategory.Uncategorized]: 'uncategorized',
    };

    const translationKey = translationMap[categoryRaw];
    if (translationKey) {
      return this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.categories.${translationKey}`);
    }

    return categoryRaw;
  }
}
