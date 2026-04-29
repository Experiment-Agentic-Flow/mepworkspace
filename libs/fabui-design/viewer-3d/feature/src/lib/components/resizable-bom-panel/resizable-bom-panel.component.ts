import {
  ChangeDetectionStrategy,
  Component,
  signal,
  OnInit,
  OnDestroy,
  effect,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { BomPanelComponent } from '../bom-panel/bom-panel.component';
import { STORAGE_KEYS } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-resizable-bom-panel',
  standalone: true,
  imports: [CommonModule, BomPanelComponent],
  templateUrl: './resizable-bom-panel.component.html',
  styleUrls: ['./resizable-bom-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResizableBomPanelComponent implements OnInit, OnDestroy {
  isOpen = signal(false);
  panelLayout = signal<'side' | 'bottom'>('side');

  @Output() layoutChanged = new EventEmitter<'side' | 'bottom'>();
  panelWidth = signal(500); // Default width in pixels (for side layout)
  panelHeight = signal(400); // Default height in pixels (for bottom layout)

  private minWidth = 300;
  private maxWidth = 1200;
  private minHeight = 200;
  private maxHeight = 800;

  private isResizing = false;
  private startX = 0;
  private startY = 0;
  private startWidth = 0;
  private startHeight = 0;

  private mouseMoveBound = this.onMouseMove.bind(this);
  private mouseUpBound = this.onMouseUp.bind(this);

  constructor() {
    // Trigger viewer resize when panel dimensions change
    effect(() => {
      const width = this.panelWidth();
      const height = this.panelHeight();
      const layout = this.panelLayout();
      const open = this.isOpen();

      // Dispatch custom event so the 3D viewer can respond to resize
      if (open) {
        window.dispatchEvent(
          new CustomEvent('bom-panel-resize', {
            detail: { width, height, layout },
          })
        );
      }
    });
  }

  ngOnInit(): void {
    // Load saved layout preference from localStorage
    const savedLayout = localStorage.getItem(STORAGE_KEYS.bomPanelLayout) as 'side' | 'bottom' | null;
    if (savedLayout) {
      this.panelLayout.set(savedLayout);
      // Emit to parent so it can update its CSS class
      this.layoutChanged.emit(savedLayout);
    }
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.set(!this.isOpen());
  }

  toggleLayout(layout: 'side' | 'bottom'): void {
    this.panelLayout.set(layout);
    // Save preference to localStorage
    localStorage.setItem(STORAGE_KEYS.bomPanelLayout, layout);
    // Emit event to parent component
    this.layoutChanged.emit(layout);
  }

  onResizeStart(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;

    if (this.panelLayout() === 'side') {
      this.startX = event.clientX;
      this.startWidth = this.panelWidth();
      document.body.style.cursor = 'ew-resize';
    } else {
      this.startY = event.clientY;
      this.startHeight = this.panelHeight();
      document.body.style.cursor = 'ns-resize';
    }

    document.addEventListener('mousemove', this.mouseMoveBound);
    document.addEventListener('mouseup', this.mouseUpBound);
    document.body.style.userSelect = 'none';
  }

  private onMouseMove(event: MouseEvent): void {
    if (!this.isResizing) return;

    if (this.panelLayout() === 'side') {
      const delta = this.startX - event.clientX;
      const newWidth = Math.max(this.minWidth, Math.min(this.maxWidth, this.startWidth + delta));
      this.panelWidth.set(newWidth);
    } else {
      const delta = this.startY - event.clientY;
      const newHeight = Math.max(this.minHeight, Math.min(this.maxHeight, this.startHeight + delta));
      this.panelHeight.set(newHeight);
    }
  }

  private onMouseUp(): void {
    this.isResizing = false;
    document.removeEventListener('mousemove', this.mouseMoveBound);
    document.removeEventListener('mouseup', this.mouseUpBound);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }

  ngOnDestroy(): void {
    // Clean up event listeners
    document.removeEventListener('mousemove', this.mouseMoveBound);
    document.removeEventListener('mouseup', this.mouseUpBound);
  }
}
