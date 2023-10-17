import { Component,  EventEmitter,  OnInit, Output} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectSystemDef } from '../../+state/tool-belt.selector';

@Component({
  selector: 'hcworkspace-select-system',
  templateUrl: './select-system.component.html'
})
export class SelectSystemComponent implements OnInit {

  systemDef$: Observable<any[]>;
  disabled= false;
  key= "name";
  showClearButton= false;
  placeholder="System";
  width="350px";
  height="32px";
  className= "select-system-box"

  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.systemDef$ = this.store.select(selectSystemDef);    
  };
  
  onValueChanged(e:any){
    this.valueChanged.emit(e);
  }

}
