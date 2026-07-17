import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent, merge } from 'rxjs';
import { filter } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import {
  ModelClassificationService,
  NewModelScanService,
  NEW_MODEL_SCAN_DURATION_MS,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcIconComponent,
  ModusWcLoaderComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { FSObject } from 'trimble-connect-sdk';

export type ModelClassificationMenuAction = 'corsa' | 'reference' | 'other' | 'remove';

@Component({
  selector: 'fabui-models-tab',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcIconComponent,
    ModusWcLoaderComponent,
    ModalComponent,
  ],
  templateUrl: './models-tab.component.html',
  styleUrls: ['../model-panel-content/model-panel-content.component.scss', './models-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelsTabComponent {
  private readonly modelClassification = inject(ModelClassificationService);
  private readonly newModelScan = inject(NewModelScanService);
  private readonly featureVisibility = inject(FeatureVisibilityService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Timestamp (performance.now) of the last menu-open action. Used to ignore
   * dismissal events that fire within a short window after opening — this
   * prevents self-dismissal from the very pointerdown that opened the menu
   * on some browsers, or from synthesized focus/pointer events dispatched by
   * neighbouring web components while the menu is initialising.
   */
  private menuOpenedAt = 0;
  /** Grace period (ms) after opening during which outside-click dismissals are ignored. */
  private static readonly MENU_OPEN_GRACE_MS = 150;

  /** When true, expand the New model accordion once the scan reaches `scanned` (user ran Fetch). */
  private pendingExpandNewSectionAfterFetch = false;

  constructor() {
    // Single consolidated outside-click listener. We listen in the capture
    // phase for pointerdown so we still fire even if another handler calls
    // stopPropagation() on a later click phase, and on the Escape key for a11y.
    merge(
      fromEvent<PointerEvent>(this.document, 'pointerdown', { capture: true }),
      fromEvent<KeyboardEvent>(this.document, 'keydown').pipe(filter((ev) => ev.key === 'Escape'))
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((ev) => {
        if (ev.type === 'keydown') {
          if (this.openMenuForFileId() !== null) this.closeMenu();
          return;
        }
        this.dismissMenuIfPointerOutside(ev);
      });

    /** After Fetch New Models finishes, reveal the rows or notify when none are found. */
    effect(
      () => {
        if (this.newModelScanState() !== 'scanned') return;
        if (!this.pendingExpandNewSectionAfterFetch) return;
        this.pendingExpandNewSectionAfterFetch = false;

        if (this.filteredNewFiles().length > 0) {
          this.newSectionCollapsed.set(false);
          return;
        }

        if (this.simplifiedIngestion()) {
          this.noNewModelsFound.emit();
        }
      },
      { allowSignalWrites: true }
    );
  }

  /** Match {@link NewModelScanService} bar duration. */
  readonly newModelScanDurationMs = NEW_MODEL_SCAN_DURATION_MS;
  readonly simplifiedIngestion = this.featureVisibility.isVisible('viewerSimplifiedIngestion');

  readonly projectId = input<string | null>(null);
  readonly newSectionFiles = input<FSObject[]>([]);
  readonly corsaSectionFiles = input<FSObject[]>([]);
  readonly otherSectionFiles = input<FSObject[]>([]);
  readonly outdatedModelIds = input<ReadonlySet<string>>(new Set());
  readonly loadingTCFiles = input<boolean>(false);
  readonly selectedProjectName = input<string | null>(null);
  readonly fileThumbnails = input<Map<string, string>>(new Map());
  readonly fileConversionStatus = input<Map<string, boolean>>(new Map());
  readonly fileConversionInProgress = input<Map<string, boolean>>(new Map());
  readonly modelVisibility = input<Map<string, boolean>>(new Map());
  readonly modelLoading = input<Map<string, boolean>>(new Map());

  /** Set of file ids currently being "ingested" as Fab models. */
  readonly ingestingFileIds = input<ReadonlySet<string>>(new Set());

  /** Duration (ms) of the simulated ingestion — drives the progress bar animation. */
  readonly ingestionDurationMs = input<number>(20000);

  readonly refreshRequested = output<void>();
  readonly uploadRequested = output<void>();
  readonly noNewModelsFound = output<void>();
  readonly visibilityToggled = output<{ modelId: string; fileName?: string }>();
  readonly conversionRequested = output<FSObject>();
  readonly classificationAction = output<{ file: FSObject; action: ModelClassificationMenuAction }>();

  /** Client-side search filter for all three sections. */
  readonly searchQuery = signal('');
  readonly pendingModelUpdate = signal<FSObject | null>(null);
  /** Which file's "..." menu is open (id). */
  readonly openMenuForFileId = signal<string | null>(null);
  readonly newSectionCollapsed = signal(true);
  readonly corsaSectionCollapsed = signal(false);
  readonly otherSectionCollapsed = signal(true);

  readonly filteredNewFiles = computed(() => {
    void this.modelClassification.stateVersion();
    const files = this.newSectionFiles();
    const search = this.searchQuery().toLowerCase();
    if (!search) return files;
    return files.filter((file) => (file.nm || '').toLowerCase().includes(search));
  });

  readonly filteredCorsaFiles = computed(() => {
    void this.modelClassification.stateVersion();
    const files = this.corsaSectionFiles();
    const search = this.searchQuery().toLowerCase();
    if (!search) return files;
    return files.filter((file) => (file.nm || '').toLowerCase().includes(search));
  });

  readonly filteredOtherFiles = computed(() => {
    void this.modelClassification.stateVersion();
    const files = this.otherSectionFiles();
    const search = this.searchQuery().toLowerCase();
    if (!search) return files;
    return files.filter((file) => (file.nm || '').toLowerCase().includes(search));
  });
  readonly corsaOutdatedFiles = computed(() =>
    this.filteredCorsaFiles().filter((file) => this.outdatedModelIds().has(file.id))
  );
  readonly otherOutdatedFiles = computed(() =>
    this.filteredOtherFiles().filter((file) => this.outdatedModelIds().has(file.id))
  );
  readonly regularCorsaFiles = computed(() =>
    this.filteredCorsaFiles().filter((file) => !this.outdatedModelIds().has(file.id))
  );
  readonly regularOtherFiles = computed(() =>
    this.filteredOtherFiles().filter((file) => !this.outdatedModelIds().has(file.id))
  );

  readonly newModelScanState = computed(() => this.newModelScan.getState(this.projectId())());

  /** Filename-based suggestion shown in the triage UI. */
  getSuggestedClassification(file: FSObject): 'corsa' | 'reference' | 'other' {
    const suggestion = this.modelClassification.getSuggestedClassification(file.nm || '');
    if (suggestion === 'corsa') return suggestion;
    if (suggestion === 'reference') {
      return this.simplifiedIngestion() ? 'other' : 'reference';
    }
    return 'other';
  }

  getSuggestionLabel(file: FSObject): string {
    const s = this.getSuggestedClassification(file);
    if (s === 'corsa') return 'Fab';
    if (s === 'reference') return 'Reference';
    return 'Other';
  }

  onSearchChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.searchQuery.set(value);
  }

  toggleNewSection(): void {
    this.newSectionCollapsed.update((c) => !c);
  }

  toggleCorsaSection(): void {
    this.corsaSectionCollapsed.update((c) => !c);
  }

  toggleOtherSection(): void {
    this.otherSectionCollapsed.update((c) => !c);
  }

  /**
   * Ensure the accordion section for the given classification is expanded so the
   * corresponding row is visible. Used when the tab is opened in a context that
   * needs to reveal a specific model (e.g. arriving from the project dashboard).
   */
  expandSectionFor(section: 'new' | 'corsa' | 'other'): void {
    if (section === 'new') {
      this.newSectionCollapsed.set(false);
    } else if (section === 'corsa') {
      this.corsaSectionCollapsed.set(false);
    } else {
      this.otherSectionCollapsed.set(false);
    }
  }

  toggleMenu(file: FSObject, event: Event): void {
    event.stopPropagation();
    const id = file.id;
    this.openMenuForFileId.update((current) => {
      if (current === id) return null;
      this.menuOpenedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      return id;
    });
  }

  closeMenu(): void {
    this.openMenuForFileId.set(null);
  }

  /**
   * Close the open "..." menu unless the event occurred inside the same row's
   * `.models-more-wrap` (trigger + dropdown). Scoped by `data-file-id` so clicks
   * on *other* rows' action areas still dismiss the menu.
   *
   * Defensive against spurious dismissals:
   *  - Ignores untrusted / programmatic events (Modus WC and 3D viewer
   *    internals occasionally dispatch synthetic pointer events on focus or
   *    re-layout, which would otherwise auto-close the menu).
   *  - Ignores dismissal events within a short grace period after opening,
   *    so the pointerdown that opened the menu cannot also close it.
   */
  private dismissMenuIfPointerOutside(ev: Event): void {
    const openId = this.openMenuForFileId();
    if (!openId) return;
    // Ignore synthetic events — only genuine user input should dismiss.
    if ('isTrusted' in ev && ev.isTrusted === false) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.menuOpenedAt < ModelsTabComponent.MENU_OPEN_GRACE_MS) return;
    for (const node of ev.composedPath()) {
      if (node instanceof Element) {
        const wrap = node.closest('.models-more-wrap[data-file-id]');
        if (wrap?.getAttribute('data-file-id') === openId) {
          return;
        }
      }
    }
    this.closeMenu();
  }

  emitClassification(file: FSObject, action: ModelClassificationMenuAction, event: Event): void {
    event.stopPropagation();
    this.closeMenu();
    this.classificationAction.emit({ file, action });
  }

  isReference(file: FSObject): boolean {
    return (
      this.modelClassification.getEffectiveClassification(this.projectId(), file.id, file.nm || '') === 'reference'
    );
  }

  badgeLabel(file: FSObject): 'FAB' | 'REF' | null {
    const t = this.modelClassification.getEffectiveClassification(this.projectId(), file.id, file.nm || '');
    if (t === 'corsa') return 'FAB';
    if (t === 'reference') return 'REF';
    return null;
  }

  isMenuOpen(file: FSObject): boolean {
    return this.openMenuForFileId() === file.id;
  }

  /** Hide "Ingest as Fab model" when this file is already classified as a fabrication (corsa) model. */
  showMakeCorsaMenuItem(file: FSObject): boolean {
    void this.modelClassification.stateVersion();
    const t = this.modelClassification.getEffectiveClassification(this.projectId(), file.id, file.nm || '');
    return t !== 'corsa';
  }

  /** Hide "Make reference model" when already a reference model. */
  showMakeReferenceMenuItem(file: FSObject): boolean {
    if (this.simplifiedIngestion()) return false;
    void this.modelClassification.stateVersion();
    const t = this.modelClassification.getEffectiveClassification(this.projectId(), file.id, file.nm || '');
    return t !== 'reference';
  }

  /** Show "Move to other models" unless the file is already parked in the Other section. */
  showMoveToOtherMenuItem(file: FSObject): boolean {
    if (this.simplifiedIngestion()) return false;
    void this.modelClassification.stateVersion();
    const t = this.modelClassification.getEffectiveClassification(this.projectId(), file.id, file.nm || '');
    return t !== 'other';
  }

  /**
   * In simplified ingestion, Fabrication rows have no kebab actions in MVP.
   * Legacy mode always shows the menu when the row supports model actions.
   */
  showKebabForFile(file: FSObject): boolean {
    if (!this.simplifiedIngestion()) return true;
    void this.modelClassification.stateVersion();
    const t = this.modelClassification.getEffectiveClassification(this.projectId(), file.id, file.nm || '');
    return t !== 'corsa';
  }

  getFileExtension(fileName: string): string {
    if (!fileName) return '';
    const parts = fileName.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }

  getFileSize(file: FSObject): string {
    if (!file.sz) return 'Unknown size';
    const bytes = file.sz;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  isValid3DModelFile(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['trb', 'ifc', 'rvt'].includes(ext);
  }

  needsConversion(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['ifc', 'rvt'].includes(ext);
  }

  getThumbnailUrl(fileId: string): string | null {
    return this.fileThumbnails().get(fileId) || null;
  }

  isFileConverted(fileId: string): boolean {
    return this.fileConversionStatus().get(fileId) || false;
  }

  isFileConversionInProgress(fileId: string): boolean {
    return this.fileConversionInProgress().get(fileId) || false;
  }

  isModelVisible(modelId: string): boolean {
    return this.modelVisibility().get(modelId) || false;
  }

  isModelLoading(modelId: string): boolean {
    return this.modelLoading().get(modelId) || false;
  }

  /** True while the Fab ingestion simulation is running for this file. */
  isIngesting(fileId: string): boolean {
    return this.ingestingFileIds().has(fileId);
  }

  getFileSource(file: FSObject): string {
    return 'From Trimble Connect';
  }

  onFetchNewModels(event?: Event): void {
    event?.stopPropagation();
    const id = this.projectId();
    if (!id) return;
    this.pendingExpandNewSectionAfterFetch = true;
    this.newModelScan.startScan(id);
  }

  openModelUpdater(file: FSObject, event: Event): void {
    event.stopPropagation();
    this.pendingModelUpdate.set(file);
  }

  closeModelUpdater(): void {
    this.pendingModelUpdate.set(null);
  }
}
