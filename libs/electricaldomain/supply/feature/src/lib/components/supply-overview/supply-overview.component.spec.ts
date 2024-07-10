import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyOverviewComponent } from './supply-overview.component';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';

describe('SupplyOverviewComponent', () => {
  let component: SupplyOverviewComponent;
  let fixture: ComponentFixture<SupplyOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyOverviewComponent],
      providers:[provideMockStore({}), SupplyFacade]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
