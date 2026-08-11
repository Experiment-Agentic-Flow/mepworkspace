import { Component, OnInit, EventEmitter, OnDestroy, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import {
  DistributorOnboardingFacade,
  GenerateReport,
  Integration,
  IntegrationDetails,
  IntegrationStatusEnum,
  Report,
  TransitionStatusEnum,
  PatchOperation,
  workflowByIntegrationType,
  CreateTransition,
  CreateTransitionStep,
  TransitionStepStatusEnum,
} from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { StateService } from '../application-services/state.service';
import { filter, Subject, take, takeUntil } from 'rxjs';
import * as ExcelJS from 'exceljs';
import { formatDate } from '@angular/common';
import { IntegrationTypeEnum, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { OperationEnum } from '../assets/enums/operation.enum';
import { Comment } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { WorkflowPipe } from '../assets/pipes/workflow.pipe';
import { TranslocoService } from '@jsverse/transloco';
import {
  StepperItem,
  StepperItemStatus,
  CustomTimeFormatPipe,
  InfoModal,
} from '@hcworkspace/admin-assist-portal/shared/model';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { isValid, parseISO } from 'date-fns';
import { MatExpansionPanel } from '@angular/material/expansion';

@Component({
  selector: 'mep-distributor-integrations',
  templateUrl: './distributor-integrations.component.html',
  styleUrl: './distributor-integrations.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DistributorIntegrationsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @ViewChild('expansionPanel') expansionPanel!: MatExpansionPanel;

  isLoading = false;
  showFilterMenu = false;
  showInternalSpinner = false;
  searchTerm = '';
  commentId: string = '';
  browserTimeZone: string = '';
  totalOfIntegrations = 0;
  totalActiveTime = 0;
  totalOfActiveIntegrations = 0;
  totalOfInactiveIntegrations = 0;
  selectedStatus: string = 'active';
  stepperItems: Array<StepperItem> = [];
  integrations: Array<Integration> = [];
  allIntegrations: Array<Integration> = [];
  appliedFilters: string[] = [];
  selectedIntegrationId: string | null = null;
  integrationDetails: IntegrationDetails | null = null;
  lastCompletedTransition: string = null;
  progressStages = Object.keys(TransitionStatusEnum);
  integrationTypes = Object.keys(IntegrationTypeEnum);
  TransitionStatusEnum = TransitionStatusEnum;
  StepperItemStatus = StepperItemStatus;
  onHoldStatus: string = IntegrationStatusEnum.OnHold.toString();
  pendingStatus: string = IntegrationStatusEnum.Pending.toString();

  openUpdateHistoryModalEvent: EventEmitter<string> = new EventEmitter();
  openWorkflowTransitionModalEvent: EventEmitter<{ operation: OperationEnum; integration: IntegrationDetails }> =
    new EventEmitter();
  openManageCommentModalEvent: EventEmitter<{ operation: OperationEnum; integrationId?: string; comment?: Comment }> =
    new EventEmitter();

  constructor(
    private stateService: StateService,
    private sharedApi: SharedApiService,
    private translocoService: TranslocoService,
    private distributorOnboardingFacade: DistributorOnboardingFacade
  ) {}

  get noIntegrationsMessage(): string {
    if (this.searchTerm || this.appliedFilters.length) {
      return this.translocoService.translate('distributorIntegrations.noIntegrations');
    }

    if (this.selectedStatus === 'inactive' && this.integrations.length === 0) {
      return this.translocoService.translate('distributorIntegrations.inactiveIntegrations');
    }

    return this.translocoService.translate('distributorIntegrations.infoMessage');
  }

  get showTestingAndValidationSection(): boolean {
    return (
      !this.integrationDetails?.isPaused &&
      !this.integrationDetails?.isPending &&
      this.integrationDetails?.type === IntegrationTypeEnum.Pricing &&
      this.integrationDetails?.currentTransitionStatus === TransitionStatusEnum.TestingAndValidation
    );
  }

  ngOnInit() {
    this.distributorOnboardingFacade.clearCache();

    this.isLoading = true;
    this.browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    this.loadIntegrations();
    this.deleteComment();

    this.distributorOnboardingFacade.integrations$
      .pipe(
        filter((integrations): integrations is Array<Integration> => !!integrations),
        takeUntil(this.destroy$)
      )
      .subscribe((integrations) => {
        this.isLoading = false;
        this.stateService.hideSpinner();

        this.allIntegrations = this.integrations = integrations;
        this.filterByStatus();

        this.totalOfIntegrations = integrations.length;
        this.totalOfInactiveIntegrations = integrations.filter(
          (integration) => integration.status === IntegrationStatusEnum.Completed
        ).length;
        this.totalOfActiveIntegrations = this.totalOfIntegrations - this.totalOfInactiveIntegrations;
      });

    this.distributorOnboardingFacade.integrationDetails$
      .pipe(
        filter((integration): integration is IntegrationDetails => !!integration),
        takeUntil(this.destroy$)
      )
      .subscribe((integration) => {
        this.integrationDetails = integration;
        this.lastCompletedTransition =
          integration.transitions.filter((t) => t.finishedDateTimeUtc).pop()?.transitionStatus ?? '';
        const workflow = workflowByIntegrationType[integration.type];

        this.stepperItems = workflow.map((stage) => {
          const transition = integration.transitions.find((t) => t.transitionStatus === stage.status);
          const proofOfDeliveryTransition = integration.transitions.find(
            (t) => t.transitionStatus === TransitionStatusEnum.ProofOfDelivery
          );

          return {
            id: transition?.transitionId,
            label: new WorkflowPipe().transform(stage.status),
            status: this.getStepperStatus(transition),
            holdTime: transition?.totalPausedTimeSec,
            activeTime:
              stage.status === TransitionStatusEnum.IntegrationStarted
                ? this.getActiveTime(integration.createdDateTimeUtc, proofOfDeliveryTransition?.createdDateTimeUtc)
                : stage.status === TransitionStatusEnum.IntegrationCompleted ? 0 : this.getStepperActiveTime(transition),
            children: stage.children?.map((child) => {
              const transitionStep =
                transition?.transitionSteps?.find((step) => step.transitionStepStatus === child) ?? null;

              return {
                id: transitionStep?.transitionStepId,
                label: new WorkflowPipe().transform(child),
                status: this.getStepperStatus(transitionStep),
                holdTime: transitionStep?.totalPausedTimeSec,
                activeTime: this.getStepperActiveTime(transitionStep),
              };
            }),
          };
        }) as Array<StepperItem>;

        this.totalActiveTime = this.stepperItems.reduce((total, item) => {
          const seconds = item.activeTime ?? 0;
          const roundedSeconds = Math.round(seconds / 60) * 60;

          return total + roundedSeconds;
        }, 0);

        this.showInternalSpinner = false;
      });
  }

  onSelectionChange(event: any) {
    const selectedButtons = event.detail.selectedButtons;
    const buttonTexts = selectedButtons.map((btn: any) => btn.textContent.trim().split(':')[0].toLowerCase());

    this.selectedStatus = buttonTexts[0];
    this.selectedIntegrationId = null;

    this.filterIntegrations();
  }

  onSearchChange(event: any) {
    this.searchTerm = event.target.value?.toLowerCase().trim() ?? '';

    this.filterIntegrations();
  }

  onFilterClick() {
    this.showFilterMenu = !this.showFilterMenu;
  }

  onItemSelect(event: any) {
    let detail = event.detail;

    if (detail.selected) {
      this.appliedFilters.push(detail.value);
    } else {
      this.appliedFilters = this.appliedFilters.filter((filter) => filter !== detail.value);
    }

    this.filterIntegrations();
  }

  onRemoveFilterClick(removedFilter: string) {
    this.appliedFilters = this.appliedFilters.filter((filter) => filter !== removedFilter);
    this.filterIntegrations();
  }

  onClearAllFiltersClick() {
    this.appliedFilters = [];
    this.filterIntegrations();
  }

  onViewHistoryClick(integrationId: string) {
    this.openUpdateHistoryModalEvent.emit(integrationId);
  }

  onExportClick() {
    this.stateService.showSpinner();

    const request = {
      integrationIds: this.integrations.map((integration) => integration.integrationId),
    } as GenerateReport;

    this.distributorOnboardingFacade.generateIntegrationsReport(request);

    this.distributorOnboardingFacade.integrationsReport$
      .pipe(
        filter((report): report is Array<Report> => !!report),
        take(1)
      )
      .subscribe((report) => {
        this.exportToExcel(report);

        this.stateService.hideSpinner();
        this.stateService.showToastMessage(new ToastMessageConfig('Report generated successfully.', 'success'));
      });

    this.distributorOnboardingFacade.isGenerateIntegrationsReportFailure$.subscribe((_) => {
      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to generate report.', 'error'));
    });
  }

  onPanelOpened(integrationId: string) {
    if (this.integrationDetails?.integrationId !== integrationId) {
      this.stepperItems = [];
      this.integrationDetails = null;

      this.loadIntegrationDetails(integrationId);
    }
  }

  getStepperStatus(transition: any): StepperItemStatus {
    if (transition?.isPaused) {
      return StepperItemStatus.OnHold;
    }

    if (transition?.isPending) {
      return StepperItemStatus.Pending;
    }

    if (transition?.finishedDateTimeUtc) {
      return StepperItemStatus.Completed;
    }

    if (transition?.createdDateTimeUtc) {
      return StepperItemStatus.Current;
    }

    return StepperItemStatus.ToDo;
  }

  getStepperActiveTime(transition: any): number {
    return this.getActiveTime(transition?.createdDateTimeUtc, transition?.finishedDateTimeUtc);
  }

  getActiveTime(createdDateTimeUtc: string, finishedDateTimeUtc: string): number {
    const created = parseISO(createdDateTimeUtc);
    const finished = parseISO(finishedDateTimeUtc);

    if (!isValid(created) || !isValid(finished)) {
      return 0;
    }

    return (finished.getTime() - created.getTime()) / 1000;
  }

  toggleHoldStatus(integration: IntegrationDetails, isOnHold: boolean = true) {
    const operation = isOnHold ? OperationEnum.PlaceOnHold : OperationEnum.Resume;
    const event = { operation: operation, integration: integration };

    this.openWorkflowTransitionModalEvent.emit(event);
  }

  togglePendingStatus(integration: IntegrationDetails) {
    this.showInternalSpinner = true;

    const request = {
      op: 'add',
      path: '/IsPending',
      value: false,
    } as PatchOperation;
    const lastTransition = integration.transitions[integration.transitions.length - 1];

    this.distributorOnboardingFacade.updateTransition(lastTransition.transitionId, [request]);

    this.distributorOnboardingFacade.isModifyTransitionSuccess$.pipe(take(1)).subscribe((_) => {
      if (
        integration.currentTransitionStatus === TransitionStatusEnum.TestingAndValidation &&
        integration.type === IntegrationTypeEnum.Pricing
      ) {
        this.createTransitionStep(lastTransition.transitionId, integration.integrationId);
      } else {
        this.showInternalSpinner = false;
        this.stateService.showToastMessage(
          new ToastMessageConfig('Integration moved in progress successfully.', 'success')
        );
        this.loadIntegrationDetails(integration.integrationId);
      }
    });

    this.distributorOnboardingFacade.isModifyTransitionFailure$.pipe(take(1)).subscribe((_) => {
      this.showInternalSpinner = false;
      const errorMessage = 'Failed to move integration in progress.';
      this.stateService.showToastMessage(new ToastMessageConfig(errorMessage, 'error'));
    });
  }

  completeCurrentStep(integration: IntegrationDetails, startNextStep: boolean = true) {
    const currentWorkflow = workflowByIntegrationType[integration.type];
    const index = currentWorkflow.findIndex((step) => step.status === integration.currentTransitionStatus);
    const nextStep = currentWorkflow[index + 1];

    const testingAndValidationStep = integration.transitions.find(
      (t) => t.transitionStatus === TransitionStatusEnum.TestingAndValidation
    );
    const allSubStepsCompleted = testingAndValidationStep?.transitionSteps?.every((step) => step.finishedDateTimeUtc);

    if (
      integration.currentTransitionStatus === TransitionStatusEnum.TestingAndValidation &&
      integration.type === IntegrationTypeEnum.Pricing &&
      !allSubStepsCompleted
    ) {
      this.showWarningModal('testingAndValidationWarning');
      return;
    }

    if (startNextStep) {
      this.showInternalSpinner = true;

      const request = {
        integrationId: integration.integrationId,
        transitionStatus: nextStep.status,
        startTransition: startNextStep,
      } as CreateTransition;

      this.distributorOnboardingFacade.createTransition(request);

      this.distributorOnboardingFacade.isAddTransitionSuccess$.pipe(take(1)).subscribe((action) => {
        if (
          nextStep.status === TransitionStatusEnum.TestingAndValidation &&
          integration.type === IntegrationTypeEnum.Pricing
        ) {
          this.createTransitionStep(action.transitionId, integration.integrationId);
        } else {
          let message = 'Next step started successfully.';

          if (nextStep.status === TransitionStatusEnum.IntegrationCompleted) {
            this.expansionPanel.close();
            this.selectedIntegrationId = null;
            this.stepperItems = [];
            this.integrationDetails = null;

            this.loadIntegrations();
            message = 'Integration completed successfully.';
          } else {
            this.loadIntegrationDetails(integration.integrationId);
          }

          this.stateService.showToastMessage(new ToastMessageConfig(message, 'success'));
        }
      });

      this.distributorOnboardingFacade.isAddTransitionFailure$.pipe(take(1)).subscribe((_) => {
        this.showInternalSpinner = false;
        this.stateService.showToastMessage(new ToastMessageConfig('Failed to start the next step.', 'error'));
      });
    } else {
      const event = { operation: OperationEnum.Advance, integration: integration };
      this.openWorkflowTransitionModalEvent.emit(event);
    }
  }

  onMarkComplete(integration: IntegrationDetails, transitionId: string, status: string) {
    if (status === StepperItemStatus.Current) {
      this.showInternalSpinner = true;

      this.createTransitionStep(
        transitionId,
        integration.integrationId,
        TransitionStepStatusEnum.BoomiConnectionTesting
      );
    } else {
      this.showWarningModal('productFileWarning');
    }
  }

  createTransitionStep(
    transitionId: string,
    integrationId: string,
    nextStep = TransitionStepStatusEnum.ProductFileValidation
  ) {
    const request = {
      transitionId: transitionId,
      transitionStepStatus: nextStep,
      startTransitionStep: true,
    } as CreateTransitionStep;

    this.distributorOnboardingFacade.createTransitionStep(request);

    this.distributorOnboardingFacade.isAddTransitionStepSuccess$.pipe(take(1)).subscribe((_) => {
      this.showInternalSpinner = false;
      this.stateService.showToastMessage(new ToastMessageConfig('Next step started successfully.', 'success'));
      this.loadIntegrationDetails(integrationId);
    });

    this.distributorOnboardingFacade.isAddTransitionFailure$.pipe(take(1)).subscribe((_) => {
      this.showInternalSpinner = false;
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to start the next step.', 'error'));
    });
  }

  showWarningModal(translationKey: string) {
    let infoModal = new InfoModal();
    infoModal = {
      ...infoModal,
      title: this.translocoService.translate('distributorIntegrations.warningModal.title'),
      subtitle: this.translocoService.translate(`distributorIntegrations.warningModal.${translationKey}`),
      primaryBtnText: this.translocoService.translate('distributorIntegrations.warningModal.close'),
      secondaryBtnText: undefined,
      useEvents: false,
    } as InfoModal;

    this.sharedApi.showModal(infoModal);
  }

  addCommentClick(integrationId: string) {
    var event = { operation: OperationEnum.Add, integrationId: integrationId };
    this.openManageCommentModalEvent.emit(event);
  }

  editCommentClick(comment: Comment) {
    var event = { operation: OperationEnum.Edit, comment: comment };
    this.openManageCommentModalEvent.emit(event);
  }

  deleteCommentClick(commentId: string) {
    this.commentId = commentId;

    let infoModal = new InfoModal();
    infoModal = {
      ...infoModal,
      title: this.translocoService.translate('distributorIntegrations.infoModal.title'),
      subtitle: this.translocoService.translate('distributorIntegrations.infoModal.message'),
      primaryBtnText: this.translocoService.translate('distributorIntegrations.infoModal.delete'),
      secondaryBtnText: this.translocoService.translate('distributorIntegrations.infoModal.cancel'),
    } as InfoModal;

    this.sharedApi.showModal(infoModal);
  }

  onOperationCompleted() {
    if (this.integrationDetails) {
      this.loadIntegrationDetails(this.integrationDetails.integrationId);
    }
  }

  private exportToExcel(reports: Report[]): void {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Integrations Report');

    worksheet.columns = [
      { header: 'Distributor Name', key: 'distributorName', width: 30 },
      { header: 'ID', key: 'tsDistributorId', width: 20 },
      { header: 'Integration Type', key: 'integrationType', width: 25 },
      { header: 'Current Stage', key: 'currentStage', width: 20 },
      { header: 'Total Active Time', key: 'totalActiveTime', width: 20 },
      { header: 'Total Hold Time', key: 'totalHoldTime', width: 20 },
      { header: 'Total Elapsed Time', key: 'totalElapsedTime', width: 20 },
      { header: 'Last Updated By', key: 'lastUpdateBy', width: 30 },
    ];

    worksheet.getRow(1).font = { bold: true };

    reports.forEach((report) => {
      worksheet.addRow({
        distributorName: report.distributorName,
        tsDistributorId: report.tsDistributorId,
        integrationType: report.integrationType,
        currentStage: report.currentStage,
        totalActiveTime: new CustomTimeFormatPipe().transform(report.totalActiveTime),
        totalHoldTime: new CustomTimeFormatPipe().transform(report.totalHoldTime),
        totalElapsedTime: new CustomTimeFormatPipe().transform(report.totalElapsedTime),
        lastUpdateBy: report.lastUpdateBy,
      });
    });

    this.saveFile(workbook);
  }

  private saveFile(workbook: any) {
    const dateStr = formatDate(new Date(), 'MM-dd-yyyy', 'en');
    const fileName = `IntegrationsReport_${dateStr}.xlsx`;

    workbook.xlsx.writeBuffer().then((buffer: any) => {
      const blob = new Blob([buffer], { type: 'application/octet-stream' });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');

      a.href = url;
      a.download = fileName;

      a.click();

      window.URL.revokeObjectURL(url);
    });
  }

  private filterIntegrations() {
    this.filterByStatus();

    if (this.searchTerm) {
      this.integrations = this.integrations.filter(
        (integration) =>
          integration.distributorName.toLowerCase().includes(this.searchTerm) ||
          integration.tsDistributorId.toString() === this.searchTerm
      );
    }

    if (this.appliedFilters.length > 0) {
      const typeFilters = this.appliedFilters.filter((f) => this.integrationTypes.includes(f));
      const statusFilters = this.appliedFilters.filter((f) => IntegrationStatusEnum.OnHold.includes(f));
      const stageFilters = this.appliedFilters.filter((f) => this.progressStages.includes(f));

      this.integrations = this.integrations.filter((integration) => {
        const matchesType = typeFilters.length === 0 || typeFilters.includes(integration.type);
        const matchesStatus = statusFilters.length === 0 || statusFilters.includes(integration.status);
        const matchesStage = stageFilters.length === 0 || stageFilters.includes(integration.currentTransitionStatus);

        return matchesType && matchesStatus && matchesStage;
      });
    }
  }

  private filterByStatus() {
    switch (this.selectedStatus) {
      case 'active':
        this.integrations = this.allIntegrations.filter(
          (integration) => integration.status !== IntegrationStatusEnum.Completed
        );
        break;

      case 'inactive':
        this.integrations = this.allIntegrations.filter(
          (integration) => integration.status === IntegrationStatusEnum.Completed
        );
        break;

      default:
        this.integrations = [...this.allIntegrations];
        break;
    }
  }

  private loadIntegrations() {
    this.stateService.showSpinner();
    this.distributorOnboardingFacade.getIntegrations();

    this.distributorOnboardingFacade.isLoadIntegrationsFailure$.pipe(take(1)).subscribe((_) => {
      this.isLoading = false;
      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to load integrations.', 'error'));
    });
  }

  private loadIntegrationDetails(integrationId: string) {
    this.showInternalSpinner = true;
    this.selectedIntegrationId = integrationId;

    this.distributorOnboardingFacade.getIntegrationDetails(integrationId);

    this.distributorOnboardingFacade.isLoadIntegrationDetailsFailure$.pipe(take(1)).subscribe((_) => {
      this.showInternalSpinner = false;
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to load integration details.', 'error'));
    });
  }

  private deleteComment() {
    this.sharedApi.onSubmit$.pipe(takeUntil(this.destroy$)).subscribe((_) => {
      this.showInternalSpinner = true;

      const request = {
        op: 'add',
        path: '/IsDeleted',
        value: true,
      } as PatchOperation;

      this.distributorOnboardingFacade.updateComment(this.commentId, [request]);

      this.distributorOnboardingFacade.isModifyCommentSuccess$.pipe(take(1)).subscribe((_) => {
        this.stateService.showToastMessage(new ToastMessageConfig('Comment deleted successfully.', 'success'));

        this.loadIntegrationDetails(this.integrationDetails.integrationId);
      });

      this.distributorOnboardingFacade.isModifyCommentFailure$.pipe(take(1)).subscribe((_) => {
        this.showInternalSpinner = false;
        this.stateService.showToastMessage(new ToastMessageConfig('Failed to delete comment.', 'error'));
      });
    });

    this.sharedApi.onCancel$.pipe(takeUntil(this.destroy$)).subscribe((_) => {
      this.commentId = '';
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
