import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestConnectAccessComponent } from './request-connect-access.component';

describe('RequestConnectAccessComponent', () => {
  let component: RequestConnectAccessComponent;
  let fixture: ComponentFixture<RequestConnectAccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestConnectAccessComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestConnectAccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit close event when onClose is called', () => {
    spyOn(component.close, 'emit');

    component.onClose();

    expect(component.close.emit).toHaveBeenCalled();
  });
});
