import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OverrideButtonsComponent } from './override-buttons.component';

describe('OverrideButtonsComponent', () => {
  let component: OverrideButtonsComponent;
  let fixture: ComponentFixture<OverrideButtonsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OverrideButtonsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OverrideButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
