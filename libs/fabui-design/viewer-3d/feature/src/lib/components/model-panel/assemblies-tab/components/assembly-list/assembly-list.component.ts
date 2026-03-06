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
import { AssemblyListItemComponent } from './assembly-list-item.component';

@Component({
  selector: 'fabui-assembly-list',
  standalone: true,
  imports: [CommonModule, ModusWcTextInputComponent, ModusWcIconComponent, AssemblyListItemComponent],
  templateUrl: './assembly-list.component.html',
  styleUrl: './assembly-list.component.scss',
  host: { tabindex: '0', class: 'keyboard-navigable-list' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyListComponent {
  // Inputs
  readonly assemblies = input<IFabItem[]>([]);
  readonly activeAssemblyId = input<string | null>(null);
  readonly highlightedAssemblyId = input<string | null>(null);
  readonly viewerFocusedAssemblyId = input<string | null>(null);
  readonly disabled = input<boolean>(false);

  // Outputs
  readonly assemblyClicked = output<IFabItem>();
  readonly focusRequested = output<IFabItem>();
  readonly exitFocusRequested = output<void>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();
  readonly openInFocusRequested = output<IFabItem>();
  readonly showAllRequested = output<void>();
  readonly colorizeAllRequested = output<void>();

  // Local state
  readonly searchTerm = signal<string>('');
  readonly focusedIndex = signal<number>(-1);

  // Computed
  readonly filteredAssemblies = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.assemblies();

    return this.assemblies().filter((a) => a.name.toLowerCase().includes(term) || a.id.toLowerCase().includes(term));
  });

  constructor() {
    // Sync focusedIndex when the active assembly changes externally
    effect(() => {
      const activeId = this.activeAssemblyId();
      if (activeId) {
        const idx = this.filteredAssemblies().findIndex((a) => a.id === activeId);
        if (idx >= 0) this.focusedIndex.set(idx);
      }
    });
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    const items = this.filteredAssemblies();
    if (items.length === 0) return;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        const next = Math.min(this.focusedIndex() + 1, items.length - 1);
        this.focusedIndex.set(next);
        this.assemblyClicked.emit(items[next]);
        this.scrollItemIntoView(next);
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        const prev = Math.max(this.focusedIndex() - 1, 0);
        this.focusedIndex.set(prev);
        this.assemblyClicked.emit(items[prev]);
        this.scrollItemIntoView(prev);
        break;
      }
    }
  }

  private scrollItemIntoView(index: number): void {
    requestAnimationFrame(() => {
      const items = document.querySelectorAll('fabui-assembly-list .assembly-item');
      items[index]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  onSearchChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.searchTerm.set(value);
    this.focusedIndex.set(-1);
  }
}
