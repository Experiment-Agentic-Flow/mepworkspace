import { Component, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { LinkType } from '@hcworkspace/shared/canvas-framework/model';

@Component({
  selector: 'mep-hover-panel',
  templateUrl: './hover-panel.component.html',
  styleUrls: ['./hover-panel.component.css']
})
export class HoverPanelComponent implements OnInit, OnChanges {
  @Input() position: any;
  @Input() selection: any;
  @Input() display: boolean;

  @Output() hoverPanelEvent = new EventEmitter<any>();
  @Output() navigateToLinkedView = new EventEmitter<any>();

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
      this.data = { linkType: LinkType.LinkedViewLink, linkedViewPartnerDrawingId: this.linkId, viewport: this.selection.linkedView.viewport }
    }
  }

  followLink() {
    this.hoverPanelEvent.emit(this.data);
  }
}
