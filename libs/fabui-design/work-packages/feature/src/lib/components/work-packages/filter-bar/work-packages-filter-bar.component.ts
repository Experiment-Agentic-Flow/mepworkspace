import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  output,
  signal,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  extractModusValue,
  IconModeService,
  formatFilterCountAriaLabel,
  formatFilterCountDisplay,
} from '@hcworkspace/fabui-design/shared/util';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcButtonGroupComponent,
  ModusWcIconComponent,
  ModusWcSelectComponent,
  ModusWcTextInputComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { DueDateRange, ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { ViewMode } from '../work-packages.component';

export type TimeframeFilterValue = DueDateRange | 'custom' | null;

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'fabui-work-packages-filter-bar',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcButtonGroupComponent,
    ModusWcIconComponent,
    ModusWcSelectComponent,
    ModusWcTextInputComponent,
    ModusWcTooltipComponent,
  ],
  templateUrl: './work-packages-filter-bar.component.html',
  styleUrls: ['./work-packages-filter-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesFilterBarComponent {
  readonly formatFilterCountDisplay = formatFilterCountDisplay;
  readonly formatFilterCountAriaLabel = formatFilterCountAriaLabel;
  private readonly iconModeService = inject(IconModeService);
  private readonly shopStructure = inject(ShopStructureService);
  private readonly destroyRef = inject(DestroyRef);

  /** Compact bulk-action buttons below this width (matches filter-bar SCSS breakpoint). */
  private static readonly compactBulkActionsBreakpointPx = 1280;

  readonly bulkActionButtonSize = signal<'sm' | 'xs'>(
    typeof window !== 'undefined' &&
      window.matchMedia(`(max-width: ${WorkPackagesFilterBarComponent.compactBulkActionsBreakpointPx}px)`).matches
      ? 'xs'
      : 'sm',
  );

  constructor() {
    afterNextRender(() => {
      const mq = window.matchMedia(`(max-width: ${WorkPackagesFilterBarComponent.compactBulkActionsBreakpointPx}px)`);
      const updateSize = (): void => {
        this.bulkActionButtonSize.set(mq.matches ? 'xs' : 'sm');
      };

      updateSize();
      mq.addEventListener('change', updateSize);
      this.destroyRef.onDestroy(() => mq.removeEventListener('change', updateSize));
    });
  }

  /** `new`: Modus icons CSS bridge — table, board column chooser glyphs per modus-icons-css. */
  private readonly iconSetMode = toSignal(this.iconModeService.observeMode(), {
    initialValue: this.iconModeService.getMode(),
  });

  readonly tableViewIconName = computed(() =>
    this.iconSetMode() === 'new' ? 'table' : 'view_list',
  );

  readonly boardPrioritizeIconName = computed(() =>
    this.iconSetMode() === 'new' ? 'kanban' : 'dashboard',
  );

  readonly columnChooserIconName = computed(() =>
    this.iconSetMode() === 'new' ? 'square-split-horizontal' : 'columns',
  );

  // Using signal inputs to prevent flickering on initial render
  readonly viewMode = input<ViewMode>('table');
  readonly searchTerm = input<string>('');
  readonly selectedCount = input<number>(0);
  readonly selectedDraftCount = input<number>(0);
  readonly selectedReleasableCount = input<number>(0);
  readonly selectedReleasedCount = input<number>(0);
  readonly currentCount = input<number>(0);
  readonly totalCount = input<number>(0);
  readonly showViewToggle = input<boolean>(true);
  readonly canShowBoardView = input<boolean>(true);
  readonly canUseReleaseActions = input<boolean>(true);
  readonly showCreate = input<boolean>(false);
  readonly timeframeDueDateRange = input<DueDateRange | 'custom' | undefined>(undefined);

  // Keep outputs as EventEmitters for compatibility
  @Output() viewModeChange = new EventEmitter<ViewMode>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() releaseToShop = new EventEmitter<void>();
  @Output() unreleaseFromShop = new EventEmitter<void>();
  @Output() putOnHold = new EventEmitter<void>();
  @Output() clearSelection = new EventEmitter<void>();
  @Output() showColumnChooser = new EventEmitter<void>();
  @Output() createClick = new EventEmitter<void>();
  @Output() timeframeChange = new EventEmitter<TimeframeFilterValue>();

  readonly timeframeOptions: SelectOption[] = [
    { value: 'all', label: 'All dates' },
    { value: 'today', label: 'Due today' },
    { value: '7days', label: 'Next 7 days' },
    { value: '10days', label: 'Next 10 days' },
    { value: '30days', label: 'Next 30 days' },
    { value: 'custom', label: 'Custom' },
  ];

  readonly timeframeSelectValue = computed(() => this.timeframeDueDateRange() ?? 'all');

  readonly workshopOptions = computed(() =>
    this.shopStructure.activeWorkshops().map((ws) => ({ value: ws.id, label: ws.name }))
  );

  readonly selectedWorkshopId = this.shopStructure.selectedWorkshopId;

  onWorkshopChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    if (value) {
      this.shopStructure.selectWorkshop(value);
    }
  }

  onViewModeClick(mode: ViewMode): void {
    this.viewModeChange.emit(mode);
  }

  onSearchInput(event: CustomEvent | Event): void {
    const value = (event as CustomEvent).detail?.value ?? (event.target as HTMLInputElement)?.value ?? '';
    this.searchChange.emit(value);
  }

  onReleaseToShop(): void {
    this.releaseToShop.emit();
  }

  onUnreleaseFromShop(): void {
    this.unreleaseFromShop.emit();
  }

  onPutOnHold(): void {
    this.putOnHold.emit();
  }

  onClearSelection(): void {
    this.clearSelection.emit();
  }

  onShowColumnChooser(): void {
    this.showColumnChooser.emit();
  }

  onCreateClick(): void {
    this.createClick.emit();
  }

  onTimeframeSelect(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    if (!value || value === 'all') {
      this.timeframeChange.emit(null);
      return;
    }
    if (value === 'custom') {
      this.timeframeChange.emit('custom');
      return;
    }
    this.timeframeChange.emit(value as DueDateRange);
  }
}
