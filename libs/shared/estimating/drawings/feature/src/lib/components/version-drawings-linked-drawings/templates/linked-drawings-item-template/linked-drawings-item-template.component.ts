import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'mep-linked-drawings-item-template',
  standalone: true,
  templateUrl: './linked-drawings-item-template.component.html',
  styleUrls: ['./linked-drawings-item-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkedDrawingsItemTemplateComponent{
  @Input() currentDrawingName: string;
  @Input() newDrawingName: string;

  constructor() { }

}
