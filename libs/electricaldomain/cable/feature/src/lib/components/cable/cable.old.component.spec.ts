import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableOldComponent } from './cable.old.component';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import {StoreModule} from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';


describe('CableComponent', () => {
  let component: CableOldComponent;
  let fixture: ComponentFixture<CableOldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([])],
      declarations: [CableOldComponent],
      providers:[{provide: CableFacade} ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableOldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
