import { Component,  EventEmitter,  Input,  OnInit, Output} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectManageMode, selectSystemDef } from '../../+state/tool-belt.selector';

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
  isManageMode$: Observable<boolean>;
  width= "323px";
  height="30px";
  className= "select-system-box"
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor(private store: Store) {
  }

  ngOnInit(): void {
    this.systemDef$ = this.store.select(selectSystemDef);   
    this.isManageMode$ = this.store.select(selectManageMode);
    this.isManageMode$.subscribe((data) => {
      this.width = data ? "490px" : "323px";
    });
  };
  
  onValueChanged(e:any){
    this.valueChanged.emit(e);
  }

}
