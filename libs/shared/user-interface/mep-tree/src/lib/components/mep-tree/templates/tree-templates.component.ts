import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'mep-tree-templates',
  templateUrl: './tree-templates.component.html',
  styleUrls: ['./tree-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class TreeTemplatesComponent {}
