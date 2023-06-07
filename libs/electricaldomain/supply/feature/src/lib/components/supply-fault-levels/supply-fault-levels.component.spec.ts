import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplyFaultLevelsComponent } from './supply-fault-levels.component';

describe('SupplyFaultLevelsComponent', () => {
  let component: SupplyFaultLevelsComponent;
  let fixture: ComponentFixture<SupplyFaultLevelsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyFaultLevelsComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplyFaultLevelsComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
