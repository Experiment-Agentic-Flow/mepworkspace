import { ChangeDetectionStrategy, Component, EventEmitter, OnDestroy, OnInit, Output, Signal } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails, QuantityMappingDetail, Template, TemplateOptions } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { combineLatest, distinctUntilChanged, filter, firstValueFrom, map, Observable, Subject, take, takeUntil } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { AddModelSteps } from '../../assets/default-data/add-model-steps';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '@hcworkspace/livecount/models/feature';
import { AddModelDialogService } from '../../services/add-model-dialog.service';
import { DialogService } from '@ngneat/dialog';
import { SaveTemplateComponent } from '../save-template/save-template.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({
  selector: 'mep-add-models',
  templateUrl: './add-models.component.html',
  styleUrls: ['./add-models.component.scss'],
  providers: [AddModelDialogService],
  standalone: false
})
export class AddModelsComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  isMetricJob: boolean = false;
  selectedModelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  };
  selectedTemplate?: Template;
  templates$ = this.modelsFacade.templates$.pipe(
    map((templates) => [...templates].sort((a, b) => a.name.localeCompare(b.name)))
  );
  public currentStep: AddModelSteps = AddModelSteps.ModelSelection;
  public addModelSteps = AddModelSteps;
  public readonly isTemplateFlagEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.LC_AddModelTemplate
  );
  public isInitialStateChanged$ = this.addModelDialogService.isInitialStateChanged$;
  public isSaveAsNewTemplateProcessInitiated = false;
  public saveAsTemplateName = '';
  public templateOptions = TemplateOptions;
  private unsubscribe$ = new Subject<void>();
  templateEdited: boolean = false;
  public hasChanges = false;

  constructor(
    private modelsFacade: ModelsFacade,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
    private dialog: DialogService,
    private dialogService: MepDialogService,
    private mepDialogService: MepDialogService,
    private addModelDialogService: AddModelDialogService,
    private readonly mepToastService: MepToastService,
    private readonly translocoService: TranslocoService
  ) {
    this.estimatesApi.selectedEstimate$
      .pipe(
        filter((selectedEstimate) => !!selectedEstimate),
        take(1)
      )
      .subscribe((selectedEstimate) => {
        this.isMetricJob = selectedEstimate.measurementSystem === MeasurementSystem.MetricScale;
      });
  }

  public ngOnInit(): void {
    this.modelsFacade.getAllTemplates();

    this.addModelDialogService.selectedTemplate$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedTemplate) => {
      this.selectedTemplate = selectedTemplate;
    });

    this.addModelDialogService.templateEdited$.pipe(distinctUntilChanged()).subscribe((edited) => {
      this.templateEdited = edited;
    
    });

  }

  continueToAddItemTypes(selectedModelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  }) {
    this.selectedModelDetails = selectedModelDetails;
    this.moveToNextStep();
  }

  async addModel(): Promise<void> {
    this.emitClose();
    await this.checkAndSaveTemplate();
    this.processModel();
  }

  private async checkAndSaveTemplate(): Promise<void> {
    if (!this.selectedTemplate && this.isTemplateFlagEnabled()) {
      const template = await this.showSaveTemplatePrompt();
      if (template) {
        this.modelsFacade.saveTemplate(template);
      }
    }
  }

  private async showSaveTemplatePrompt(): Promise<Template | null> {
    const templateName = await firstValueFrom(this.dialog.open(SaveTemplateComponent, { width: '550px' }).afterClosed$);
    if (!templateName) return null;

    const selectedData = await this.getCurrentSelectedData();
    return {
      id: null,
      name: templateName,
      itemTypes: selectedData.selectedItemTypes,
      modelProperties: selectedData.selectedProperties,
      quantityMappings: selectedData.mappedQuantities,
      groupProperties: selectedData.selectedToiBuilderProperties,
    };
  }

  async processModel(): Promise<void> {
    const selectedData = await this.getCurrentSelectedData();
    Promise.all(this.selectedModelDetails.allFilesPromises)
      .then((files) => {
        if (files.length > 0) {
          files.forEach((file) => {
            let base64data: string;
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file.blob);
            fileReader.onloadend = () => {
              base64data = fileReader.result as string;
              const model: AddModelDetails = {
                id: Guid.create().toString(),
                connectFileId: file.connectFileId,
                name: file.fileName,
                thumbnailPath: base64data,
                status: '0',
                createdDate: new Date().toUTCString(),
                estimateId: this.selectedModelDetails.selectedEstimateId,
                projectId: this.selectedModelDetails.selectedProjectId,
                customerId: this.selectedModelDetails.selectedCustomerId,
                groupProperties: selectedData.selectedToiBuilderProperties,
                itemTypes: selectedData.selectedItemTypes,
                modelProperties: selectedData.selectedProperties,
                quantityMappings: selectedData.mappedQuantities,
                isMetricJob: this.isMetricJob,
              };
              this.modelsFacade.addModel(model);
            };
          });
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }

  onTemplateChange(event: Template) {
    this.addModelDialogService.setSelectedTemplate(event);
  }

  public emitClose() {
    this.close.emit();
  }

  public moveToPreviousStep(): void {
    this.currentStep -= 1;
    this.isSaveAsNewTemplateProcessInitiated = false;
  }

  public moveToNextStep(): void {
    this.currentStep += 1;
    this.isSaveAsNewTemplateProcessInitiated = false;
  }

  public handleTemplateDelete(event: Event, template: Template): void {
    event.stopPropagation();
    this.deleteTemplate(template);
  }

  private async deleteTemplate(template: Template): Promise<void> {
    const confirmed = await this.showDeleteTemplateConfirmation(template);
    if (confirmed) {
      this.modelsFacade.deleteTemplate(template);
      const result = await firstValueFrom(this.modelsFacade.templateDeleteResponse$);
      
      if (result.isSuccess) {
        this.mepToastService.success(
          this.translocoService.translate(`${featureScopeName}.deleteTemplate.deleteSuccess`, 
          { templateName: template.name })
        );
      } else {
        this.mepToastService.error(
          this.translocoService.translate(`${featureScopeName}.deleteTemplate.deleteFail`)
        );
      }
    }
  }

  private async showDeleteTemplateConfirmation(template: Template): Promise<boolean> {
    const dialog = this.mepDialogService.customDialog({
      isCloseDisabled: true,
      dialogHeight: '174px',
      dialogMinHeight: '120px',
      dialogWidth: '420px',
      title: this.translocoService.translate(`${featureScopeName}.deleteTemplate.dialog.title`),
      message: this.translocoService.translate(`${featureScopeName}.deleteTemplate.dialog.description`, {
        templateName: template.name,
      }),
      primaryButtonText: this.translocoService.translate(`${featureScopeName}.deleteTemplate.dialog.delete`),
      secondaryButtonText: this.translocoService.translate(`${featureScopeName}.deleteTemplate.dialog.cancel`),
    });

    return firstValueFrom(dialog.afterClosed$);
  }

  public onTemplateOptionClicked(option: TemplateOptions): void {
    switch (option) {
      case TemplateOptions.saveAs:
        this.isSaveAsNewTemplateProcessInitiated = true;
        if (this.selectedTemplate) {
          const copyText = this.translocoService.translate(`${featureScopeName}.${option}.copy`);
          this.saveAsTemplateName = `${this.selectedTemplate.name} (${copyText})`;
        }
        break;
      case TemplateOptions.discardChanges:
        
          this.showDiscardConfirmationDialog(this.selectedTemplate);
        
        break;
      default:
        break;
    }
  }

  private showDiscardConfirmationDialog(template:Template): void {
    const confirmDialog = this.dialogService.customDialog({
      isCloseDisabled: true,
      dialogHeight: '170px',
      dialogMinHeight: '120px',
      dialogWidth: '420px',
      title: this.translocoService.translate('modelsFeature.discardChangesDialog.title'),
      message: this.translocoService.translate('modelsFeature.discardChangesDialog.message', {templateName: template.name}),
      primaryButtonText: this.translocoService.translate('modelsFeature.discardChangesDialog.discard'),
      secondaryButtonText: this.translocoService.translate('modelsFeature.discardChangesDialog.cancel'),
    });

    confirmDialog.afterClosed$.subscribe((confirmed) => {
      if (confirmed) {
        this.addModelDialogService.resetToInitialState();

      }
    });
  }

  public async onTemplateSaveAsConfirmation(confirmed: boolean): Promise<void> {
    if (confirmed) {
      const selectedData = await this.getCurrentSelectedData();
      const template = {
        id: null,
        name: this.saveAsTemplateName,
        itemTypes: selectedData.selectedItemTypes,
        modelProperties: selectedData.selectedProperties,
        quantityMappings: selectedData.mappedQuantities,
        groupProperties: selectedData.selectedToiBuilderProperties,
      };
      this.modelsFacade.saveTemplate(template);
      const saveResponse = await firstValueFrom(this.modelsFacade.templateSaveResponse$);
      if (saveResponse.isSuccess) {
        const message = this.translocoService.translate(
          `${featureScopeName}.${this.templateOptions.saveAs}.successMessage`,
          { templateName: saveResponse.template.name }
        );
        this.mepToastService.success(message);
        this.addModelDialogService.setSelectedTemplate(saveResponse.template);
      } else {
        const message = this.translocoService.translate(
          `${featureScopeName}.${this.templateOptions.saveAs}.failMessage`
        );
        this.mepToastService.error(message);
      }
    }
    this.isSaveAsNewTemplateProcessInitiated = false;
    this.saveAsTemplateName = '';
  }

  private async getCurrentSelectedData(): Promise<{
    selectedItemTypes: string[];
    selectedProperties: string[];
    selectedToiBuilderProperties: string[];
    mappedQuantities: QuantityMappingDetail[];
  }> {
    return firstValueFrom(
      combineLatest([
        this.addModelDialogService.selectedItemTypes$,
        this.addModelDialogService.selectedModelProperties$,
        this.addModelDialogService.selectedQuantityFieldMappings$,
        this.addModelDialogService.selectedToiBuilderProperties$,
      ]).pipe(
        map(
          ([
            selectedItemTypes,
            selectedModelProperties,
            selectedQuantityFieldMappings,
            selectedToiBuilderProperties,
          ]) => ({
            selectedItemTypes: selectedItemTypes.map((itemType) => itemType.id),
            selectedProperties: selectedModelProperties.map((property) => property.id),
            mappedQuantities: selectedQuantityFieldMappings
              .filter((quantity) => quantity.mappingFields.length > 0)
              .map((quantity) => ({
                quantityName: quantity.id,
                mappingFields: quantity.mappingFields,
              })),
            selectedToiBuilderProperties,
          })
        )
      )
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}