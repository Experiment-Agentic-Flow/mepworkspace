import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DesignationTakeoffSearchComponent } from './designation-takeoff-search.component';

describe('DesignationTakeoffSearchComponent', () => {
  let component: DesignationTakeoffSearchComponent;
  let fixture: ComponentFixture<DesignationTakeoffSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DesignationTakeoffSearchComponent],
      declarations: [],
    }).compileComponents();

    fixture = TestBed.createComponent(DesignationTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
