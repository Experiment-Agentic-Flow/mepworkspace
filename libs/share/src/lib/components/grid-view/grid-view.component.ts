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
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-grid-view',
  templateUrl: './grid-view.component.html',
  styleUrls: ['./grid-view.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GridViewComponent implements OnInit {
  @Input() gridStyle: string = 'card' || 'tile';
  @Input() iconClass: string = '' // any trimble icon suffix i.e ticons-folder = folder
  @Input() items: any[] = [{ name: 'item', id: '1001', sortOrder: 1}]
  @Input() selectedItemId: string;
  @Input() title: string;
  @Input() displayName: string;
  @Input() scrollToSelectedElement: boolean = true;
  @Output() selectedItemChanged = new EventEmitter();
  @ContentChild('itemIcon', { static: false }) iconTemplateRef: TemplateRef<any>; // look for a custom icon element provided by <ng-Template #itemIcon></ng-template>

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
