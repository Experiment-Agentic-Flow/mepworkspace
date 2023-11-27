import { Component,  EventEmitter,  OnDestroy,  OnInit, Output} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { selectManageMode, selectSystemInfo } from '../../+state/tool-belt.selector';
import { UpdateSystemInfoSuccess } from '../../+state/toolbelt.actions';

@Component({
  selector: 'hcworkspace-select-system',
  templateUrl: './select-system.component.html'
})
export class SelectSystemComponent implements OnInit, OnDestroy {
  systemInfo$: Observable<any[]>;
  disabled= false;
  key= "name";
  showClearButton= false;
  placeholder="System";
  isManageMode$: Observable<boolean>;
  width= "323px";
  height="30px";
  className= "select-system-box"
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();
  isManageModeSubscription: Subscription;

  constructor(private store: Store) {
  }

  ngOnInit(): void {
    this.isManageMode$ = this.store.select(selectManageMode);
    this.isManageModeSubscription = this.isManageMode$.subscribe((data) => {
      this.width = data ? "490px" : "323px";
    });
    this.systemInfo$ = this.store.select(selectSystemInfo);    
  };

  onValueChanged(e:any){
    window.addEventListener('storage', (event) => {
      if (event.key === 'systemInfo') {
        const data = JSON.parse(event.newValue);
        this.store.dispatch(UpdateSystemInfoSuccess({ systemInfo: data }));
      }
    });
    this.valueChanged.emit(e);
  }

  ngOnDestroy(): void {
    if (this.isManageModeSubscription) {
      this.isManageModeSubscription.unsubscribe();
    }
  }
}
