import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomItemsTakeoffDetailComponent } from './custom-items-takeoff-detail.component';

describe('CustomItemsTakeoffDetailComponent', () => {
  let component: CustomItemsTakeoffDetailComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomItemsTakeoffDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomItemsTakeoffDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
