import { Component, OnInit, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ItemManagerViewModel } from '../../models/item-manager.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'itemmanager-navigation-pane',
  templateUrl: './navigation-pane.component.html',
  styleUrls: ['./navigation-pane.component.scss']
})
export class NavigationPaneComponent implements OnInit {

  @Input() itemLists: ItemManagerViewModel[];
  @Input() folders: ItemManagerViewModel[];

  constructor() { 

  }

  ngOnInit() {
    
  }

}
