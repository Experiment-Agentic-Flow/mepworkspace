import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TrimbleButtonComponent } from './trimble-button.component';

describe('TrimbleButtonComponent', () => {
  let component: TrimbleButtonComponent;
  let fixture: ComponentFixture<TrimbleButtonComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [TrimbleButtonComponent],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TrimbleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the event on click', () => {
    const emitSpy = spyOn(component.onClick, 'emit');

    const button = fixture.debugElement.nativeElement.querySelector('button');
    button.click();

    expect(button).not.toBeNull();
    expect(emitSpy).toHaveBeenCalled();
  });
});
