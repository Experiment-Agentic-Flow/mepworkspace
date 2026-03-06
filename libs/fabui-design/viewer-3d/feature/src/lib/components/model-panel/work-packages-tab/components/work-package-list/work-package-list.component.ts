import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  computed,
  HostListener,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { ModusWcTextInputComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { WorkPackageListItemComponent } from '../work-package-list-item/work-package-list-item.component';

@Component({
  selector: 'fabui-work-package-list',
  standalone: true,
  imports: [CommonModule, ModusWcTextInputComponent, ModusWcIconComponent, WorkPackageListItemComponent],
  templateUrl: './work-package-list.component.html',
  styleUrl: './work-package-list.component.scss',
  host: { tabindex: '0', class: 'keyboard-navigable-list' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageListComponent {
  // Inputs
  readonly workPackages = input<IFabItem[]>([]);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly activeWorkPackageId = input<string | null>(null);
  readonly highlightedWpId = input<string | null>(null);
  readonly viewerFocusedWpId = input<string | null>(null);
  readonly assemblySubFocusId = input<string | null>(null);
  readonly disabled = input<boolean>(false);

  // Outputs
  readonly workPackageClicked = output<IFabItem>();
  readonly focusRequested = output<IFabItem>();
  readonly openInFocusRequested = output<IFabItem>();
  readonly exitFocusRequested = output<void>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();
  readonly assemblyClicked = output<IFabItem>();
  readonly assemblySelected = output<IFabItem>();
  readonly assemblyExitFocusRequested = output<void>();
  readonly assemblyEditRequested = output<IFabItem>();
  readonly assemblyDeleteRequested = output<IFabItem>();
  readonly createAssemblyInWpRequested = output<string>();

  // Local state
  readonly searchTerm = signal<string>('');
  readonly focusedIndex = signal<number>(-1);

  // Computed
  readonly filteredWorkPackages = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.workPackages();

    return this.workPackages().filter(
      (wp) => wp.name.toLowerCase().includes(term) || wp.id.toLowerCase().includes(term)
    );
  });

  constructor() {
    effect(() => {
      const activeId = this.activeWorkPackageId();
      if (activeId) {
        const idx = this.filteredWorkPackages().findIndex((wp) => wp.id === activeId);
        if (idx >= 0) this.focusedIndex.set(idx);
      }
    });
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    const items = this.filteredWorkPackages();
    if (items.length === 0) return;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        const next = Math.min(this.focusedIndex() + 1, items.length - 1);
        this.focusedIndex.set(next);
        this.workPackageClicked.emit(items[next]);
        this.scrollItemIntoView(next);
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        const prev = Math.max(this.focusedIndex() - 1, 0);
        this.focusedIndex.set(prev);
        this.workPackageClicked.emit(items[prev]);
        this.scrollItemIntoView(prev);
        break;
      }
    }
  }

  private scrollItemIntoView(index: number): void {
    requestAnimationFrame(() => {
      const items = document.querySelectorAll('fabui-work-package-list .wp-item');
      items[index]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  getAssemblyCount(workPackageId: string): number {
    return this.allAssemblies().filter((a) => a.workPackageId === workPackageId).length;
  }

  onSearchChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.searchTerm.set(value);
    this.focusedIndex.set(-1);
  }
}
