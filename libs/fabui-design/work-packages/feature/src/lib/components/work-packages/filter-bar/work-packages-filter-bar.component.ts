import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IconModeService } from '@hcworkspace/fabui-design/shared/util';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcButtonGroupComponent,
  ModusWcIconComponent,
  ModusWcTextInputComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { STATUS_CONFIG, WorkPackageStatus } from '@hcworkspace/fabui-design/work-packages/data-access';
import { ViewMode } from '../work-packages.component';

@Component({
  selector: 'fabui-work-packages-filter-bar',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcButtonGroupComponent,
    ModusWcIconComponent,
    ModusWcTextInputComponent,
    ModusWcTooltipComponent,
  ],
  templateUrl: './work-packages-filter-bar.component.html',
  styleUrls: ['./work-packages-filter-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesFilterBarComponent {
  readonly statusConfig = STATUS_CONFIG;
  private readonly iconModeService = inject(IconModeService);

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
  readonly boardStatusFilters = input<WorkPackageStatus[]>([]);
  readonly boardFilterableStatuses = input<readonly WorkPackageStatus[]>([]);
  readonly boardStatusShowAll = input(false);
  readonly showCreate = input<boolean>(false);

  // Keep outputs as EventEmitters for compatibility
  @Output() viewModeChange = new EventEmitter<ViewMode>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() releaseToShop = new EventEmitter<void>();
  @Output() unreleaseFromShop = new EventEmitter<void>();
  @Output() putOnHold = new EventEmitter<void>();
  @Output() clearSelection = new EventEmitter<void>();
  @Output() showColumnChooser = new EventEmitter<void>();
  @Output() boardStatusFilterToggle = new EventEmitter<WorkPackageStatus>();
  @Output() boardStatusFilterAll = new EventEmitter<void>();
  @Output() createClick = new EventEmitter<void>();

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

  onBoardStatusChipClick(status: WorkPackageStatus): void {
    this.boardStatusFilterToggle.emit(status);
  }

  onBoardStatusAllClick(): void {
    this.boardStatusFilterAll.emit();
  }

  onCreateClick(): void {
    this.createClick.emit();
  }
}
