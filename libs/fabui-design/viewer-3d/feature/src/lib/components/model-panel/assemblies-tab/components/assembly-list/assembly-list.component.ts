import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcBadgeComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { AssemblyListItemComponent } from './assembly-list-item.component';

@Component({
  selector: 'fabui-assembly-list',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcBadgeComponent, ModusWcIconComponent, AssemblyListItemComponent],
  template: `
    <div class="assembly-list-container">
      <!-- List Header -->
      <div class="list-header">
        <div class="header-left">
          <h4>Assemblies</h4>
          @if (assemblies().length > 0) {
            <modus-wc-badge color="tertiary" size="sm">
              {{ assemblies().length }}
            </modus-wc-badge>
          }
        </div>
        <div class="header-actions">
          @if (assemblies().length > 0) {
            <modus-wc-button
              variant="outlined"
              color="secondary"
              size="xs"
              size="sm"
              title="Show all assemblies"
              (buttonClick)="showAllRequested.emit()">
              <modus-wc-icon name="visibility_on" decorative size="sm"></modus-wc-icon>
              Show All
            </modus-wc-button>
            <modus-wc-button
              variant="borderless"
              color="secondary"
              size="sm"
              shape="square"
              title="Colorize all assemblies"
              (buttonClick)="colorizeAllRequested.emit()">
              <modus-wc-icon name="palette" decorative size="sm"></modus-wc-icon>
            </modus-wc-button>
          }
        </div>
      </div>

      <!-- Search Bar -->
      @if (assemblies().length > 5) {
        <div class="search-bar">
          <modus-wc-icon name="search" decorative size="sm"></modus-wc-icon>
          <modus-wc-text-input
            [value]="searchTerm()"
            placeholder="Search assemblies..."
            size="md"
            (inputChange)="onSearchChange($event)">
          </modus-wc-text-input>
        </div>
      }

      <!-- Assembly Items -->
      <div class="assembly-items">
        @if (filteredAssemblies().length === 0) {
          @if (assemblies().length === 0) {
            <div class="empty-state">
              <modus-wc-icon name="package" decorative size="lg"></modus-wc-icon>
              <p>No assemblies created</p>
              <span class="hint">Select elements in the 3D viewer and create an assembly</span>
            </div>
          } @else {
            <div class="empty-state">
              <modus-wc-icon name="cancel_circle" decorative size="lg"></modus-wc-icon>
              <p>No results found</p>
              <span class="hint">Try a different search term</span>
            </div>
          }
        } @else {
          @for (assembly of filteredAssemblies(); track assembly.id) {
            <fabui-assembly-list-item
              [assembly]="assembly"
              [isActive]="activeAssemblyId() === assembly.id"
              (itemClicked)="assemblyClicked.emit($event)"
              (highlightRequested)="highlightRequested.emit($event)"
              (isolateRequested)="isolateRequested.emit($event)"
              (colorToggleRequested)="colorToggleRequested.emit($event)"
              (deleteRequested)="deleteRequested.emit($event)">
            </fabui-assembly-list-item>
          }
        }
      </div>
    </div>
  `,
  styleUrl: './assembly-list.component.scss'
})
export class AssemblyListComponent {
  // Inputs
  readonly assemblies = input<IFabItem[]>([]);
  readonly activeAssemblyId = input<string | null>(null);

  // Outputs
  readonly assemblyClicked = output<IFabItem>();
  readonly highlightRequested = output<IFabItem>();
  readonly isolateRequested = output<IFabItem>();
  readonly colorToggleRequested = output<IFabItem>();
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
