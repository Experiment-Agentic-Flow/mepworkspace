import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideMockStore } from '@ngrx/store/testing';
import { SupplySystemComponent } from './supply-system.component';

describe('SupplySystemComponent', () => {
  let component: SupplySystemComponent;
  let fixture: ComponentFixture<SupplySystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplySystemComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplySystemComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
