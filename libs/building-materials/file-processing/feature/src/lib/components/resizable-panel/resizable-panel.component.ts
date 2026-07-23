import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DxResizableModule } from 'devextreme-angular';
import { ResizeEndEvent } from 'devextreme/ui/resizable';

@Component({
  selector: 'mep-resizable-panel',
  imports: [DxResizableModule],
  templateUrl: './resizable-panel.component.html',
  styleUrls: ['./resizable-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MepResizablePanelComponent {
  readonly width = input<number>(576);
  readonly minWidth = input<number>(576);
  readonly maxWidth = input<number>(960);
  readonly widthChange = output<number>();

  protected onResizeEnd(e: ResizeEndEvent): void {
    if (e.width !== undefined) {
      this.widthChange.emit(e.width);
    }
  }
}
