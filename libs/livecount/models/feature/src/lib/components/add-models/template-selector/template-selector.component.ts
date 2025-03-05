import { Component, EventEmitter, Input, Output, Signal } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { combineLatest, distinctUntilChanged, firstValueFrom, map, ObservableInput, Subject, takeUntil } from 'rxjs';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';
import { QuantityMappingDetail, Template, TemplateOptions } from '@hcworkspace/livecount/models/model';
import { featureScopeName } from '../../../transloco.scope';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '@hcworkspace/livecount/models/feature';

@Component({
  selector: 'mep-add-model-template-selector',
  templateUrl: './template-selector.component.html',
  styleUrls: ['./template-selector.component.scss'],
  standalone: false,
})
export class TemplateSelectorComponent {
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
  constructor(
    private modelsFacade: ModelsFacade,
    private addModelDialogService: AddModelDialogService,
    private readonly translocoService: TranslocoService,
    private readonly mepToastService: MepToastService,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  public ngOnInit(): void {
    this.addModelDialogService.selectedTemplate$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedTemplate) => {
      this.selectedTemplate = selectedTemplate;
    });

    this.addModelDialogService.templateEdited$.pipe(distinctUntilChanged()).subscribe((edited) => {
      this.templateEdited = edited;
    });
  }

  onTemplateChange(event: Template) {
    this.addModelDialogService.setSelectedTemplate(event);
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

  public async updateTemplate(): Promise<void> {
    const selectedData = this.addModelDialogService.getCurrentSelectedData();
    const template = {
      ...this.selectedTemplate,
      itemTypes: selectedData.selectedItemTypes,
      modelProperties: selectedData.selectedProperties,
      quantityMappings: selectedData.mappedQuantities,
      groupProperties: selectedData.selectedToiBuilderProperties,
    };
    this.modelsFacade.updateTemplate(template);
    const updateResponse = await firstValueFrom(this.modelsFacade.templateSaveChangesResponse$);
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
}
