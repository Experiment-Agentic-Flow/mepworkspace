import { Component, OnDestroy, OnInit, Input } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { distinctUntilChanged, firstValueFrom, map, Subject, takeUntil } from 'rxjs';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';
import { Template, TemplateOptions } from '@hcworkspace/livecount/models/model';
import { featureScopeName } from '../../../transloco.scope';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({
  selector: 'mep-add-model-template',
  templateUrl: './template.component.html',
  styleUrls: ['./template.component.scss'],
  standalone: false,
})
export class TemplateComponent implements OnInit, OnDestroy {
  selectedTemplate?: Template;
  templateEdited: boolean = false;
  public isInitialStateChanged$ = this.addModelDialogService.isInitialStateChanged$;
  public isSaveAsNewTemplateProcessInitiated = false;
  public saveAsTemplateName = '';
  public templateOptions = TemplateOptions;
  private unsubscribe$ = new Subject<void>();
  templates$ = this.modelsFacade.templates$.pipe(
    map((templates) => [...templates].sort((a, b) => a.name.localeCompare(b.name)))
  );
  @Input() enableTemplate: boolean;
  constructor(
    private modelsFacade: ModelsFacade,
    private addModelDialogService: AddModelDialogService,
    private readonly translocoService: TranslocoService,
    private readonly mepToastService: MepToastService,
    private mepDialogService: MepDialogService
  ) {}

  public ngOnInit(): void {
    this.modelsFacade.getAllTemplates();
    this.addModelDialogService.selectedTemplate$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedTemplate) => {
      this.selectedTemplate = selectedTemplate;
    });

    this.addModelDialogService.templateEdited$
      .pipe(takeUntil(this.unsubscribe$), distinctUntilChanged())
      .subscribe((edited) => {
        this.templateEdited = edited;
      });
  }

  onTemplateChange(event: Template) {
    this.addModelDialogService.setSelectedTemplate(event);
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
          this.translocoService.translate(`${featureScopeName}.deleteTemplate.deleteSuccess`, {
            templateName: template.name,
          })
        );
      } else {
        this.mepToastService.error(this.translocoService.translate(`${featureScopeName}.deleteTemplate.deleteFail`));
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
      case TemplateOptions.saveChanges:
        this.updateTemplate();
        break;
      case TemplateOptions.discardChanges:
        this.discardChanges();
        break;
      default:
        break;
    }
  }

  public async onTemplateSaveAsConfirmation(confirmed: boolean): Promise<void> {
    if (confirmed) {
      const selectedData = this.addModelDialogService.getCurrentSelectedData();
      const template = {
        id: null,
        name: this.saveAsTemplateName,
        itemTypes: selectedData.selectedItemTypes,
        // modelProperties: selectedData.selectedProperties,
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

  private async updateTemplate(): Promise<void> {
    const selectedData = this.addModelDialogService.getCurrentSelectedData();

    const template: Template = {
      id: this.selectedTemplate?.id,
      name: this.selectedTemplate?.name,
      itemTypes: selectedData.selectedItemTypes,
      // modelProperties: selectedData.selectedProperties,
      quantityMappings: selectedData.mappedQuantities,
      groupProperties: selectedData.selectedToiBuilderProperties,
    };

    this.modelsFacade.updateTemplate(template);
    const updateResponse = await firstValueFrom(this.modelsFacade.templateUpdateResponse$);
    if (updateResponse.isSuccess) {
      const message = this.translocoService.translate(
        `${featureScopeName}.${this.templateOptions.saveChanges}.successMessage`,
        { templateName: updateResponse.template.name }
      );
      this.mepToastService.success(message);
      this.addModelDialogService.setSelectedTemplate(updateResponse.template);
    } else {
      const message = this.translocoService.translate(
        `${featureScopeName}.${this.templateOptions.saveChanges}.failMessage`
      );
      this.mepToastService.error(message);
    }
  }

  async discardChanges() {
    const confirmed = await this.showDiscardConfirmationDialog();
    if (confirmed) {
      this.addModelDialogService.discardChangesToTemplate();
    }
  }

  private async showDiscardConfirmationDialog(): Promise<boolean> {
    const confirmDialog = this.mepDialogService.customDialog({
      isCloseDisabled: true,
      dialogHeight: '170px',
      dialogMinHeight: '120px',
      dialogWidth: '420px',
      title: this.translocoService.translate('modelsFeature.discardChangesDialog.title'),
      message: this.translocoService.translate('modelsFeature.discardChangesDialog.message', {
        templateName: this.selectedTemplate.name,
      }),
      primaryButtonText: this.translocoService.translate('modelsFeature.discardChangesDialog.discard'),
      secondaryButtonText: this.translocoService.translate('modelsFeature.discardChangesDialog.cancel'),
    });
    return firstValueFrom(confirmDialog.afterClosed$);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
