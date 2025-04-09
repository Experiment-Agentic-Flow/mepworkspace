import { Component, EventEmitter, Input, Output, input } from '@angular/core';

@Component({
  selector: 'mep-hover-panel',
  templateUrl: './hover-panel.component.html',
  styleUrls: ['./hover-panel.component.css'],
  standalone: false,
})
export class HoverPanelComponent {
  @Input() position: any;
  links = input<
    {
      title: string;
      linkData: any;
    }[]
  >();
  @Input() display: boolean;

  @Output() hoverPanelEvent = new EventEmitter<any>();

  followLink(data: any) {
    this.hoverPanelEvent.emit(data);
  }
}
