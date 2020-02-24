import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'itemmanager-navigation-pane',
  templateUrl: './navigation-pane.component.html',
  styleUrls: ['./navigation-pane.component.scss']
})
export class NavigationPaneComponent implements OnInit {

  itemManager: any;

  constructor(private translocoService: TranslocoService) { 
    this.itemManager = translocoService.translateObject('itemManager');
  }

  ngOnInit() {
  }

}
