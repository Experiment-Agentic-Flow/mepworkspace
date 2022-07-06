import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleInputFieldComponent } from './trimble-input-field.component';

describe('TrimbleInputComponent', () => {
  let component: TrimbleInputFieldComponent;
  let fixture: ComponentFixture<TrimbleInputFieldComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [TrimbleInputFieldComponent],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TrimbleInputFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("On init, if errorText is not null, className should have '--errors' at the end", () => {
    component.errorText = 'Error';
    component.ngOnInit();

    expect(component.className).toContain('--errors');
  });
});
