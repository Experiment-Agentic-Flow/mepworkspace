import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrimbleButtonComponent } from './trimble-button.component';

describe('TrimbleButtonComponent', () => {
  let component: TrimbleButtonComponent;
  let fixture: ComponentFixture<TrimbleButtonComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrimbleButtonComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrimbleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('should call function on click', () => {
  //   component.onButtonClick();
  //   expect(component.popupVisible).toEqual(true);
  // });
  it('Should emit the event on click', () => {
   spyOn(component.onClick, 'emit').and.callThrough();

    const button = fixture.debugElement.nativeElement.querySelector('button');
    button.click();

    fixture.detectChanges();

    expect(button).not.toBeNull();

    fixture.whenStable().then(() => {
      expect(component.onClick.emit).toHaveBeenCalled();
    });
  });
});
