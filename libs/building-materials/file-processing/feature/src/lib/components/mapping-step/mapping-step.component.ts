import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';
import { DxDataGridModule, DxTagBoxModule } from 'devextreme-angular';
import {
  IGNORE_TARGET_FIELD,
  MAPPING_STEP_ORIGIN_ICON,
  CONFIDENCE_THRESHOLDS,
  MappingField,
  MappingOrigin,
  MappingStepStatus,
  TargetField,
  ConfidenceLevel,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { toSignal } from '@angular/core/rxjs-interop';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SampleValuesOverflowDirective } from '../../directives/sample-values-overflow.directive';

@Component({
  selector: 'mep-mapping-step',
  imports: [DxDataGridModule, DxTagBoxModule, SharedUserInterfaceMepSpinnerModule, SampleValuesOverflowDirective],
  templateUrl: './mapping-step.component.html',
  styleUrls: ['./mapping-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MappingStepComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly navigationService = inject(FileProcessingNavigationService);

  private readonly hasMappingChanged = toSignal(this.fileProcessingFacade.hasMappingChanged$, { initialValue: false });

  private readonly originalFileMapping = toSignal(this.fileProcessingFacade.originalFileMapping$);
  private readonly fileMapping = toSignal(this.fileProcessingFacade.fileMapping$);
  readonly mappingRows = computed(() =>
    (this.fileMapping()?.mappings ?? []).map((row) => ({
      ...row,
      targetFields: row.ignored ? [IGNORE_TARGET_FIELD.name] : row.targetFields,
    }))
  );
  readonly defaultTargetFields = toSignal(this.fileProcessingFacade.targetFields$, { initialValue: [] });

  readonly mappingOrigin = MappingOrigin;
  readonly MAPPING_STEP_ORIGIN_ICON = MAPPING_STEP_ORIGIN_ICON;
  readonly mappingStepStatus = MappingStepStatus;
  readonly IGNORE_TARGET_FIELD = IGNORE_TARGET_FIELD;

  readonly rowDropdownItems = computed(() => {
    const defaults = this.defaultTargetFields();
    const defaultsByName = new Map(defaults.map((field) => [field.name, field]));
    return (this.originalFileMapping()?.mappings ?? []).map((row) =>
      this.buildRowDropdownGroups(row, defaults, defaultsByName)
    );
  });

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasMappingChanged()) {
      event.preventDefault();
    }
  }

  canDeactivate(): boolean {
    if (this.navigationService.skipGuard()) {
      return true;
    }
    if (!this.hasMappingChanged()) {
      return true;
    }
    return window.confirm('You have unsaved changes. Are you sure you want to leave?');
  }

  ngOnInit(): void {
    this.navigationService.resetSkipGuard();
    const fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? '';
    this.fileProcessingFacade.getTargetFields();
    this.fileProcessingFacade.getFileMapping(fileId);
  }

  ngOnDestroy(): void {
    this.fileProcessingFacade.clearFileMapping();
  }

  getStatus = (rowData: { ignored: boolean; targetFields: string[] }): string => {
    if (rowData.ignored || rowData.targetFields?.includes(IGNORE_TARGET_FIELD.name)) {
      return MappingStepStatus.Ignored;
    }

    return rowData.targetFields?.length > 0 ? MappingStepStatus.Mapped : MappingStepStatus.Unmapped;
  };

  getConfidenceClass(confidence: number): ConfidenceLevel {
    if (confidence >= CONFIDENCE_THRESHOLDS.HIGH) {
      return ConfidenceLevel.High;
    }

    if (confidence >= CONFIDENCE_THRESHOLDS.MEDIUM) {
      return ConfidenceLevel.Medium;
    }

    return ConfidenceLevel.Low;
  }

  removeTag(rowIndex: number, tagValue: string, event: MouseEvent): void {
    event.stopPropagation();
    const newTargetFields = this.mappingRows()[rowIndex].targetFields.filter((f) => f !== tagValue);
    this.applyRowChanges(rowIndex, newTargetFields);
  }

  onTargetFieldsChanged(rowIndex: number, value: string[]): void {
    const newTargetFields = this.resolveTargetFields(this.mappingRows()[rowIndex].targetFields, value);
    this.applyRowChanges(rowIndex, newTargetFields);
  }

  private applyRowChanges(rowIndex: number, newTargetFields: string[]): void {
    const changes = {
      targetFields: newTargetFields,
      origin: this.getMappedByOrigin(rowIndex, newTargetFields),
      ignored: newTargetFields.includes(IGNORE_TARGET_FIELD.name),
    };
    this.fileProcessingFacade.updateMappingRow(rowIndex, changes);
  }

  private buildRowDropdownGroups(row: MappingField, defaults: TargetField[], defaultsByName: Map<string, TargetField>) {
    const aiNames = new Set<string>();
    const aiSuggested = (row.suggestedTargetFields ?? []).map((suggested) => {
      aiNames.add(suggested.name);
      return { ...suggested, required: defaultsByName.get(suggested.name)?.required ?? false };
    });
    const nonSuggested = defaults.filter((field) => !aiNames.has(field.name));
    return [
      { key: '', items: [IGNORE_TARGET_FIELD] },
      ...(aiSuggested.length > 0 ? [{ key: 'Suggested', items: aiSuggested }] : []),
      { key: '', items: nonSuggested },
    ];
  }

  private resolveTargetFields(currentFields: string[], newValue: string[]): string[] {
    const wasIgnored = currentFields.includes(IGNORE_TARGET_FIELD.name);
    const hasIgnore = newValue.includes(IGNORE_TARGET_FIELD.name);

    if (!wasIgnored && hasIgnore) {
      return [IGNORE_TARGET_FIELD.name];
    }

    if (wasIgnored && newValue.length > 1) {
      return newValue.filter((value) => value !== IGNORE_TARGET_FIELD.name);
    }

    return [...newValue];
  }

  private getMappedByOrigin(rowIndex: number, newTargetFields: string[]): MappingOrigin | null {
    if (newTargetFields.length === 0) {
      return null;
    }

    if (newTargetFields.includes(IGNORE_TARGET_FIELD.name)) {
      return MappingOrigin.Manual;
    }

    const originalRow = this.originalFileMapping()?.mappings[rowIndex];
    const originalFields = originalRow?.targetFields ?? [];
    const originalOrigin = originalRow?.origin;

    const isSameAsOriginal =
      newTargetFields.length === originalFields.length && newTargetFields.every((f) => originalFields.includes(f));

    if (isSameAsOriginal && originalOrigin === MappingOrigin.Ai) {
      return MappingOrigin.Ai;
    }

    if (isSameAsOriginal && originalOrigin === MappingOrigin.Dictionary) {
      return MappingOrigin.Dictionary;
    }

    return MappingOrigin.Manual;
  }
}
