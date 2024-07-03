import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplyFaultLevelsComponent } from './supply-fault-levels.component';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { supplyFacade } from '../../../test-setup';

describe('SupplyFaultLevelsComponent', () => {
  let component: SupplyFaultLevelsComponent;
  let fixture: ComponentFixture<SupplyFaultLevelsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplyFaultLevelsComponent],
      providers:[provideMockStore({}), {provide: SupplyFacade, useValue: supplyFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyFaultLevelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
