import { Directive, OnDestroy, input, output } from '@angular/core';

@Directive({
  selector: '[mepPanelResize]',
  standalone: true,
  host: { '(mousedown)': 'onMouseDown($event)' },
})
export class PanelResizeDirective implements OnDestroy {
  readonly startWidth = input<number>(580);
  readonly minWidth = input<number>(576);
  readonly maxWidth = input<number>(960);

  readonly widthChange = output<number>();

  private isResizing = false;
  private _startX = 0;
  private _startWidth = 0;
  private readonly mouseMoveBound = this.onMouseMove.bind(this);
  private readonly mouseUpBound = this.onMouseUp.bind(this);

  onMouseDown(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;
    this._startX = event.clientX;
    this._startWidth = this.startWidth();
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', this.mouseMoveBound);
    document.addEventListener('mouseup', this.mouseUpBound);
  }

  private onMouseMove(event: MouseEvent): void {
    if (!this.isResizing) {
      return;
    }
    const delta = this._startX - event.clientX;
    const newWidth = Math.max(this.minWidth(), Math.min(this.maxWidth(), this._startWidth + delta));
    this.widthChange.emit(newWidth);
  }

  private onMouseUp(): void {
    this.isResizing = false;
    document.removeEventListener('mousemove', this.mouseMoveBound);
    document.removeEventListener('mouseup', this.mouseUpBound);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }

  ngOnDestroy(): void {
    document.removeEventListener('mousemove', this.mouseMoveBound);
    document.removeEventListener('mouseup', this.mouseUpBound);
  }
}
