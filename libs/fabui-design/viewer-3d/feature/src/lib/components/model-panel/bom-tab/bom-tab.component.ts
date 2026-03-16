import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcProgressComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';

interface BOMPart {
  id: string;
  partNumber?: string;
  name: string;
  familyName?: string;
  dimensions?: string;
  material?: string;
}

@Component({
  selector: 'fabui-bom-tab',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcProgressComponent, ModusWcIconComponent],
  templateUrl: './bom-tab.component.html',
  styleUrls: ['../model-panel-content/model-panel-content.component.scss', './bom-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomTabComponent {
  // Inputs
  readonly parts = input<BOMPart[]>([]);
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);

  // Outputs
  readonly refreshRequested = output<void>();
}
