import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import {DxDataGridModule} from 'node_modules/devextreme-angular'
import { ViewComponent } from './view.component';
import { Store, StateObservable, StoreModule } from 'node_modules/@ngrx/store';
import { userReducer } from '@hcworkspace/authenticate';

describe('ViewComponent', () => {
  let component: ViewComponent;
  let fixture: ComponentFixture<ViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, StoreModule.forRoot({categories: userReducer})],
      declarations: [ViewComponent],
      providers: [Store, StateObservable]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
