import { Component, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { LinkType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Component({
  selector: 'mep-hover-panel',
  templateUrl: './hover-panel.component.html',
  styleUrls: ['./hover-panel.component.css'],
  standalone: false
})
export class HoverPanelComponent implements OnInit, OnChanges {
  @Input() position: any;
  @Input() selection: any;
  @Input() display: boolean;

  @Output() hoverPanelEvent = new EventEmitter<any>();

  displayName: string;
  linkId: string;
  data: any;

  constructor() { }

  ngOnInit() {
    this.refreshPanel();
  }
  ngOnChanges() {
    this.refreshPanel();
  }

  refreshPanel() {
    if(this.selection && this.selection.multiDrawingLink) {
      this.displayName = this.selection.multiDrawingLink.linkDrawingName;
      this.linkId = this.selection.multiDrawingLink.linkRevisionId;
      this.data = { linkType: LinkType.MultiDrawingLink, drawingId: this.linkId };
    }
    if(this.selection && this.selection.linkedView) {
      this.displayName = this.selection.linkedView.linkDrawingName;
      this.linkId = this.selection.linkedView.linkedViewPartnerDrawingId; 
      this.data = { linkType: LinkType.LinkedViewLink, drawingId: this.linkId, viewport: this.selection.linkedView.viewport }
    }
  }

  followLink() {
    this.hoverPanelEvent.emit(this.data);
  }
}
