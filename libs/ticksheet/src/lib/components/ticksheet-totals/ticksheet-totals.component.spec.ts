import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { empty } from "rxjs";
import { TicksheetTotalsComponent } from './ticksheet-totals.component';
import { Store } from '@ngrx/store';

describe('TicksheetTotalsComponent', () => {
  let component: TicksheetTotalsComponent;
  let fixture: ComponentFixture<TicksheetTotalsComponent>;

  beforeEach(async(() => {

    const storeStub = <any>{
      select(selector: any) { return empty(); },
      dispatch(action: any) { }
  }
    TestBed.configureTestingModule({
      declarations: [ TicksheetTotalsComponent ],
       providers: [
        { provide: Store, useValue: storeStub }]
    })
    .compileComponents();
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(TicksheetTotalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
