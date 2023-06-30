import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableComponent } from './cable.component';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import {StoreModule} from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';


describe('CableComponent', () => {
  let component: CableComponent;
  let fixture: ComponentFixture<CableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([])],
      declarations: [CableComponent],
      providers:[{provide: CableFacade} ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
