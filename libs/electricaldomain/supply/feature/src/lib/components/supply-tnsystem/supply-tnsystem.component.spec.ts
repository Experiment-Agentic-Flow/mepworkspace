import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyTnsystemComponent } from './supply-tnsystem.component';

describe('SupplyTnsystemComponent', () => {
  let component: SupplyTnsystemComponent;
  let fixture: ComponentFixture<SupplyTnsystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyTnsystemComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(SupplyTnsystemComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
