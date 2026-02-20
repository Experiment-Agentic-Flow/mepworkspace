import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcTextInputComponent, ModusWcBadgeComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { AssemblyListItemComponent } from './assembly-list-item.component';

@Component({
  selector: 'fabui-assembly-list',
  standalone: true,
  imports: [CommonModule, ModusWcTextInputComponent, ModusWcBadgeComponent, ModusWcIconComponent, AssemblyListItemComponent],
  templateUrl: './assembly-list.component.html',
  styleUrl: './assembly-list.component.scss',
})
export class AssemblyListComponent {
  // Inputs
  readonly assemblies = input<IFabItem[]>([]);
  readonly activeAssemblyId = input<string | null>(null);
  readonly disabled = input<boolean>(false);

  // Outputs
  readonly assemblyClicked = output<IFabItem>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();
  readonly showAllRequested = output<void>();
  readonly colorizeAllRequested = output<void>();

  // Local state
  readonly searchTerm = signal<string>('');

  // Computed
  readonly filteredAssemblies = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.assemblies();
    
    return this.assemblies().filter(a => 
      a.name.toLowerCase().includes(term) ||
      a.id.toLowerCase().includes(term)
    );
  });

  onSearchChange(event: any): void {
    const value = typeof event === 'string' 
      ? event 
      : (event.target?.value ?? event.detail?.value ?? event.detail ?? '');
    this.searchTerm.set(value);
  }
}
