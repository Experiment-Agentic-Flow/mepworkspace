import { Component,  EventEmitter,  OnInit, Output} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { selectManageMode } from '../../+state/tool-belt.selector';

@Component({
  selector: 'hcworkspace-select-category',
  templateUrl: './select-category.component.html'
})
export class SelectCategoryComponent implements OnInit {

  categories$: Observable<any[]>;
  disabled= false;
  key= "name";
  showClearButton= false;
  placeholder="Categories";
  isManageMode$: Observable<boolean>;
  width="305px";
  height="30px";
  className= "select-category-box"

  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.categories$ = of([]);    // todo: get categories from store
    this.isManageMode$ = this.store.select(selectManageMode);
    this.isManageMode$.subscribe((data) => {
      this.width = data ? "472px" : "305px";
  });
  }
  
  onValueChanged(e:any){
    this.valueChanged.emit(e);
  }

}
