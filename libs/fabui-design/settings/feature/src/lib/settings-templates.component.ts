import { Component, signal, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcIconComponent,
  ModusWcBadgeComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { formatFilterCountAriaLabel, formatFilterCountDisplay } from '@hcworkspace/fabui-design/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

export interface WorkshopFilter {
  id: string;
  name: string;
}

export enum TemplateType {
  WorkPackage = 'Work Package',
  Project = 'Project',
  Inspection = 'Inspection',
  Report = 'Report',
  Workflow = 'Workflow',
}

interface TemplateField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'checkbox';
  required: boolean;
  defaultValue?: string;
}

export interface Template {
  id: string;
  name: string;
  type: TemplateType;
  description: string;
  usageCount: number;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  fields?: TemplateField[];
}

@Component({
  selector: 'fabui-settings-templates',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcIconComponent,
    ModusWcBadgeComponent,
  ],
  templateUrl: './settings-templates.component.html',
  styleUrls: ['./settings-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsTemplatesComponent {
  readonly formatFilterCountDisplay = formatFilterCountDisplay;
  readonly formatFilterCountAriaLabel = formatFilterCountAriaLabel;
  private toastService = inject(MepToastService);

  workshops = input<WorkshopFilter[]>([]);

  templates = signal<Template[]>([
    {
      id: 'tmp-1',
      name: 'Standard Work Package',
      type: TemplateType.WorkPackage,
      description: 'Standard template for fabrication work packages with all required fields',
      usageCount: 67,
      lastUsedAt: new Date('2024-11-25'),
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-09-15'),
      createdBy: 'John Doe',
    },
    {
      id: 'tmp-2',
      name: 'Rush Order Work Package',
      type: TemplateType.WorkPackage,
      description: 'Expedited work package template for rush orders with simplified workflow',
      usageCount: 23,
      lastUsedAt: new Date('2024-11-22'),
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-10-10'),
      createdBy: 'Jane Smith',
    },
    {
      id: 'tmp-3',
      name: 'Small Project Template',
      type: TemplateType.Project,
      description: 'Template for small-scale projects with basic milestones',
      usageCount: 45,
      lastUsedAt: new Date('2024-11-26'),
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-08-30'),
      createdBy: 'John Doe',
    },
    {
      id: 'tmp-4',
      name: 'Large Project Template',
      type: TemplateType.Project,
      description: 'Comprehensive template for large projects with detailed phases and checkpoints',
      usageCount: 18,
      lastUsedAt: new Date('2024-11-20'),
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-11-01'),
      createdBy: 'Emily Rodriguez',
    },
    {
      id: 'tmp-5',
      name: 'Quality Inspection Checklist',
      type: TemplateType.Inspection,
      description: 'Standard QC inspection checklist for fabricated components',
      usageCount: 89,
      lastUsedAt: new Date('2024-11-27'),
      createdAt: new Date('2024-02-15'),
      updatedAt: new Date('2024-10-20'),
      createdBy: 'David Thompson',
    },
    {
      id: 'tmp-6',
      name: 'Welding Inspection Report',
      type: TemplateType.Inspection,
      description: 'Detailed inspection report template for welded joints and assemblies',
      usageCount: 34,
      lastUsedAt: new Date('2024-11-24'),
      createdAt: new Date('2024-03-01'),
      updatedAt: new Date('2024-09-25'),
      createdBy: 'Jessica Martinez',
    },
    {
      id: 'tmp-7',
      name: 'Daily Production Report',
      type: TemplateType.Report,
      description: 'Daily summary of production activities and metrics',
      usageCount: 156,
      lastUsedAt: new Date('2024-11-27'),
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-07-15'),
      createdBy: 'Jane Smith',
    },
    {
      id: 'tmp-8',
      name: 'Monthly Performance Report',
      type: TemplateType.Report,
      description: 'Monthly KPI and performance metrics report',
      usageCount: 12,
      lastUsedAt: new Date('2024-11-01'),
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-06-20'),
      createdBy: 'Emily Rodriguez',
    },
    {
      id: 'tmp-9',
      name: 'Custom Fabrication Workflow',
      type: TemplateType.Workflow,
      description: 'Step-by-step workflow for custom fabrication projects',
      usageCount: 41,
      lastUsedAt: new Date('2024-11-23'),
      createdAt: new Date('2024-02-20'),
      updatedAt: new Date('2024-10-05'),
      createdBy: 'John Doe',
    },
    {
      id: 'tmp-10',
      name: 'Standard Assembly Workflow',
      type: TemplateType.Workflow,
      description: 'Standardized workflow for assembly operations',
      usageCount: 52,
      lastUsedAt: new Date('2024-11-25'),
      createdAt: new Date('2024-02-20'),
      updatedAt: new Date('2024-09-10'),
      createdBy: 'Emily Rodriguez',
    },
  ]);

  templateSearchQuery = signal('');
  templateTypeFilter = signal<TemplateType | 'all'>('all');
  showTemplateTypeDropdown = signal(false);
  templateTypeOptions = Object.values(TemplateType);

  filteredTemplates = computed(() => {
    let filtered = this.templates();
    const query = this.templateSearchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(
        (t) => t.name.toLowerCase().includes(query) || t.description.toLowerCase().includes(query)
      );
    }
    if (this.templateTypeFilter() !== 'all') {
      filtered = filtered.filter((t) => t.type === this.templateTypeFilter());
    }
    return filtered;
  });

  groupedTemplates = computed(() => {
    const filtered = this.filteredTemplates();
    const groups: { type: TemplateType; templates: Template[] }[] = [];
    this.templateTypeOptions.forEach((type) => {
      const typeTemplates = filtered.filter((t) => t.type === type);
      if (typeTemplates.length > 0) {
        groups.push({ type, templates: typeTemplates });
      }
    });
    return groups;
  });

  toggleTemplateTypeDropdown(): void {
    this.showTemplateTypeDropdown.update((v) => !v);
  }

  selectTemplateType(type: TemplateType | 'all'): void {
    this.templateTypeFilter.set(type);
    this.showTemplateTypeDropdown.set(false);
  }

  getTemplateTypeLabel(): string {
    return this.templateTypeFilter() === 'all' ? 'All Types' : this.templateTypeFilter();
  }

  hasActiveTemplateFilters(): boolean {
    return this.templateSearchQuery() !== '' || this.templateTypeFilter() !== 'all';
  }

  clearTemplateFilters(): void {
    this.templateSearchQuery.set('');
    this.templateTypeFilter.set('all');
  }

  onCreateTemplate(): void {
    this.toastService.info('Create template functionality coming soon!');
  }

  onEditTemplate(template: Template): void {
    this.toastService.info(`Edit ${template.name} - functionality coming soon!`);
  }

  onDeleteTemplate(template: Template): void {
    if (
      confirm(
        `Are you sure you want to delete the "${template.name}" template?\n\nThis template has been used ${template.usageCount} times.`
      )
    ) {
      this.templates.update((t) => t.filter((x) => x.id !== template.id));
      this.toastService.success(`Template "${template.name}" has been deleted`);
    }
  }

  onDuplicateTemplate(template: Template): void {
    this.toastService.info(`Duplicate ${template.name} - functionality coming soon!`);
  }

  onTemplateSearchChange(event: { detail?: { value?: string } | string; target?: { value?: string } }): void {
    const value =
      event.detail && typeof event.detail === 'object' && 'value' in event.detail
        ? (event.detail as { value?: string }).value
        : (event.detail ?? event.target?.value ?? '');
    this.templateSearchQuery.set(String(value ?? ''));
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
}
