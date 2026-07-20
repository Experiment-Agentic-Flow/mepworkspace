import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ItemInfo } from '../models/item-info.model';

@Component({
  selector: 'mep-item-info',
  templateUrl: './item-info.component.html',
  styleUrls: ['./item-info.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ItemInfoComponent {
  @Input() title: string;
  @Input() items: ItemInfo[] = [];
  @Output() closeClick = new EventEmitter();

  onCloseClick() {
    this.closeClick.emit();
  }
}
