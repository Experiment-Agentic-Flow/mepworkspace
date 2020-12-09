import { gridStyle } from './../../models/grid-style';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewEncapsulation
} from '@angular/core';

@Component({
  selector: 'mep-grid-view',
  templateUrl: './grid-view.component.html',
  styleUrls: ['./grid-view.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GridViewComponent implements OnInit {
  @Input() gridStyle: gridStyle;
  @Input() iconClass: string = 'placeholder' // any trimble icon suffix i.e ticons-folder = folder
  @Input() items: any[];
  @Input() selectedItemId: string;
  @Input() title: string;
  @Input() displayName: string;
  @Input() scrollToSelectedElement: boolean = true;
  @Output() selectedItemChanged = new EventEmitter();
  @ContentChild('itemIcon') iconTemplateRef: TemplateRef<any>; // look for a custom icon element provided by <ng-Template #itemIcon></ng-template>

  constructor() {
  }

  ngOnInit() { }

  itemSelected = (selectedItem: any) => {
    this.selectedItemId = selectedItem.id;
    this.selectedItemChanged.emit(selectedItem);
  }

  get isCardView() {
    return this.gridStyle === 'card';
  }

  get isTileView() {
    return this.gridStyle === 'tile';
  }
}
