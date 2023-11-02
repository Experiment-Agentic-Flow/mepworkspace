import { Component,  EventEmitter,  OnInit, Output} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';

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
  width="305px";
  height="30px";
  className= "select-category-box"

  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  constructor() {}

  ngOnInit(): void {
    this.categories$ = of([]);    // todo: get categories from store
  };
  
  onValueChanged(e:any){
    this.valueChanged.emit(e);
  }

}
