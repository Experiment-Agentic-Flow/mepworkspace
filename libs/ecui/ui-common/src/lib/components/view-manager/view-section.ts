import { ViewInfoType } from '../../view/view-info';
import { ViewItem } from './view-item';

export class ViewSection {
  viewType: ViewInfoType;
  title: string;
  items: ViewItem[] = [];
  isExpanded = false;

  hovering = false;
  focused = false;
  get backColor(): string {
    return this.isExpanded || (!this.focused && !this.hovering) ? 'white' : '#e2e2e7';
  }
}
