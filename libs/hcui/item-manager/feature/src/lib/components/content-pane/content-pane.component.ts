import { Component, OnInit, Input, Output, EventEmitter, AfterViewChecked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ItemManagerObject } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'itemmanager-content-pane',
  templateUrl: './content-pane.component.html',
  styleUrls: ['./content-pane.component.scss']
})
export class ContentPaneComponent implements OnInit, AfterViewChecked {

  @Output() onClickElement = new EventEmitter<string>();
  @Output() setHasNewElement = new EventEmitter<boolean>();

  @Input() itemLists: ItemManagerObject[];
  @Input() folders: ItemManagerObject[];
  @Input() activeElement: string;
  @Input() hasNewElement: boolean;

  constructor() {

  }

  ngOnInit() {

  }

  ngAfterViewChecked(){
    if ( this.hasNewElement ) {
      console.log("MADE IT TO AFTER VIEW CHECKED")
      const newElement = document.getElementById(this.activeElement);
      if ( newElement ) {
        newElement.scrollIntoView({ behavior: "smooth" });
      }
      setTimeout( () => this.setHasNewElement.emit(false) );
    }
  }

  setActiveElement(id) {
    this.onClickElement.emit(id);
  }

}
