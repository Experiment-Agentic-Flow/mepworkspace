import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { Router } from '@angular/router';

describe('SystemPanelFrameComponent', () => {
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [ SystemPanelFrameComponent ],
      providers: [
        { provide: Router, useValue: { navigate: jest.fn() } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle isPanelSystem and showAddFittingBtn on onValueChanged', () => {
    component.isPanelSystem = true;
    component.showAddFittingBtn = false;
    component.onValueChanged({ value: 'test' });
    expect(component.isPanelSystem).toBe(false);
    expect(component.showAddFittingBtn).toBe(true);
    expect(component.system).toBe('test');
  });

  it('should navigate to create-system-dialog when Create System is selected', () => {
    component.handleContextMenuItem('Create System');
    expect(router.navigate).toHaveBeenCalledWith(['dialog', 'create-system-dialog']);
  });

  it('should navigate to rename-system-dialog when Rename System is selected', () => {
    component.handleContextMenuItem('Rename System');
    expect(router.navigate).toHaveBeenCalledWith(['dialog', 'rename-system-dialog']);
  });

  it('should navigate to remove-system-dialog when Remove System is selected', () => {
    component.handleContextMenuItem('Remove System');
    expect(router.navigate).toHaveBeenCalledWith(['dialog', 'remove-system-dialog']);
  });
});