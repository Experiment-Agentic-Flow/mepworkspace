import { Component,Output, EventEmitter ,Input, Inject, OnInit} from '@angular/core';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';

import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'sysque-cable-tray-system',
  templateUrl: './cable-tray-system.component.html',
  styleUrls: ['./cable-tray-system.component.scss'],
})
export class CableTraySystemComponent implements OnInit{
  tests=["test1","test2","test3"]
  @Output() updateIsClearance = new EventEmitter<boolean>();
  @Input() isClearance: any;
  ProjectList$: Observable<string[]>;
  projectSubscription: Subscription;
  WireSpecList$: Observable<string[]>;
  wireSpecSubscription: Subscription;
 
  @Input() needToShow: boolean = false;
  @Output() onProjectChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() onWireFillChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() numberBoxItemsChnaged: EventEmitter<any> = new EventEmitter<any>();
  @Input() projectList: Observable<string[]>;
  @Input() wireSpecList: Observable<string[]>;
  numberBoxItems: SysqueNumberBoxVM

  ngOnInit(): void {
   }
  onCableTraytValueChanged(event: any) {
    console.log(event);
    this.updateIsClearance.emit(event.detail);
  }
   onFocusOutEvent(event: any,textLabel:string) {
    
    this.numberBoxItems =({label: textLabel, value: event.target.value, isMetric: false});
    this.numberBoxItemsChnaged.emit(this.numberBoxItems);
  }

  onProjectValueChanged(event: any) {
     this.onProjectChanged.emit(event.value);
  

  
  }
  onWireFillSpecValueChanged(event: any) {
    this.onWireFillChanged.emit(event.value);
   

 }
}


