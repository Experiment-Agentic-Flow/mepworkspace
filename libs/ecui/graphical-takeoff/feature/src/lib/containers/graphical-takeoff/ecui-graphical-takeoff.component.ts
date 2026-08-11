import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
  WritableSignal,
  TemplateRef,
  effect,
  untracked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EstimateItemModel, LinkedAnnotationQuantitiesChangedData } from '@hcworkspace/ecui/shared/estimates/model';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import {
  BaseModalData,
  BsSimpleModalComponent,
  TitleBarService,
  UserAppSettingManager,
} from '@hcworkspace/ecui/ui-common';
import { UserAppSettingsGraphicalTakeoff, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { FieldPath, MultiWindowManager, MultiWindowMessage, RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoService } from '@jsverse/transloco';
import { Guid } from 'guid-typescript';
import { Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { GraphicalTakeoffCalculatorToggler } from '../../application-services/graphical-takeoff-calculator-toggler';

@Component({
  selector: 'mep-ecui-graphical-takeoff',
  templateUrl: './ecui-graphical-takeoff.component.html',
  styleUrls: ['./ecui-graphical-takeoff.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EcuiGraphicalTakeoffComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();
  unlinkDetails: { itemId: string; annotationGroupId: string };
  selectedAnnotationGroup: AnnotationGroup;
  annotationGroups: AnnotationGroup[];

  @ViewChild('rightCanvasPanelTemplate') rightCanvasPanelTemplate: TemplateRef<any>;
  @ViewChild('rightCanvasPanelHeaderTemplate') rightCanvasPanelHeaderTemplate: TemplateRef<any>;

  @ViewChild('annotationCantLinkModal') annotationCantLinkModal: BsSimpleModalComponent;
  @ViewChild('noAddedItemVisible') noAddedItemVisible: BsSimpleModalComponent;

  // NOTE: No Inputs/Outputs - this component is invoked by the router
  unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
  selectedEstimateItem: EstimateItemModel;

  private readonly multiWindowManager: MultiWindowManager = inject(MultiWindowManager);
  private readonly toggler = inject(GraphicalTakeoffCalculatorToggler);
  private readonly userSettingsApi = inject(UserSettingsApi);
  private readonly annotationsFacade = inject(AnnotationsFacade);

  readonly autoOpenEnabled = this.userSettingsApi.linkedSetting(
    GraphicalTakeoffCalculatorToggler.ecuiTakeOffCalculatorAutoOpenSettingsKey,
    false
  );

  private readonly selectedAnnotationGroupSignal = toSignal(this.annotationsFacade.selectedAnnotationGroup$);
  private autoOpenedTakeoffCalculatorPanel = false;

  customPanelTitle: WritableSignal<string> = signal('canvasSidePanel.itemCalculator'); // Will be translated in ngOnInit

  public autoLinkEnabled = false;
  public autoUpdateEnabled = false;

  constructor(
    private annotationsApi: AnnotationsApi,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    public userAppSettingManager: UserAppSettingManager,
    private stateService: StateService,
    private titleBarService: TitleBarService,
    private translation: TranslocoService,
    public readonly unitRepository: UnitRepository
  ) {
    this.userAppSettingManager
      .getSettings()
      .pipe(take(1))
      .subscribe((userDataModelValue: UserDataModelValue) => {
        const appData = userDataModelValue?.graphicalTakeoff ?? ({} as UserAppSettingsGraphicalTakeoff);
        this.autoLinkEnabled = appData?.autoLinkEnabled ?? false;
        this.autoUpdateEnabled = appData?.autoUpdateEnabled ?? false;
      });

    this.stateService.annotationGroups$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationGroups) => {
      this.annotationGroups = annotationGroups;
    });

    this.stateService.selectedEstimate$
      .pipe(
        filter((selectedEstimate) => !!selectedEstimate),
        takeUntil(this.unsubscribe)
      )
      .subscribe((selectedEstimate) => {
        this.titleBarService.setTitleBarItem({ id: '', name: selectedEstimate.name });
      });

    this.annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((groupToDelete) => {
        let randomGuid = Guid.create().toString();
        let unlinkItemId = `${groupToDelete.id}_${randomGuid}`;
        this.unlinkDetails = { itemId: unlinkItemId, annotationGroupId: this.selectedAnnotationGroup.id };
        this.stateService.deleteAnnotationGroupById(this.selectedAnnotationGroup.id);
      });

    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => {
        this.annotationsApi.persistGroups(data);
      });

    effect(() => {
      const isTakeoffCalculatorPanelOpen = this.toggler.isTakeoffCalculatorPanelOpen();
      if (isTakeoffCalculatorPanelOpen) {
        this.sharedGraphicalTakeoffApi.setRightCanvasPanel({
          id: GraphicalTakeoffCalculatorToggler.ecuiTakeoffCalculatorButtonId,
          title: this.translation.translate('canvasSidePanel.itemCalculator'),
          templateRef: this.rightCanvasPanelTemplate,
          headerTemplateRef: this.rightCanvasPanelHeaderTemplate,
          onClose: () => {
            untracked(() => this.toggler.closeTakeoffCalculatorPanel());
          },
        });
      } else {
        this.sharedGraphicalTakeoffApi.closeRightCanvasPanel(
          GraphicalTakeoffCalculatorToggler.ecuiTakeoffCalculatorButtonId
        );
      }
    });

    effect(() => {
      if (!this.autoOpenEnabled()) {
        this.autoOpenedTakeoffCalculatorPanel = false;
        return;
      }
      const group = this.selectedAnnotationGroupSignal();
      const hasSelection = !!group?.annotations?.length;
      if (hasSelection) {
        this.autoOpenedTakeoffCalculatorPanel = true;
        this.toggler.openTakeoffCalculatorPanel();
      } else if (this.autoOpenedTakeoffCalculatorPanel) {
        this.autoOpenedTakeoffCalculatorPanel = false;
        this.toggler.closeTakeoffCalculatorPanel();
      }
    });
  }

  linkedAnnotationQuantitiesChanged(annotationGroup: AnnotationGroup) {
    const qtys = this.stateService.getAnnotationGroupQuantities(annotationGroup);
    const data: LinkedAnnotationQuantitiesChangedData = {
      id: annotationGroup.id,
      count: qtys.count,
      length: qtys.length,
      area: qtys.area,
    };

    this.multiWindowManager.sendMessageToParent('graphicalTakeoffAnnotationChanged', data);
  }

  onAutoLinkEnabledChanged(newValue: boolean) {
    if (this.autoLinkEnabled != newValue) {
      this.autoLinkEnabled = newValue;
      this.userAppSettingManager.setSettingByKeys(
        this.autoLinkEnabled,
        FieldPath.nameof<UserDataModelValue>('graphicalTakeoff'),
        FieldPath.nameof<UserAppSettingsGraphicalTakeoff>('autoLinkEnabled')
      );
    }
  }

  onAutoUpdateEnabledChanged(newValue: boolean) {
    if (this.autoUpdateEnabled != newValue) {
      this.autoUpdateEnabled = newValue;
      this.userAppSettingManager.setSettingByKeys(
        this.autoUpdateEnabled,
        FieldPath.nameof<UserDataModelValue>('graphicalTakeoff'),
        FieldPath.nameof<UserAppSettingsGraphicalTakeoff>('autoUpdateEnabled')
      );
    }
  }

  ngOnInit(): void {
    this.unitRepository
      .getUnits()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();
      });

    this.stateService.selectedEstimateItem$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedEstimateItem: EstimateItemModel) => {
        this.selectedEstimateItem = selectedEstimateItem;
      });

    this.stateService.currentAnnotation$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationGroup) => {
      if (annotationGroup) {
        const existingAnnotationGroup = this.annotationGroups.find((ag) => ag.id === annotationGroup.id);
        if (
          this.autoUpdateEnabled &&
          existingAnnotationGroup &&
          'estimateLineItemId' in existingAnnotationGroup &&
          existingAnnotationGroup.estimateLineItemId
        ) {
          this.linkedAnnotationQuantitiesChanged(annotationGroup);
        }
      }
    });

    this.stateService.annotationsSaved$.pipe(takeUntil(this.unsubscribe)).subscribe((result) => {
      if (result?.annotationGroupIds?.length) {
        const annotationGroup = this.annotationGroups.find(
          (annotationGroup) => annotationGroup.id === result.annotationGroupIds[0]
        );

        if (
          this.autoUpdateEnabled &&
          annotationGroup &&
          'estimateLineItemId' in annotationGroup &&
          annotationGroup.estimateLineItemId
        ) {
          this.linkedAnnotationQuantitiesChanged(annotationGroup);
        }
      }
    });

    this.sharedGraphicalTakeoffApi.annotationGroupsLoaded$.pipe(take(1)).subscribe(() => {
      if (!this.selectedEstimateItem) {
        return;
      }

      this.sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds({
        takeoffIds: [this.selectedEstimateItem.takeoffId],
        isExternal: true,
      });
    });

    this.customPanelTitle.set(this.translation.translate('canvasSidePanel.itemCalculator'));

    this.multiWindowManager.multiWindowMessage$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((value: MultiWindowMessage) => {
        this.multiWindowMessageHandler(value);
      });

    this.multiWindowManager.sendMessageToParent('graphicalTakeoffInitialized', {});
  }

  private multiWindowMessageHandler(value: MultiWindowMessage) {
    if (value.event === 'selectedItem') {
      const selectedItemData: { estimateId: string; type: string; item: object } = value.data;
      if (!selectedItemData.item) {
        // blank row
        this.selectedEstimateItem = undefined;
        this.stateService.clearEstimateItem();
      } else if (selectedItemData.type === 'takeoffEstimateItem') {
        this.selectedEstimateItem = selectedItemData.item as EstimateItemModel;
        this.stateService.selectEstimateItem(this.selectedEstimateItem);
        this.sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds({
          takeoffIds: [this.selectedEstimateItem.takeoffId],
          isExternal: true,
        });
      } else if (selectedItemData.type === 'estimateItem') {
        // we might at some point want to distinguish between a takeoff estimate item and
        // a regular estimate item, but for now we should ignore non-takeoff estimate items
        this.selectedEstimateItem = undefined;
        this.stateService.clearEstimateItem();
      } else {
        // ignore any other kind of item being selected
        this.selectedEstimateItem = undefined;
        this.stateService.clearEstimateItem();
      }
    } else if (value.event === 'estimateItemAddedNotVisible') {
      this.showNoAddedItemVisibleModal();
    }
  }

  ngOnDestroy(): void {
    this.stateService.clearSelectedAnnotationGroup();
    this.unsubscribe.next();

    this.titleBarService.clear();
  }

  isInvalidLink(result: { value: number; unit: string; annotationUnitTypeName: string }) {
    if (result.value == undefined) {
      this.showAnnotationCantLinkModal(this.annotationCantLinkModal, result.unit, result.annotationUnitTypeName);
    }
  }

  showAnnotationCantLinkModal(modal: BsSimpleModalComponent, unit: string, annotationUnitTypeName: string) {
    if (modal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('canvasSidePanel.cantLinkAnnotationTitle');
      if (unit && annotationUnitTypeName) {
        data.paragraphs = [
          this.translation.translate('canvasSidePanel.cantLinkAnnotationDescriptionUnitMismatch', {
            unit: unit,
            annotationUnitTypeName: annotationUnitTypeName,
          }),
        ];
      } else {
        data.paragraphs = [this.translation.translate('canvasSidePanel.cantLinkAnnotationDescription')];
      }

      data.okText = this.translation.translate('ok');

      modal.init(data);
      modal.show();
    }
  }

  private showNoAddedItemVisibleModal() {
    if (this.noAddedItemVisible) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';
      data.title = this.translation.translate('canvasSidePanel.noAddedItemIsInViewTitle');
      data.paragraphs = [this.translation.translate('canvasSidePanel.noAddedItemIsInViewDescription')];
      data.okText = this.translation.translate('ok');

      this.noAddedItemVisible.init(data);
      this.noAddedItemVisible.show();
    }
  }

  onSelectedAnnotationGroup(selectedAnnotationGroup: AnnotationGroup) {
    if (selectedAnnotationGroup) {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
    }
  }

  setAutoOpen(e: { value?: boolean }) {
    this.autoOpenEnabled.set(e.value);
  }
}
