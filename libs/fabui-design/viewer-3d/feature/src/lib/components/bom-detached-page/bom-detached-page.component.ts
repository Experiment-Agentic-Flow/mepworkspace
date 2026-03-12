import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BomPanelComponent } from '../bom-panel/bom-panel.component';

@Component({
  selector: 'fabui-bom-detached-page',
  standalone: true,
  imports: [CommonModule, BomPanelComponent],
  templateUrl: './bom-detached-page.component.html',
  styleUrls: ['./bom-detached-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomDetachedPageComponent {}
