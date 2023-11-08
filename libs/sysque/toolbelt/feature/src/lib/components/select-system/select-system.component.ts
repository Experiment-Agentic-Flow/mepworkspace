import { Component,  EventEmitter,  OnInit, Output} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectSystemInfo } from '../../+state/tool-belt.selector';

@Component({
  selector: 'hcworkspace-select-system',
  templateUrl: './select-system.component.html'
})
export class SelectSystemComponent implements OnInit {

  systemInfo$: Observable<any[]>;
  disabled= false;
  key= "name";
  showClearButton= false;
  placeholder="System";
  width="323px";
  height="30px";
  className= "select-system-box"

  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.systemInfo$ = this.store.select(selectSystemInfo);    
  };
  
  onValueChanged(e:any){
    this.valueChanged.emit(e);
  }

}
