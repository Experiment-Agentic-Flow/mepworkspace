import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupingComponent } from './cable-grouping.component';

describe('CableGroupingComponent', () => {
  let component: CableGroupingComponent;
  let fixture: ComponentFixture<CableGroupingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableGroupingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
