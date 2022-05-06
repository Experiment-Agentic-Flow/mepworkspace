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
  linkType: string;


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
      this.linkType = LinkType.MultiDrawingLink;
    }
    if(this.selection && this.selection.linkedView) {
      this.displayName = this.selection.linkedView.linkDrawingName;
      this.linkId = this.selection.linkedView.linkedViewPartnerGroupId;     
      this.linkType = LinkType.LinkedViewLink; 
    }
  }

  followLink() {
    switch (this.linkType) {
      case LinkType.MultiDrawingLink:
        this.hoverPanelEvent.emit(this.linkId);
        break;

      case LinkType.LinkedViewLink:
        this.navigateToLinkedView.emit(this.selection.linkedView);
        break;

      default:
        this.hoverPanelEvent.emit(this.linkId);
        break;
    }   
    
  }
}
