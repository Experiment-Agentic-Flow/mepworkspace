import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';

@Component({
  selector: 'mep-add-list-item',
  templateUrl: './add-list-item.component.html',
  styleUrls: ['./add-list-item.component.scss'],
})
export class AddListItemComponent {
  @Output() isClosed: EventEmitter<boolean> = new EventEmitter();
  @Input() isOpen = false;
  @Input() contentSearchOptions: ContentSearchOptions;

  contentSources = ['Library'];

  onClose() {
    this.isOpen = false;
    this.isClosed.emit(true);
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.isOpen = false;
      this.isClosed.emit(true);
    }
  }

  getImageSource(option: string) {
    return '/assets/shared/images/' + option.toLowerCase() + '.svg';
  }
}
