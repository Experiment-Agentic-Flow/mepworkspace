import { Component,  EventEmitter,  OnDestroy,  OnInit, Output} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription, of } from 'rxjs';
import { selectManageMode } from '../../+state/tool-belt.selector';
import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';
import { GlobalConstants } from '../../constants/global-constants';

@Component({
  selector: 'hcworkspace-select-category',
  templateUrl: './select-category.component.html'
})
export class SelectCategoryComponent implements OnInit, OnDestroy {

  categories$: Observable<any[]>;
  disabled= false;
  key= "name";
  showClearButton= false;
  placeholder="Categories";
  isManageMode$: Observable<boolean>;
  width="305px";
  height="30px";
  className= "select-category-box"
  isManageModeSubscription: Subscription;
  selectedCategory: string = "";
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.categories$ = of([]);    // todo: get categories from store
    this.isManageMode$ = this.store.select(selectManageMode);
    this.isManageModeSubscription = this.isManageMode$.subscribe((data) => {
      this.width = data ? "472px" : "305px";
  });

  }
  
  onValueChanged(e:any){
    this.valueChanged.emit(e);
  }

  ngOnDestroy(): void {
    if (this.isManageModeSubscription) {
      this.isManageModeSubscription.unsubscribe();
    }
  }

}
