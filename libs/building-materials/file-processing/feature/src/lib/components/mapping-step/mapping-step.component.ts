import { DecimalPipe } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, inject, linkedSignal, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DxDataGridModule, DxTagBoxModule, DxTooltipModule } from 'devextreme-angular';
import {
  IGNORE_TARGET_FIELD,
  MAPPING_STEP_ORIGIN_ICON,
  MappingOrigin,
  MappingStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { toSignal } from '@angular/core/rxjs-interop';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-mapping-step',
  imports: [DecimalPipe, DxDataGridModule, DxTagBoxModule, DxTooltipModule, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './mapping-step.component.html',
  styleUrls: ['./mapping-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MappingStepComponent implements OnInit {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly route = inject(ActivatedRoute);

  private readonly fileMapping = toSignal(this.fileProcessingFacade.fileMapping$);
  readonly mappingRows = linkedSignal(() => this.fileMapping()?.mappings ?? []);
  readonly defaultTargetFields = toSignal(this.fileProcessingFacade.targetFields$, { initialValue: [] });
  readonly suggestedTargetFields = toSignal(this.fileProcessingFacade.suggestedTargetFields$, { initialValue: [] });

  readonly mappingOrigin = MappingOrigin;
  readonly MAPPING_STEP_ORIGIN_ICON = MAPPING_STEP_ORIGIN_ICON;
  readonly mappingStepStatus = MappingStepStatus;
  readonly IGNORE_TARGET_FIELD = IGNORE_TARGET_FIELD;

  readonly targetFields = computed(() => [
    { key: '', items: [IGNORE_TARGET_FIELD] },
    ...(this.suggestedTargetFields().length > 0 ? [{ key: 'Suggested', items: this.suggestedTargetFields() }] : []),
    { key: '', items: this.defaultTargetFields() },
  ]);

  readonly statusCounts = computed(() => {
    const rows = this.mappingRows();
    return {
      mapped: rows.filter((r) => this.getStatus(r) === MappingStepStatus.Mapped).length,
      unmapped: rows.filter((r) => this.getStatus(r) === MappingStepStatus.Unmapped).length,
      ignored: rows.filter((r) => this.getStatus(r) === MappingStepStatus.Ignored).length,
    };
  });

  constructor() {
    effect(() => this.fileProcessingFacade.updateMappingStatusCounts(this.statusCounts()));
  }

  ngOnInit(): void {
    const fileId = this.route.parent?.snapshot.paramMap.get('fileId') ?? '';
    this.fileProcessingFacade.getTargetFields();
    this.fileProcessingFacade.getSuggestedTargetFields();
    this.fileProcessingFacade.getFileMapping(fileId);
  }

  getStatus = (rowData: { ignored: boolean; targetFields: string[] }): string => {
    if (rowData.ignored || rowData.targetFields?.includes(IGNORE_TARGET_FIELD.name)) {
      return MappingStepStatus.Ignored;
    }

    return rowData.targetFields?.length > 0 ? MappingStepStatus.Mapped : MappingStepStatus.Unmapped;
  };

  getConfidenceClass(confidence: number): string {
    if (confidence >= 0.75) {
      return 'high';
    }

    if (confidence >= 0.2) {
      return 'medium';
    }

    return 'low';
  }

  removeTag(rowIndex: number, tagValue: string, event: MouseEvent): void {
    event.stopPropagation();
    this.mappingRows.update((rows) => {
      const newTargetFields = rows[rowIndex].targetFields.filter((f) => f !== tagValue);
      return this.updateRowAt(rows, rowIndex, {
        targetFields: newTargetFields,
        origin: this.getMappedByOrigin(rowIndex, newTargetFields),
      });
    });
  }

  onTargetFieldsChanged(rowIndex: number, value: string[]): void {
    this.mappingRows.update((rows) => {
      const newTargetFields = this.resolveTargetFields(rows[rowIndex].targetFields, value);
      return this.updateRowAt(rows, rowIndex, {
        targetFields: newTargetFields,
        origin: this.getMappedByOrigin(rowIndex, newTargetFields),
      });
    });
  }

  private updateRowAt<T>(rows: T[], index: number, changes: Partial<T>): T[] {
    return rows.map((row, i) => (i === index ? { ...row, ...changes } : row));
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

    const originalRow = this.fileMapping()?.mappings[rowIndex];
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
