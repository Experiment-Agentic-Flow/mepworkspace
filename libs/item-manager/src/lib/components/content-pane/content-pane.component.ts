import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ItemManagerViewModel } from '../../models/item-manager.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'itemmanager-content-pane',
  templateUrl: './content-pane.component.html',
  styleUrls: ['./content-pane.component.scss']
})
export class ContentPaneComponent implements OnInit {

  @Output() onClickElement = new EventEmitter<string>();

  @Input() itemLists: ItemManagerViewModel[];
  @Input() folders: ItemManagerViewModel[];
  @Input() activeElement: string;

  constructor() { 

  }

  ngOnInit() {
    
  }

  setActiveElement(id) {
    this.onClickElement.emit(id);
  }

}
