//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CircuitParameterContainerComponent } from './circuit-parameter-container.component';
import { ISpecificationSettingsFacade, SPECIFICATION_SETTINGS_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/specification-settings-facade-interface';
import { of } from 'rxjs';
import { SysQuePopupComponent } from '../../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { SpecificationStates } from '../../models/specification-states';
import { GlobalConstants } from '../../constants/global-constants';
import { ProjectRecords } from '../../models/project-records';

describe('CircuitParameterContainerComponent', () => {
  let component: CircuitParameterContainerComponent;
  let fixture: ComponentFixture<CircuitParameterContainerComponent>;
  let specFacade: ISpecificationSettingsFacade;
  specFacade = {} as ISpecificationSettingsFacade;
  specFacade.closeWindow = jest.fn().mockReturnValue(of(true));
  specFacade.windowResize = jest.fn();
  specFacade.showWindow = jest.fn();
  specFacade.onAddProjectClick = jest.fn();
  specFacade.getProjectsList = jest.fn().mockReturnValue(of([{ id: 1, project_Name: 'Project 1' }, { id: 2, project_Name: 'Project 2' }]));
  specFacade.updateProjectList = jest.fn();
    
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CircuitParameterContainerComponent, SysQuePopupComponent],
      imports: [FormsModule, DxPopupModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule],
      providers: [
        { 
          provide: SPECIFICATION_SETTINGS_FACADE_TOKEN,
          useValue: specFacade,
        }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CircuitParameterContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CircuitParameterContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should populate projects list when ngOnInit is called', () => {
    const projectsMock: ProjectRecords[] = [{ id: '1', project_Name: 'Project 1' }, { id: '2', project_Name: 'Project 2' }];
    jest.spyOn(component, 'getProjectList');
    jest.spyOn(specFacade, 'getProjectsList').mockReturnValue(of(projectsMock));
    const spy1 = jest.spyOn(component, 'showAlert');
    const spy2 = jest.spyOn(specFacade, 'showWindow');
    const spy3 = jest.spyOn(window, 'addEventListener');
    component.projects = [];

    component.ngOnInit();

    expect(component.projects).toEqual(['Project 1', 'Project 2']);
    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
    expect(spy3).toHaveBeenCalled();
  });

  it('should initialize menuState with correct values', () => {
    expect(component.menuState.get(SpecificationStates.Circuits)).toBe(true);
    expect(component.menuState.get(SpecificationStates.Conduits)).toBe(false);
    expect(component.menuState.get(SpecificationStates.Containments)).toBe(false);
    expect(component.menuState.get(SpecificationStates.PanelAndCircuits)).toBe(false);
  });

  it('should show circuit filter when onClick is called with targetKey 0', () => {
    component.onClick(0);
    expect(component.showCircuitFilter).toBe(true);
    expect(component.showConduitFilter).toBe(false);
    expect(component.showContainmentFilter).toBe(false);
    expect(component.showPanelCircuitFilter).toBe(false);
  });

  it('should show conduit filter when onClick is called with targetKey 1', () => {
    component.onClick(1);
    expect(component.showConduitFilter).toBe(true);
    expect(component.showCircuitFilter).toBe(false);
    expect(component.showContainmentFilter).toBe(false);
    expect(component.showPanelCircuitFilter).toBe(false);
  });

  it('should show containment filter when onClick is called with targetKey 2', () => {
    component.onClick(2);
    expect(component.showContainmentFilter).toBe(true);
    expect(component.showCircuitFilter).toBe(false);
    expect(component.showConduitFilter).toBe(false);
    expect(component.showPanelCircuitFilter).toBe(false);
  });

  it('should show panel circuit filter when onClick is called with targetKey 3', () => {
    component.onClick(3);
    expect(component.showPanelCircuitFilter).toBe(true);
    expect(component.showCircuitFilter).toBe(false);
    expect(component.showConduitFilter).toBe(false);
    expect(component.showContainmentFilter).toBe(false);
  });

  it('should call onAddProject method when onAddProject is called', () => {
    jest.spyOn(specFacade, 'onAddProjectClick');

    component.onAddProject();

    expect(specFacade.onAddProjectClick).toHaveBeenCalled();
  });
  
  it('should hide alert when hideAlert is called', () => {
    component.hideAlert();
    expect(component.warningMessage).toBe('');
  });

  it('should emit close event when closeWindow is called', () => {
    jest.spyOn(component.close, 'emit');
    component.closeWindow();
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should handle context menu item for create', () => {
    const onAddProjectClickSpy = jest.spyOn(specFacade, 'onAddProjectClick');

    component.onAddProject();

    expect(onAddProjectClickSpy).toHaveBeenCalled();
  });

  it('should update project list', () => {
    const projectsMock: ProjectRecords[] = [{ id: '1', project_Name: 'Project 1' }, { id: '2', project_Name: 'Project 2' }];
    jest.spyOn(specFacade, 'getProjectsList').mockReturnValue(of(projectsMock));
    component.projects = [];

    component.getProjectList();

    expect(component.projects).toEqual(['Project 1', 'Project 2']);
  });

  it('should update porject list when key', () => {
    const event = new StorageEvent('storage', {
      key: GlobalConstants.PROJECT_CREATION_SUCCESS
    });
    const spy1 = jest.spyOn(component, 'getProjectList');
    const spy2 = jest.spyOn(specFacade, 'updateProjectList');

    component.storageEventListener(event)

    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
  });
});