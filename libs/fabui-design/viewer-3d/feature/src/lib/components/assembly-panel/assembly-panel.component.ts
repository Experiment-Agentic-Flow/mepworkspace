/**
 * Assembly Panel Component
 *
 * A floating panel for assembly creation and management in the 3D viewer.
 * Integrates with the AssemblyFacade for state management.
 *
 * Features:
 * - Assembly creation from selected 3D elements
 * - Assembly list view with status indicators
 * - Assembly suggestions (auto-detection)
 * - Quick actions (highlight, isolate, edit)
 */

import {
  Component,
  EventEmitter,
  inject,
  OnDestroy,
  OnInit,
  Output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcSelectComponent, ModusWcBadgeComponent, ModusWcIconComponent, ModusWcInputLabelComponent } from '@hcworkspace/fabui-design/ui-components';
import {
  AssemblyFacade,
  AssemblyPanelType,
  DomainType,
  IFabItem,
  AssemblyPreview,
  AssemblyStatusType,
  getStatusColor,
  AssemblyCreateRequest,
  getNextAssemblyColor,
} from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-assembly-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcBadgeComponent,
    ModusWcSelectComponent,
    ModusWcIconComponent,
    ModusWcInputLabelComponent,
  ],
  templateUrl: './assembly-panel.component.html',
  styleUrl: './assembly-panel.component.scss',
})
export class AssemblyPanelComponent implements OnInit, OnDestroy {
  private assemblyFacade = inject(AssemblyFacade);

  // Events to parent
  @Output() assemblySelected = new EventEmitter<string>();
  @Output() highlightAssembly = new EventEmitter<{ assemblyId: string; color?: string }>();
  @Output() isolateAssembly = new EventEmitter<string>();
  @Output() createAssemblyFromSelection = new EventEmitter<AssemblyCreateRequest>();

  // Panel state
  isOpen = signal(false);
  activeTab = signal<'list' | 'create' | 'suggestions'>('list');

  // State from facade (via subscriptions)
  allAssemblies = signal<IFabItem[]>([]);
  activeAssembly = signal<IFabItem | null>(null);
  selectedElementCount = signal(0);
  selectedElementIds = signal<string[]>([]);
  currentPreview = signal<AssemblyPreview | null>(null);
  loading = signal(false);
  previewLoading = signal(false);

  // Local form state
  assemblyName = signal('');
  selectedDomain = signal<DomainType>(DomainType.Pipe);
  selectedWorkPackageId = signal<string>('');

  // Domain options for dropdown
  domainOptions = [
    { value: DomainType.Pipe, label: 'Piping' },
    { value: DomainType.Duct, label: 'Ductwork' },
    { value: DomainType.Electrical, label: 'Electrical' },
  ];

  // Status display helper
  AssemblyStatusType = AssemblyStatusType;
  getStatusColor = getStatusColor;

  constructor() {
    // Subscribe to facade observables (Mike's pattern)
    this.assemblyFacade.allAssemblies$
      .pipe(takeUntilDestroyed())
      .subscribe((assemblies) => this.allAssemblies.set(assemblies));

    this.assemblyFacade.activeAssembly$
      .pipe(takeUntilDestroyed())
      .subscribe((assembly) => this.activeAssembly.set(assembly));

    this.assemblyFacade.selectedElementCount$
      .pipe(takeUntilDestroyed())
      .subscribe((count) => this.selectedElementCount.set(count));

    this.assemblyFacade.selectedElementIds$
      .pipe(takeUntilDestroyed())
      .subscribe((ids) => this.selectedElementIds.set(ids));

    this.assemblyFacade.currentPreview$
      .pipe(takeUntilDestroyed())
      .subscribe((preview) => {
        this.currentPreview.set(preview);
        if (preview?.suggestedName) {
          this.assemblyName.set(preview.suggestedName);
        }
      });

    this.assemblyFacade.loading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading) => this.loading.set(loading));

    this.assemblyFacade.previewLoading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading) => this.previewLoading.set(loading));

    // Listen for create success
    this.assemblyFacade.createAssemblySuccess$
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.resetCreateForm();
        this.activeTab.set('list');
      });
  }

  ngOnInit(): void {
    // Initialize
  }

  ngOnDestroy(): void {
    // Cleanup handled by takeUntilDestroyed
  }

  // ============================================
  // PANEL ACTIONS
  // ============================================

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
    this.assemblyFacade.closePanel();
  }

  // ============================================
  // TAB NAVIGATION
  // ============================================

  setTab(tab: 'list' | 'create' | 'suggestions'): void {
    this.activeTab.set(tab);
    if (tab === 'create') {
      this.assemblyFacade.startAssemblyCreation();
    }
  }

  // ============================================
  // ASSEMBLY LIST ACTIONS
  // ============================================

  onAssemblyClick(assembly: IFabItem): void {
    this.assemblyFacade.setActiveAssembly(assembly.id);
    this.assemblySelected.emit(assembly.id);
  }

  onAssemblyHighlight(assembly: IFabItem): void {
    this.highlightAssembly.emit({ assemblyId: assembly.id, color: assembly.assemblyColor });
    this.assemblyFacade.highlightAssembly(assembly.id, assembly.assemblyColor);
  }

  onAssemblyIsolate(assembly: IFabItem): void {
    this.isolateAssembly.emit(assembly.id);
    this.assemblyFacade.isolateAssembly(assembly.id);
  }

  onShowAll(): void {
    this.assemblyFacade.showAllAssemblies();
    this.assemblyFacade.clearHighlight();
  }

  // ============================================
  // ASSEMBLY CREATION
  // ============================================

  onNameChange(event: any): void {
    const value = event.target?.value ?? event.detail?.value ?? event.detail ?? '';
    this.assemblyName.set(value);
    this.assemblyFacade.setAssemblyName(value);
  }

  onDomainChange(event: CustomEvent): void {
    this.selectedDomain.set(event.detail as DomainType);
  }

  generatePreview(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length > 0) {
      this.assemblyFacade.generateAssemblyPreview(
        elementIds,
        'current-model', // TODO: Get actual model ID
        this.selectedDomain()
      );
    }
  }

  createAssembly(): void {
    const elementIds = this.selectedElementIds();
    if (elementIds.length === 0 || !this.assemblyName()) {
      return;
    }

    // Get used colors for generating a new one
    const usedColors = this.allAssemblies()
      .map((s) => s.assemblyColor)
      .filter((c): c is string => !!c);

    const request: AssemblyCreateRequest = {
      name: this.assemblyName(),
      elementIds,
      modelId: 'current-model', // TODO: Get actual model ID
      domain: this.selectedDomain(),
      workPackageId: this.selectedWorkPackageId() || undefined,
      color: getNextAssemblyColor(usedColors),
    };

    this.assemblyFacade.createAssembly(request);
    this.createAssemblyFromSelection.emit(request);
  }

  cancelCreate(): void {
    this.assemblyFacade.cancelAssemblyCreation();
    this.resetCreateForm();
    this.activeTab.set('list');
  }

  private resetCreateForm(): void {
    this.assemblyName.set('');
    this.selectedWorkPackageId.set('');
  }

  // ============================================
  // STATUS HELPERS
  // ============================================

  getAssemblyStatusLabel(assembly: IFabItem): string {
    return assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
  }

  getAssemblyStatusBadgeColor(
    assembly: IFabItem
  ): 'success' | 'warning' | 'danger' | 'primary' | 'secondary' | 'tertiary' {
    const status = assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
    switch (status) {
      case AssemblyStatusType.ReadyForFabrication:
        return 'warning';
      case AssemblyStatusType.InFabrication:
        return 'primary';
      case AssemblyStatusType.Fabricated:
        return 'success';
      case AssemblyStatusType.Shipped:
        return 'secondary';
      case AssemblyStatusType.Installed:
        return 'success';
      default:
        return 'tertiary';
    }
  }

  // ============================================
  // DIMENSION HELPERS
  // ============================================

  formatDimension(mm: number): string {
    // Convert to feet and inches for imperial
    const inches = mm / 25.4;
    const feet = Math.floor(inches / 12);
    const remainingInches = Math.round(inches % 12);
    
    if (feet > 0) {
      return `${feet}' ${remainingInches}"`;
    }
    return `${remainingInches}"`;
  }
}

