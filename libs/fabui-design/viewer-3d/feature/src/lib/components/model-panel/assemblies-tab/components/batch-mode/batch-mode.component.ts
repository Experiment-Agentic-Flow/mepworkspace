import { ChangeDetectionStrategy, Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcCheckboxComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { DomainType, getNextAssemblyColor, ASSEMBLY_COLORS } from '@hcworkspace/fabui-design/shared/data-access';
import { AssemblyFormData } from '../assembly-form/assembly-form.component';

export interface BatchAssemblyGroup {
  id: string;
  name: string;
  elementIds: string[];
  domain: DomainType;
  color: string;
  isValid: boolean;
}

@Component({
  selector: 'fabui-batch-mode',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcTextInputComponent,
    ModusWcCheckboxComponent,
    ModusWcIconComponent,
    ModusWcInputLabelComponent,
  ],
  templateUrl: './batch-mode.component.html',
  styleUrl: './batch-mode.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BatchModeComponent {
  // Inputs
  readonly selectedElementIds = input<string[]>([]);
  readonly usedColors = input<string[]>([]);

  // Outputs
  readonly batchModeToggled = output<boolean>();
  readonly groupsCreated = output<AssemblyFormData[]>();
  readonly cancelRequested = output<void>();

  // Local state
  readonly batchModeEnabled = signal(false);
  readonly splitBy = signal<'run' | 'system' | 'selection'>('run');
  readonly groups = signal<BatchAssemblyGroup[]>([]);

  // Domain labels
  private domainLabels: Record<DomainType, string> = {
    [DomainType.None]: 'None',
    [DomainType.Pipe]: 'Piping',
    [DomainType.Duct]: 'Ductwork',
    [DomainType.Electrical]: 'Electrical',
  };

  // Computed
  readonly validGroupCount = computed(() => this.groups().filter((g) => g.isValid).length);

  readonly canCreateAll = computed(() => this.groups().length > 0 && this.groups().every((g) => g.isValid));

  toggleBatchMode(): void {
    const newValue = !this.batchModeEnabled();
    this.batchModeEnabled.set(newValue);

    if (newValue) {
      // Initialize groups from selection
      this.initializeGroups();
    } else {
      this.groups.set([]);
    }

    this.batchModeToggled.emit(newValue);
  }

  onSplitByChange(splitBy: 'run' | 'system' | 'selection'): void {
    this.splitBy.set(splitBy);
    this.initializeGroups();
  }

  onGroupNameChange(index: number, event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    const updatedGroups = [...this.groups()];
    updatedGroups[index] = {
      ...updatedGroups[index],
      name: value,
      isValid: value.trim().length > 0,
    };
    this.groups.set(updatedGroups);
  }

  removeGroup(index: number): void {
    const updatedGroups = this.groups().filter((_, i) => i !== index);
    this.groups.set(updatedGroups);
  }

  cancelBatch(): void {
    this.batchModeEnabled.set(false);
    this.groups.set([]);
    this.cancelRequested.emit();
  }

  createAllAssemblies(): void {
    const validGroups = this.groups().filter((g) => g.isValid);
    const formDataList: AssemblyFormData[] = validGroups.map((group) => ({
      name: group.name,
      domain: group.domain,
      workPackageId: null,
      color: group.color,
    }));

    this.groupsCreated.emit(formDataList);

    // Reset batch mode
    this.batchModeEnabled.set(false);
    this.groups.set([]);
  }

  getDomainLabel(domain: DomainType): string {
    return this.domainLabels[domain] || 'Unknown';
  }

  private initializeGroups(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length === 0) {
      this.groups.set([]);
      return;
    }

    // For now, create one group per batch split type
    // In a full implementation, this would analyze element connectivity
    const splitBy = this.splitBy();
    const usedColors = this.usedColors();

    let newGroups: BatchAssemblyGroup[];

    switch (splitBy) {
      case 'run':
        // Split by continuous runs (simplified: just split into chunks)
        newGroups = this.splitIntoChunks(elementIds, 10, usedColors);
        break;
      case 'system':
        // Split by system (simplified: just one group)
        newGroups = [
          {
            id: `group-${Date.now()}`,
            name: `Assembly ${Date.now().toString().slice(-4)}`,
            elementIds: elementIds,
            domain: DomainType.Pipe,
            color: getNextAssemblyColor(usedColors),
            isValid: true,
          },
        ];
        break;
      case 'selection':
      default:
        // One group for entire selection
        newGroups = [
          {
            id: `group-${Date.now()}`,
            name: `Assembly ${Date.now().toString().slice(-4)}`,
            elementIds: elementIds,
            domain: DomainType.Pipe,
            color: getNextAssemblyColor(usedColors),
            isValid: true,
          },
        ];
        break;
    }

    this.groups.set(newGroups);
  }

  private splitIntoChunks(elementIds: string[], chunkSize: number, usedColors: string[]): BatchAssemblyGroup[] {
    const chunks: BatchAssemblyGroup[] = [];
    let colorIndex = 0;

    for (let i = 0; i < elementIds.length; i += chunkSize) {
      const chunkElements = elementIds.slice(i, i + chunkSize);
      const color = ASSEMBLY_COLORS[colorIndex % ASSEMBLY_COLORS.length];
      colorIndex++;

      chunks.push({
        id: `group-${Date.now()}-${i}`,
        name: `Assembly-${chunks.length + 1}`,
        elementIds: chunkElements,
        domain: DomainType.Pipe,
        color,
        isValid: true,
      });
    }

    return chunks;
  }
}
