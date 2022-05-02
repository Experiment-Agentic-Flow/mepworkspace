import { Component, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';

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
  showLinkIcon = true;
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
      this.showLinkIcon = true;
      this.displayName = this.selection.multiDrawingLink.linkDrawingName;
      this.linkId = this.selection.multiDrawingLink.linkRevisionId;
      this.linkType = 'MULTI_DRAWING';
    }
    if(this.selection && this.selection.linkedView) {
      this.showLinkIcon = false;
      this.displayName = this.selection.linkedView.linkDrawingName;
      this.linkId = this.selection.linkedView.linkedViewPartnerId;     
      this.linkType = 'LINKED_VIEW'; 
    }
  }

  followLink() {
    switch (this.linkType) {
      case 'MULTI_DRAWING':
        this.hoverPanelEvent.emit(this.linkId);
        break;

      case 'LINKED_VIEW':
        this.navigateToLinkedView.emit(this.linkId);
        break;

      default:
        this.hoverPanelEvent.emit(this.linkId);
        break;
    }   
    
  }
}
