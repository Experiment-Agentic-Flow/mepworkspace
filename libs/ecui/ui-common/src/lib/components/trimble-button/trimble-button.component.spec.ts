import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrimbleButtonComponent } from './trimble-button.component';

describe('TrimbleButtonComponent', () => {
  let component: TrimbleButtonComponent;
  let fixture: ComponentFixture<TrimbleButtonComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [ TrimbleButtonComponent ]
    })
    .compileComponents();
  });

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
});
