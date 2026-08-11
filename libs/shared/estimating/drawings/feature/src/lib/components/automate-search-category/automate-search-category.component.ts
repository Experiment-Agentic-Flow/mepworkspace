import {
  Component,
  ComponentRef,
  computed,
  effect,
  EventEmitter,
  Input,
  Output,
  signal,
  ViewContainerRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import {
  AiDrawing,
  AiScheduleItem,
  getAutoCountCategoriesByIndustry,
  getPatternSymbolCategory_fromScheduleCategory,
  PatternSymbolCategory,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AISchedule, AIScheduleStatus } from '@hcworkspace/shared/estimating/schedules/model';
import { createDialogOptions, MEPDialogResult, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoDirective, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxCheckBoxModule, DxTooltipModule } from 'devextreme-angular';
import { take } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { AiSchedulesListComponent } from '../ai-schedules-list/ai-schedules-list.component';

@Component({
  selector: 'mep-automate-search-category',
  imports: [
    AiSchedulesListComponent,
    AngularSvgIconModule,
    DxCheckBoxModule,
    DxTooltipModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoDirective,
    TranslocoPipe,
  ],
  templateUrl: './automate-search-category.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './automate-search-category.component.scss',
})
export class AutomateSearchCategoryComponent {
  @Input() selectedDrawingIds: string[] = [];
  @Output() onClose = new EventEmitter<void>();

  isLoaded = signal(false);
  readonly loadedSchedules = this.schedulesApi.loadedSchedules;
  aiScheduleReaderComponentRef: ComponentRef<any> | null = null;

  readonly trimbleCategories = computed(() => {
    const categories: PatternSymbolCategory[] = [];

    if (this.sharedGraphicalTakeoffFeatures.aiTakeoffReceptacles()) {
      categories.push(PatternSymbolCategory.OutletsAndReceptacles);
    }

    if (this.sharedGraphicalTakeoffFeatures.aiTakeoffAll()) {
      categories.push(
        PatternSymbolCategory.SwitchesAndSensors,
        PatternSymbolCategory.LightingFixtures,
        PatternSymbolCategory.FireAlarm,
        PatternSymbolCategory.Communications,
        PatternSymbolCategory.MotorsAndControls,
        PatternSymbolCategory.MotorizedAndHvacEquipment,
        PatternSymbolCategory.PowerDistributionEquipment
      );
    }

    return categories;
  });

  readonly selectedCategoryIds = signal<Set<PatternSymbolCategory>>(new Set());

  readonly categories = computed(() => {
    const companyCategories = this.autocountApi.symbolLibraryEnabled() ? this.autocountApi.AISymbolCategories() : [];
    const supportedCategories = [...this.trimbleCategories(), ...companyCategories];

    const industry = this.estimatesApi.selectedEstimateIndustry();
    const allIndustryCategories = getAutoCountCategoriesByIndustry(industry);

    return [...allIndustryCategories, null /* uncategorized */]
      .map((category) => {
        if (!supportedCategories.includes(category)) {
          return undefined;
        }

        return {
          id: category,
          name: this.translateCategoryName(category),
        };
      })
      .filter(Boolean);
  });

  loadSchedulesInProgress: boolean = false;
  selectedScheduleItems: AiScheduleItem[] = [];
  showInProgressSpinner: boolean = false;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private autocountApi: AutocountApi,
    private translocoService: TranslocoService,
    readonly sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private viewContainerRef: ViewContainerRef,
    private schedulesApi: SchedulesApi,
    private toastService: MepToastService,
    private estimatesApi: EstimatesApi,
    private dialogService: MepDialogService
  ) {
    this.loadSchedules();

    this.autocountApi.loadAISymbolCategories();

    effect(() => {
      // select all categories by default
      const categories = this.categories().map((category) => category.id);
      this.selectedCategoryIds.set(new Set(categories));
    });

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
      this.aiScheduleReaderComponentRef.instance.listCategories =
        this.sharedGraphicalTakeoffFeatures.aiTakeoffDesignations()
          ? ['Estimating:Schedules', 'Estimating:Designations']
          : ['Estimating:Schedules'];
      this.isLoaded.set(true);
    } catch (e) {
      console.error('Failed to load AiScheduleReaderComponent', e);
    }
  }

  onScanSchedulesClicked() {
    this.loadAiScheduleReader();
  }

  toggleCategorySelectionById(categoryId: PatternSymbolCategory) {
    const selectedCategories = new Set(this.selectedCategoryIds());
    if (selectedCategories.has(categoryId)) {
      selectedCategories.delete(categoryId);
    } else {
      selectedCategories.add(categoryId);
    }
    this.selectedCategoryIds.set(selectedCategories);
  }

  toggleAllCategoriesSelection() {
    const categoryIds = this.categories().map((category) => category.id);
    const alreadySelected = categoryIds.every((id) => this.selectedCategoryIds().has(id));

    if (alreadySelected) {
      this.selectedCategoryIds.set(new Set());
    } else {
      this.selectedCategoryIds.set(new Set(categoryIds));
    }
  }

  runAIForSelectedDrawings() {
    let selectedDrawings: Drawing[] = [];

    this.drawingsFacade.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
      selectedDrawings = drawings.filter((x) => this.selectedDrawingIds.includes(x.id));
    });

    const selectedDrawingsUrls: AiDrawing[] = selectedDrawings
      .filter((x) => !!x.pngPath)
      .map((x) => ({ pngDrawingUrl: x.pngPath, pdfDrawingUrl: x.pdfPath }));

    const selectedCategories = [...this.selectedCategoryIds()];

    if (
      selectedDrawingsUrls.length === 0 ||
      (selectedCategories.length === 0 && this.selectedScheduleItems.length === 0)
    ) {
      this.onClose.emit();
      return;
    }

    const selectedScheduleItems = this.selectedScheduleItems.map((item) => {
      return { key: item.key, category: item.category };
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
    if (this.sharedGraphicalTakeoffFeatures.aiTakeoffDesignations()) {
      const dialogOptions = createDialogOptions({
        title: this.translocoService.translate(`${featureScopeName}.schedules.createDesignationsMessageTitle`),
        message: this.translocoService.translate(`${featureScopeName}.schedules.createDesignationsMessage`),
        primaryButtonText: this.translocoService.translate(
          `${featureScopeName}.schedules.createDesignationsMessageCreateButtonText`
        ),
        outlineButtonText: this.translocoService.translate(
          `${featureScopeName}.schedules.createDesignationsMessageDontCreateButtonText`
        ),
        dialogWidth: '448px',
      });

      const result = this.dialogService.customDialogWithMultipleResults(dialogOptions);
      result.afterClosed$.subscribe((result) => {
        if (result === MEPDialogResult.Primary) {
          const listCategories = 'Estimating:Designations';
          this.createSchedulesAndContentList(schedules, listCategories, AssemblyCategory.Designation);
        }

        if (result === MEPDialogResult.Outline) {
          const listCategories = 'Estimating:Schedules';
          this.createSchedulesAndContentList(schedules, listCategories, AssemblyCategory.ScheduleItem);
        }
      });
    } else {
      const listCategories = 'Estimating:Schedules';
      this.createSchedulesAndContentList(schedules, listCategories, AssemblyCategory.ScheduleItem);
    }
  }

  private createSchedulesAndContentList(
    schedules: AISchedule[],
    listCategory: string,
    assemblyCategory: AssemblyCategory
  ) {
    this.aiScheduleReaderComponentRef.instance.showInProgressSpinner = true;
    const estimateId = this.estimatesApi.selectedEstimateId();

    const batchSchedules = schedules.map((schedule) => ({
      designations: schedule.designations.map((designation) => ({
        ...designation,
        scheduleCategory: schedule.category,
        key: designation.key,
        assemblyCategory: assemblyCategory,
      })),
      contentList: {
        description: schedule.name,
        parentId: null,
        entityId: estimateId,
      } as ContentList,
      drawingId: schedule.drawingId,
    }));

    this.schedulesApi.createAiDesignationsAndContentList(estimateId, listCategory, batchSchedules);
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
      const listCategories = this.sharedGraphicalTakeoffFeatures.aiTakeoffDesignations()
        ? [['Estimating:Schedules'], ['Estimating:Designations']]
        : [['Estimating:Schedules']];
      this.schedulesApi.loadSchedules(estimateId, listCategories);
    }
  }

  onScheduleSelectionChanged(selectedSchedules: AISchedule[]) {
    this.selectedScheduleItems = [];

    selectedSchedules.forEach((schedule) => {
      schedule.designations.forEach((designation) => {
        this.selectedScheduleItems.push({
          key: designation.key,
          category: getPatternSymbolCategory_fromScheduleCategory(schedule.category),
        });
      });
    });
  }

  closePopUp() {
    if (this.aiScheduleReaderComponentRef) {
      this.aiScheduleReaderComponentRef.instance.showInProgressSpinner = false;
      this.aiScheduleReaderComponentRef.destroy();
    }

    this.isLoaded.set(false);
  }

  private translateCategoryName(category: PatternSymbolCategory): string {
    return this.translocoService.translate(category ? `autoCount.categories.${category}` : `autoCount.uncategorized`);
  }
}
