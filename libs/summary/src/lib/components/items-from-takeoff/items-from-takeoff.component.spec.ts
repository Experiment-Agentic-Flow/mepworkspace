import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemsFromTakeoffComponent } from './items-from-takeoff.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { SummaryFacade } from '../../+state/summary.facade';

describe('ItemsFromTakeoffComponent', () => {
  let component: ItemsFromTakeoffComponent;
  let fixture: ComponentFixture<ItemsFromTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ ItemsFromTakeoffComponent ],
      providers: [{ provide: SummaryFacade, useFactory: () => ({}) }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemsFromTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
