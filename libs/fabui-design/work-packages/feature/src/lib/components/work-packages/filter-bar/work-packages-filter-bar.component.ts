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
  AfterViewInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IconModeService } from '@hcworkspace/fabui-design/shared/util';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcButtonGroupComponent,
  ModusWcIconComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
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
  ],
  templateUrl: './work-packages-filter-bar.component.html',
  styleUrls: ['./work-packages-filter-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesFilterBarComponent implements AfterViewInit {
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

  // Keep outputs as EventEmitters for compatibility
  @Output() viewModeChange = new EventEmitter<ViewMode>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() releaseToShop = new EventEmitter<void>();
  @Output() unreleaseFromShop = new EventEmitter<void>();
  @Output() putOnHold = new EventEmitter<void>();
  @Output() clearSelection = new EventEmitter<void>();
  @Output() showColumnChooser = new EventEmitter<void>();

  // View transitions
  transitionsEnabled = signal(false);

  ngAfterViewInit(): void {
    // Enable transitions after initial render to prevent flicker
    // Slightly longer delay to ensure web components are fully initialized
    setTimeout(() => this.transitionsEnabled.set(true), 150);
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
}
