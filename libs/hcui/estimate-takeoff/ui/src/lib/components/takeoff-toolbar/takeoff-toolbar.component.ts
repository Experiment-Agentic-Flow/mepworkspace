import { AfterViewInit, Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { WindowToken } from '../../window';
import { ToolbarOptions } from '../models/toolbar-options';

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
  @Output() noToolbarButtonsActive = new EventEmitter<any>();

  @Input() defaultActiveItem: string;
  @Input() showNextButton = false;
  @Input() nextButtonText: string;
  @Input() nextButtonRouterLink: string;
  
  _isAddTakeoffDisabled: boolean;
  @Input() set isAddTakeoffDisabled(value: boolean){
    if (value){
      this.resetDisabledIcons();
    }
    this._isAddTakeoffDisabled = value;
  } 

  ESTIMATE_TAKEOFF_URL = '/estimate-takeoff';

  constructor(@Inject(WindowToken) private window: Window, private router: Router) {}

  ngOnInit() {
    if(!this.defaultActiveItem) {
      this.defaultActiveItem = this.router.url.split('/').pop();
    }
  }

  ngAfterViewInit() {
    this.setEventHandlers();
    this.setDefaultActiveElement();
  }

  setDefaultActiveElement() {
    switch(this.defaultActiveItem) {
      case ToolbarOptions.Quick:
        this.setActiveElement(document.getElementById("quickTakeoff"));
        break;
      case ToolbarOptions.Search:
        this.setActiveElement(document.getElementById("estimateTakeoffSearch"));
        break;
      case ToolbarOptions.CustomItem:
        this.setActiveElement(document.getElementById("estimateTakeoffCustomItem"));
        break;
      case ToolbarOptions.AuditTrail:
        this.setActiveElement(document.getElementById("estimateTakeoffAuditTrail"));
        break;
    }
  }

  setActiveElement(element : Element) {
    const active = document.getElementsByClassName('active')[0];
    //if active element found then toggle it? Most definitely only true when none of the buttons on the toolbar are active.
    if (active) {
      this.noToolbarButtonsActive.emit();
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

  //remove active on disabled icons.
  resetDisabledIcons(){
    const active = document.getElementsByClassName('active')[0];
    if(active) {
      if(active.id !== "estimateTakeoffAuditTrail") {
        if(!this.window.location.href.includes(this.ESTIMATE_TAKEOFF_URL)) {
          active.classList.remove('active');
        }
      }
    }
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
