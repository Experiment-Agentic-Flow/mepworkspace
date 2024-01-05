import {  Component,  EventEmitter,  Input,  OnDestroy,  OnInit, Output} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { selectManageMode, selectSystemInfo } from '../../+state/tool-belt.selector';
import { UpdateSystemInfoSuccess } from '../../+state/toolbelt.actions';
import { SystemState } from '../../models/system-state';
import { GlobalConstants } from '../../constants/global-constants';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';

@Component({
  selector: 'hcworkspace-select-system',
  templateUrl: './select-system.component.html'
})
export class SelectSystemComponent implements OnInit, OnDestroy  {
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
  selectedSystem: string = "";
  systemState: SystemState ;
  constructor(private store: Store, private localStorageService: LocalStorageService) {

  }

  ngOnInit(): void {
    this.isManageMode$ = this.store.select(selectManageMode);
    this.isManageModeSubscription = this.isManageMode$.subscribe((data) => {
      this.width = data ? "490px" : "323px";
    });
    this.systemInfo$ = this.store.select(selectSystemInfo); 
    window.addEventListener('storage', this.handleStorageEvent .bind(this));
    this.systemState = this.localStorageService.getStorage(GlobalConstants.SYSTEM_STATE);
    this.selectedSystem = this.systemState?.selectedSystem??"";
  
}

  onValueChanged(e:any){
    this.valueChanged.emit(e);
    
   
  }

  ngOnDestroy(): void {
    if (this.isManageModeSubscription) {
      this.isManageModeSubscription.unsubscribe();
    }
  }

  handleStorageEvent(event: StorageEvent) {
   
       if(event.key === GlobalConstants.SYSTEM_STATE){
        
         const data = JSON.parse(event.newValue);
         console.log(`new system was selected: ${data.selectedSystem}`);
         if( this.selectedSystem !== data.selectedSystem){
          this.selectedSystem = data.selectedSystem
        }
       }
     

       if (event.key === 'systemInfo') {
        const data = JSON.parse(event.newValue);
        this.store.dispatch(UpdateSystemInfoSuccess({ systemInfo: data }));
      }

  }
}
