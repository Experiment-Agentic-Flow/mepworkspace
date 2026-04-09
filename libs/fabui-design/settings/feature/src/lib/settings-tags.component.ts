import { Component, signal, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcSelectComponent,
  ModusWcCheckboxComponent,
  ModusWcTextareaComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcRadioComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { ModalComponent, UsageCountBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

export interface WorkshopFilter {
  id: string;
  name: string;
}

export enum EntityType {
  Project = 'project',
  WorkPackage = 'work-package',
  Assembly = 'assembly',
  TeamMember = 'team-member',
  Equipment = 'equipment',
  Material = 'material',
  Station = 'station',
  Department = 'department',
}

export enum TagCategory {
  Priority = 'Priority',
  Status = 'Status',
  Type = 'Type',
  Department = 'Department',
  Skill = 'Skill',
  Equipment = 'Equipment',
  Material = 'Material',
  Quality = 'Quality',
  Custom = 'Custom',
  Location = 'Location',
  Customer = 'Customer',
  Phase = 'Phase',
  Certification = 'Certification',
  WorkArea = 'Work Area',
  DeliverySchedule = 'Delivery Schedule',
  ProjectType = 'Project Type',
  MaterialType = 'Material Type',
}

export enum TagType {
  UserDefined = 'User Defined',
  Status = 'Status',
  Priority = 'Priority',
  Count = 'Count & Metric',
  Department = 'Department',
  Action = 'Action',
  Scope = 'Scope & Metadata',
  User = 'User Avatar',
}

type TagScope = 'global' | 'workshop' | 'project';

export interface Tag {
  id: string;
  name: string;
  tagType?: TagType;
  category: TagCategory;
  color: string;
  description?: string;
  scope: TagScope;
  workshopId?: string;
  projectId?: string;
  applicableTo: EntityType[];
  parentTagId?: string;
  usageCount: number;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isGlobal: boolean;
}

interface CategoryGroup {
  category: TagCategory;
  tags: Tag[];
}

@Component({
  selector: 'fabui-settings-tags',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcSelectComponent,
    ModusWcCheckboxComponent,
    ModusWcTextareaComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    ModusWcRadioComponent,
    ModusWcInputLabelComponent,
    ModalComponent,
    UsageCountBadgeComponent,
  ],
  templateUrl: './settings-tags.component.html',
  styleUrls: ['./settings-tags.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsTagsComponent {
  private toastService = inject(MepToastService);

  readonly TagType = TagType;

  workshops = input<WorkshopFilter[]>([]);

  tags = signal<Tag[]>([
    {
      id: 't-1',
      name: 'Urgent',
      category: TagCategory.Priority,
      color: '#da212c',
      description: 'Requires immediate attention',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly],
      usageCount: 23,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-11-20'),
    },
    {
      id: 't-2',
      name: 'High',
      category: TagCategory.Priority,
      color: '#e87722',
      description: 'High priority',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly],
      usageCount: 45,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-11-22'),
    },
    {
      id: 't-3',
      name: 'Normal',
      category: TagCategory.Priority,
      color: '#0063a3',
      description: 'Normal priority',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly],
      usageCount: 89,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-11-25'),
    },
    {
      id: 't-4',
      name: 'Low',
      category: TagCategory.Priority,
      color: '#6a6e79',
      description: 'Low priority',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly],
      usageCount: 12,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-10-10'),
    },
    {
      id: 't-5',
      name: 'Active',
      category: TagCategory.Status,
      color: '#1e8a44',
      description: 'Currently active',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.TeamMember],
      usageCount: 67,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-11-26'),
    },
    {
      id: 't-6',
      name: 'Paused',
      category: TagCategory.Status,
      color: '#e87722',
      description: 'Temporarily paused',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.WorkPackage],
      usageCount: 15,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-11-15'),
    },
    {
      id: 't-7',
      name: 'Blocked',
      category: TagCategory.Status,
      color: '#da212c',
      description: 'Blocked by dependency',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly],
      usageCount: 8,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-11-10'),
    },
    {
      id: 't-8',
      name: 'Completed',
      category: TagCategory.Status,
      color: '#059669',
      description: 'Successfully completed',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.WorkPackage, EntityType.Assembly],
      usageCount: 134,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-20'),
      updatedAt: new Date('2024-11-27'),
    },
    {
      id: 't-9',
      name: 'Custom',
      category: TagCategory.Type,
      color: '#8B5CF6',
      description: 'Custom fabrication',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.Assembly],
      usageCount: 42,
      isGlobal: true,
      createdBy: 'John Doe',
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-11-23'),
    },
    {
      id: 't-10',
      name: 'Standard',
      category: TagCategory.Type,
      color: '#0063a3',
      description: 'Standard production',
      scope: 'global',
      applicableTo: [EntityType.Project, EntityType.Assembly],
      usageCount: 78,
      isGlobal: true,
      createdBy: 'John Doe',
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-11-24'),
    },
    {
      id: 't-13',
      name: 'Fabrication',
      category: TagCategory.Department,
      color: '#0063a3',
      description: 'Fabrication department',
      scope: 'workshop',
      workshopId: 'ws-1',
      applicableTo: [EntityType.WorkPackage, EntityType.TeamMember, EntityType.Station],
      usageCount: 156,
      isGlobal: false,
      createdBy: 'Jane Smith',
      createdAt: new Date('2024-02-10'),
      updatedAt: new Date('2024-11-26'),
    },
    {
      id: 't-14',
      name: 'Assembly',
      category: TagCategory.Department,
      color: '#1e8a44',
      description: 'Assembly department',
      scope: 'workshop',
      workshopId: 'ws-2',
      applicableTo: [EntityType.WorkPackage, EntityType.TeamMember, EntityType.Station],
      usageCount: 92,
      isGlobal: false,
      createdBy: 'Jane Smith',
      createdAt: new Date('2024-02-10'),
      updatedAt: new Date('2024-11-25'),
    },
    {
      id: 't-20',
      name: 'Quality Hold',
      category: TagCategory.Quality,
      color: '#da212c',
      description: 'On quality hold',
      scope: 'global',
      applicableTo: [EntityType.Assembly, EntityType.WorkPackage],
      usageCount: 5,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-03-15'),
      updatedAt: new Date('2024-11-18'),
    },
    {
      id: 't-30',
      name: 'Residential',
      category: TagCategory.ProjectType,
      color: '#22C55E',
      description: 'Residential project',
      scope: 'global',
      applicableTo: [EntityType.Project],
      usageCount: 45,
      isGlobal: true,
      createdBy: 'System',
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-11-24'),
    },
  ]);

  tagSearchQuery = signal('');
  categoryFilter = signal<TagCategory | 'all'>('all');
  showTagCategoryDropdown = signal(false);
  categoryOptions = Object.values(TagCategory);

  showTagModal = signal(false);
  editingTag = signal<Tag | null>(null);
  tagModalForm = signal({
    name: '',
    category: TagCategory.Custom,
    color: '#0063a3',
    description: '',
    scope: 'global' as TagScope,
    workshopId: undefined as string | undefined,
    projectId: undefined as string | undefined,
    applicableTo: [] as EntityType[],
    parentTagId: undefined as string | undefined,
  });

  entityTypeOptions = Object.values(EntityType);
  tagValidationErrors = signal<Record<string, string>>({});
  showTagAnalytics = signal(false);
  selectedTagForAnalytics = signal<Tag | null>(null);

  modusSemanticColors = [
    { value: '#1e8a44', label: 'Success / Active', token: '--modus-wc-color-success' },
    { value: '#0063a3', label: 'Primary / Normal', token: '--modus-wc-color-primary' },
    { value: '#fbad26', label: 'Secondary / Amber', token: '--modus-wc-color-secondary' },
    { value: '#e87722', label: 'Warning / High', token: '--modus-wc-color-warning' },
    { value: '#da212c', label: 'Danger / Urgent', token: '--modus-wc-color-danger' },
    { value: '#6a6e79', label: 'Tertiary / Low', token: '--modus-wc-color-tertiary' },
  ];

  tagsWithType = computed(() =>
    this.tags().map((tag) => ({
      ...tag,
      tagType: tag.tagType || this.getTagTypeFromCategory(tag.category),
    }))
  );

  filteredTags = computed(() => {
    let filtered = this.tagsWithType();
    const query = this.tagSearchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(
        (t) => t.name.toLowerCase().includes(query) || t.description?.toLowerCase().includes(query)
      );
    }
    if (this.categoryFilter() !== 'all') {
      filtered = filtered.filter((t) => t.category === this.categoryFilter());
    }
    return filtered;
  });

  groupedTags = computed(() => {
    const filtered = this.filteredTags();
    const groups: CategoryGroup[] = [];
    this.categoryOptions.forEach((category) => {
      const categoryTags = filtered.filter((t) => t.category === category);
      if (categoryTags.length > 0) {
        groups.push({ category, tags: categoryTags });
      }
    });
    return groups;
  });

  getTagTypeFromCategory(category: TagCategory): TagType {
    switch (category) {
      case TagCategory.Status:
        return TagType.Status;
      case TagCategory.Priority:
        return TagType.Priority;
      case TagCategory.Department:
        return TagType.Department;
      case TagCategory.Skill:
      case TagCategory.Location:
      case TagCategory.Phase:
      case TagCategory.Customer:
      case TagCategory.Certification:
      case TagCategory.WorkArea:
      case TagCategory.DeliverySchedule:
      case TagCategory.ProjectType:
      case TagCategory.MaterialType:
      case TagCategory.Custom:
        return TagType.UserDefined;
      case TagCategory.Equipment:
      case TagCategory.Material:
      case TagCategory.Quality:
        return TagType.Count;
      case TagCategory.Type:
        return TagType.Scope;
      default:
        return TagType.UserDefined;
    }
  }

  getCurrentTagType(): TagType {
    return this.getTagTypeFromCategory(this.tagModalForm().category);
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  toggleTagCategoryDropdown(): void {
    this.showTagCategoryDropdown.update((v) => !v);
  }

  selectTagCategory(category: TagCategory | 'all'): void {
    this.categoryFilter.set(category);
    this.showTagCategoryDropdown.set(false);
  }

  getTagCategoryLabel(): string {
    const filter = this.categoryFilter();
    return filter === 'all' ? 'All Categories' : this.formatTagCategory(filter);
  }

  formatTagCategory(category: TagCategory): string {
    return category.replace(/([A-Z])/g, ' $1').trim();
  }

  getCategorySelectOptions(): Array<{ label: string; value: string }> {
    return this.categoryOptions.map((cat) => ({
      label: this.formatTagCategory(cat),
      value: cat,
    }));
  }

  getWorkshopSelectOptions(): Array<{ label: string; value: string }> {
    return this.workshops().map((w) => ({ label: w.name, value: w.id }));
  }

  onWorkshopSelectChange(detail: unknown): void {
    const value = (detail as { value?: string })?.value ?? detail;
    this.onTagFormFieldChange('workshopId', typeof value === 'string' ? value : undefined);
  }

  getParentTagSelectOptions(): Array<{ label: string; value: string }> {
    return this.getAvailableParentTags().map((t) => ({ label: t.name, value: t.id }));
  }

  onParentTagSelectChange(detail: unknown): void {
    const value = (detail as { value?: string })?.value ?? detail;
    this.onTagFormFieldChange('parentTagId', typeof value === 'string' ? value : undefined);
  }

  formatEntityType(entityType: EntityType): string {
    return entityType
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  hasActiveTagFilters(): boolean {
    return this.tagSearchQuery() !== '' || this.categoryFilter() !== 'all';
  }

  onTagSearchChange(event: unknown): void {
    const value =
      (event as { detail?: { value?: string }; target?: { value?: string } })?.detail?.value ??
      (event as { detail?: string })?.detail ??
      (event as { target?: { value?: string } })?.target?.value ??
      '';
    this.tagSearchQuery.set(typeof value === 'string' ? value : '');
  }

  clearTagFilters(): void {
    this.tagSearchQuery.set('');
    this.categoryFilter.set('all');
  }

  getTagScopeLabel(tag: Tag): string {
    return tag.isGlobal ? 'Global' : 'Workshop';
  }

  getTagScopeColor(tag: Tag): string {
    return tag.isGlobal ? 'success' : 'warning';
  }

  getGlobalTagsCount(): number {
    return this.tags().filter((t) => t.isGlobal).length;
  }

  getUnusedTagsCount(): number {
    return this.tags().filter((t) => t.usageCount === 0).length;
  }

  onCreateTag(): void {
    this.tagModalForm.set({
      name: '',
      category: TagCategory.Custom,
      color: '#0063a3',
      description: '',
      scope: 'global',
      workshopId: undefined,
      projectId: undefined,
      applicableTo: [],
      parentTagId: undefined,
    });
    this.editingTag.set(null);
    this.showTagModal.set(true);
  }

  onEditTag(tag: Tag): void {
    this.tagModalForm.set({
      name: tag.name,
      category: tag.category,
      color: tag.color,
      description: tag.description || '',
      scope: tag.scope,
      workshopId: tag.workshopId,
      projectId: tag.projectId,
      applicableTo: [...tag.applicableTo],
      parentTagId: tag.parentTagId,
    });
    this.editingTag.set(tag);
    this.showTagModal.set(true);
  }

  onDeleteTag(tag: Tag): void {
    if (
      confirm(
        `Are you sure you want to delete the "${tag.name}" tag?\n\nThis tag has been used ${tag.usageCount} times.`
      )
    ) {
      this.tags.update((tags) => tags.filter((t) => t.id !== tag.id));
      this.toastService.success(`Tag "${tag.name}" has been deleted`);
    }
  }

  onCloseTagModal(): void {
    this.showTagModal.set(false);
    this.editingTag.set(null);
    this.tagValidationErrors.set({});
  }

  validateTagForm(): boolean {
    const form = this.tagModalForm();
    const errors: Record<string, string> = {};
    if (!form.name || form.name.trim().length === 0) errors['name'] = 'Tag name is required';
    if (!form.category || form.category.trim().length === 0) errors['category'] = 'Category is required';
    if (!form.color) errors['color'] = 'Color is required';
    if (form.applicableTo.length === 0) errors['applicableTo'] = 'Please select at least one entity type';
    if (form.scope === 'workshop' && !form.workshopId)
      errors['workshopId'] = 'Please select a workshop for workshop-scoped tags';
    if (form.scope === 'project' && !form.projectId)
      errors['projectId'] = 'Please select a project for project-scoped tags';
    this.tagValidationErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  getSemanticColorOptions() {
    return this.modusSemanticColors.map((c) => ({ value: c.value, label: c.label }));
  }

  usesSemanticColors(): boolean {
    const tagType = this.getCurrentTagType();
    return tagType === TagType.Status || tagType === TagType.Priority || tagType === TagType.Count;
  }

  onSaveTag(): void {
    if (!this.validateTagForm()) return;
    const form = this.tagModalForm();
    const editingTag = this.editingTag();
    if (editingTag) {
      this.tags.update((tags) =>
        tags.map((t) =>
          t.id === editingTag.id
            ? {
                ...t,
                name: form.name.trim(),
                tagType: this.getTagTypeFromCategory(form.category),
                category: form.category,
                color: form.color,
                description: form.description.trim(),
                scope: form.scope,
                workshopId: form.workshopId,
                projectId: form.projectId,
                applicableTo: form.applicableTo,
                parentTagId: form.parentTagId,
                updatedAt: new Date(),
              }
            : t
        )
      );
    } else {
      const newTag: Tag = {
        id: `t-${Date.now()}`,
        name: form.name.trim(),
        tagType: this.getTagTypeFromCategory(form.category),
        category: form.category,
        color: form.color,
        description: form.description.trim(),
        scope: form.scope,
        workshopId: form.workshopId,
        projectId: form.projectId,
        applicableTo: form.applicableTo,
        parentTagId: form.parentTagId,
        usageCount: 0,
        lastUsedAt: undefined,
        isGlobal: form.scope === 'global',
        createdBy: 'John Doe',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.tags.update((tags) => [...tags, newTag]);
    }
    this.tagValidationErrors.set({});
    this.tagModalForm.set({
      name: '',
      category: TagCategory.Custom,
      color: '#0063a3',
      description: '',
      scope: 'global' as TagScope,
      workshopId: undefined as string | undefined,
      projectId: undefined as string | undefined,
      applicableTo: [] as EntityType[],
      parentTagId: undefined as string | undefined,
    });
    this.onCloseTagModal();
  }

  onTagFormFieldChange(field: string, value: unknown): void {
    this.tagModalForm.update((form) => ({ ...form, [field]: value }));
    if (Object.keys(this.tagValidationErrors()).length > 0) {
      this.validateTagForm();
    }
  }

  toggleEntityTypeApplicability(entityType: EntityType): void {
    this.tagModalForm.update((form) => {
      const applicableTo = [...form.applicableTo];
      const index = applicableTo.indexOf(entityType);
      if (index > -1) applicableTo.splice(index, 1);
      else applicableTo.push(entityType);
      return { ...form, applicableTo };
    });
  }

  isEntityTypeSelected(entityType: EntityType): boolean {
    return this.tagModalForm().applicableTo.includes(entityType);
  }

  getAvailableParentTags(): Tag[] {
    const form = this.tagModalForm();
    const editingTag = this.editingTag();
    return this.tags().filter((t) => t.category === form.category && (!editingTag || t.id !== editingTag.id));
  }

  onViewTagAnalytics(tag: Tag): void {
    this.selectedTagForAnalytics.set(tag);
    this.showTagAnalytics.set(true);
  }

  onCloseTagAnalytics(): void {
    this.showTagAnalytics.set(false);
    this.selectedTagForAnalytics.set(null);
  }

  getTagById(tagId: string): Tag | undefined {
    return this.tags().find((t) => t.id === tagId);
  }

  getRelatedTags(tag: Tag): Tag[] {
    return this.tags()
      .filter((t) => t.category === tag.category && t.id !== tag.id)
      .slice(0, 5);
  }

  onCleanupUnusedTags(): void {
    const unusedTags = this.tags().filter((t) => t.usageCount === 0);
    if (unusedTags.length === 0) {
      this.toastService.info('No unused tags found!');
      return;
    }
    if (
      confirm(`Are you sure you want to delete ${unusedTags.length} unused tag(s)?\n\nThis action cannot be undone.`)
    ) {
      this.tags.update((tags) => tags.filter((t) => t.usageCount > 0));
      this.toastService.success(`Deleted ${unusedTags.length} unused tag(s)`);
    }
  }
}
