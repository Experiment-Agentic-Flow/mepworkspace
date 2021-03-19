import { AfterViewInit, Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { WindowToken } from '../../window';

@Component({
  selector: 'mep-takeoff-toolbar',
  templateUrl: './takeoff-toolbar.component.html',
  styleUrls: ['./takeoff-toolbar.component.scss']
})
export class TakeoffToolbarComponent implements OnInit, AfterViewInit {
  @Output() quickTakeOffClicked = new EventEmitter<any>();
  @Output() searchClicked = new EventEmitter<any>();
  @Output() addCustomItemClicked = new EventEmitter<any>();
  @Output() auditTrailClicked = new EventEmitter<any>();
  defaultActiveItem: string;

  ESTIMATE_TAKEOFF_URL = '/estimate-takeoff';

  constructor(@Inject(WindowToken) private window: Window, private router: Router) {}

  ngOnInit() {
    this.defaultActiveItem = this.router.url;
  }

  ngAfterViewInit() {
    this.setEventHandlers();
    this.setDefaultActiveElement();
  }

  setDefaultActiveElement() {
    switch(this.defaultActiveItem) {
      case this.ESTIMATE_TAKEOFF_URL+'/quick':
        this.setActiveElement(document.getElementById("quickTakeoff"));
        break;
      case this.ESTIMATE_TAKEOFF_URL+'/search':
        this.setActiveElement(document.getElementById("estimateTakeoffSearch"));
        break;
      case this.ESTIMATE_TAKEOFF_URL+'/custom-item':
        this.setActiveElement(document.getElementById("estimateTakeoffCustomItem"));
        break;
      case this.ESTIMATE_TAKEOFF_URL+'/audit-trail':
        this.setActiveElement(document.getElementById("estimateTakeoffAuditTrail"));
        break;
    }
  }

  setActiveElement(element : Element) {
    const active = document.getElementsByClassName('active')[0];
    if(active) {
      if(active.classList == element.classList) {
        if(!this.window.location.href.includes(this.ESTIMATE_TAKEOFF_URL)) {
          active.classList.remove('active');
        }
        return;
      }
      active.classList.remove('active');
    }
    element.classList.add('active');
  }


  setEventHandlers() {
    const elements = document.getElementsByClassName('trimble-icon-anchor');
    Array.from(elements).forEach(function(element) {
      element.addEventListener('click', () => {
        this.setActiveElement(element)
      });
    }.bind(this));
  }

  resetActiveElement() {
    document.getElementsByClassName('active')[0]?.classList.remove('active');
  }
}
