import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TakeoffSearchComponent } from './takeoff-search.component';

describe('TakeoffSearchComponent', () => {
  let component: TakeoffSearchComponent;
  let fixture: ComponentFixture<TakeoffSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [UiCommonTestDoublesModule],
      declarations: [TakeoffSearchComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
