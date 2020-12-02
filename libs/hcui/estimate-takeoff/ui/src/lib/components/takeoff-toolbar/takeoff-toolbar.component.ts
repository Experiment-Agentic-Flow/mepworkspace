import { AfterViewInit, Component, EventEmitter, OnInit, Output } from '@angular/core';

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

  constructor() {}

  ngOnInit() {
    
  }

  ngAfterViewInit() {
    this.setActiveElement();
  }


  setActiveElement() {
    const elements = document.getElementsByClassName('trimble-icon-anchor');
    Array.from(elements).forEach(function(e) { 
      e.addEventListener('click', () => {
        let active = document.getElementsByClassName('active')[0];
        if(active) {
          if(active.classList == e.classList) {
            active.classList.remove('active');
            return;
          }
          active.classList.remove('active');
        }
        e.classList.add('active');
      });
    });
  }

  resetActiveElement() {
    document.getElementsByClassName('active')[0]?.classList.remove('active');
  }
}
