import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestConnectAccessComponent } from './request-connect-access.component';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

describe('RequestConnectAccessComponent', () => {
  let component: RequestConnectAccessComponent;
  let fixture: ComponentFixture<RequestConnectAccessComponent>;
  let projectsFacade: ProjectsFacade;

  beforeEach(async () => {
    projectsFacade = jasmine.createSpyObj('ProjectsFacade', ['requestAccess']);

    await TestBed.configureTestingModule({
      declarations: [RequestConnectAccessComponent],
      providers: [{ provide: ProjectsFacade, useValue: projectsFacade }],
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
