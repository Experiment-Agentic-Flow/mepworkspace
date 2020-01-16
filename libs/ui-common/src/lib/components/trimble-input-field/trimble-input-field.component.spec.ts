import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleInputFieldComponent } from './trimble-input-field.component';

describe('TrimbleInputComponent', () => {
  let component: TrimbleInputFieldComponent;
  let fixture: ComponentFixture<TrimbleInputFieldComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrimbleInputFieldComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrimbleInputFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
