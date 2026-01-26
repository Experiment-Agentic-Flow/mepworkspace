import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { IFabItem, AssemblyStatusType } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-assembly-list-item',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcIconComponent],
  template: `
    <div 
      class="assembly-item"
      [class.active]="isActive()"
      [class.colorized]="assembly().isColorized === true"
      (click)="itemClicked.emit(assembly())">
      
      <!-- Color indicator -->
      <div 
        class="color-indicator"
        [style.background-color]="assembly().assemblyColor || '#6a6e79'">
      </div>

      <!-- Assembly info -->
      <div class="assembly-info">
        <div class="assembly-name">{{ assembly().name }}</div>
        <div class="assembly-meta">
          <span class="part-count">
            <modus-wc-icon name="layer" decorative size="sm"></modus-wc-icon>
            {{ assembly().itemIds?.length || 0 }} parts
          </span>
          <modus-wc-badge 
            [color]="getStatusBadgeColor()" 
            size="sm">
            {{ getStatusLabel() }}
          </modus-wc-badge>
        </div>
      </div>

      <!-- Quick actions -->
      <div class="assembly-actions">
        <modus-wc-button
          variant="borderless"
          color="tertiary"
          size="sm"
          shape="square"
          [attr.title]="assembly().isColorized ? 'Hide color' : 'Show color'"
          (buttonClick)="onColorToggle($event)">
          <modus-wc-icon [name]="assembly().isColorized ? 'palette' : 'paint_bucket'" decorative size="sm"></modus-wc-icon>
        </modus-wc-button>
        <modus-wc-button
          variant="borderless"
          color="tertiary"
          size="sm"
          shape="square"
          title="Highlight in viewer"
          (buttonClick)="onHighlight($event)">
          <modus-wc-icon name="cursor" decorative size="sm"></modus-wc-icon>
        </modus-wc-button>
        <modus-wc-button
          variant="borderless"
          color="tertiary"
          size="sm"
          shape="square"
          title="Isolate in viewer"
          (buttonClick)="onIsolate($event)">
          <modus-wc-icon name="window" decorative size="sm"></modus-wc-icon>
        </modus-wc-button>
        <modus-wc-button
          variant="borderless"
          color="tertiary"
          size="sm"
          shape="square"
          title="Delete assembly"
          (buttonClick)="onDelete($event)">
          <modus-wc-icon name="delete" decorative size="sm"></modus-wc-icon>
        </modus-wc-button>
      </div>
    </div>
  `,
  styleUrl: './assembly-list-item.component.scss'
})
export class AssemblyListItemComponent {
  // Inputs
  readonly assembly = input.required<IFabItem>();
  readonly isActive = input<boolean>(false);

  // Outputs
  readonly itemClicked = output<IFabItem>();
  readonly highlightRequested = output<IFabItem>();
  readonly isolateRequested = output<IFabItem>();
  readonly colorToggleRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();

  getStatusBadgeColor(): string {
    const status = this.assembly().fabDataAssembly?.assemblyStatus;
    if (!status) return 'tertiary';
    
    switch (status) {
      case AssemblyStatusType.None:
        return 'tertiary';
      case AssemblyStatusType.ReadyForFabrication:
        return 'warning';
      case AssemblyStatusType.InFabrication:
        return 'primary';
      case AssemblyStatusType.Fabricated:
      case AssemblyStatusType.Shipped:
      case AssemblyStatusType.Installed:
        return 'success';
      case AssemblyStatusType.Mixed:
        return 'secondary';
      default:
        return 'tertiary';
    }
  }

  getStatusLabel(): string {
    return this.assembly().fabDataAssembly?.assemblyStatus || 'None';
  }

  onHighlight(event: Event): void {
    event.stopPropagation();
    this.highlightRequested.emit(this.assembly());
  }

  onIsolate(event: Event): void {
    event.stopPropagation();
    this.isolateRequested.emit(this.assembly());
  }

  onColorToggle(event: Event): void {
    event.stopPropagation();
    this.colorToggleRequested.emit(this.assembly());
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    this.deleteRequested.emit(this.assembly());
  }
}
