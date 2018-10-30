import { EstimatesFacade, Estimate } from '@hcworkspace/estimates';
import { RestConfigureService } from './../../services/rest-configure.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemComponent } from './system.component';
import { DevExtremeModule } from 'devextreme-angular';
import { SystemhostComponent } from '../systemhost/systemhost.component';
import { Configure } from '../../models/configure.model';
import { SystemhostlistComponent } from '../systemhostlist/systemhostlist.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { By } from '@angular/platform-browser';

class RouterStub {
  navigate(params) { }
}

class MockEstimateFacadeStub {
  public selectedEstimates$: Observable<Estimate>;

  constructor() {
    const estimate : Estimate = {
      id: '123',
      name: 'foo',
      createdDate: null,
      modifiedDate: null,
      isDeleted: false,
      systemOfMeasurement: 'foo',
      projectId: 'foo',
      estimateid: '123',
      estimatorName: 'ou',
      dueDate: null,
      deletedDate: null
    }
    const subj = new BehaviorSubject(estimate);
    this.selectedEstimates$ = subj.asObservable();
  }
}

describe('SystemComponent', () => {
  let component: SystemComponent;
  let fixture: ComponentFixture<SystemComponent>;
  const configuredSystems = new Array<Configure>();
  const mockConfigService = jasmine.createSpyObj('RestConfigureService', ['addConfigure', 'deleteConfigure']);
  const mockEstimatesFacade = new MockEstimateFacadeStub();

  beforeEach(async(() => {
    mockConfigService.addConfigure.and.returnValue(of(
      {
        id: 'abc',
        systemName: 'foo',
        systemColor: 'red',
        materialJointList: [],
        createdDate: null,
        modifiedDate: null,
        estimateid: '5'
      }
    ));
    


    mockConfigService.deleteConfigure.and.returnValue( of (true));

    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule
      ],
      providers: [
        { provide: Router, useClass: RouterStub },
        { provide: RestConfigureService, useValue: mockConfigService },
        {provide: EstimatesFacade, useValue: mockEstimatesFacade}
      ],
      declarations: [
        SystemComponent,
        SystemhostComponent,
        SystemhostlistComponent
      ]
    })
      .overrideComponent(SystemhostComponent, {
        set: {
          selector: 'mep-systemhost',
          template: `<p>System host component</p>`
        }
      })
      .overrideComponent(SystemhostlistComponent, {
        set: {
          selector: 'mep-systemhostlist',
          template: `<p>System host list component</p>`
        }
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemComponent);
    component = fixture.componentInstance;
    // handle inputs
    component.configuredSystems = configuredSystems;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be disabled -- begin takoff button', () => {
    const targetDe = fixture.debugElement.query(By.css('#btnBeginTakeoff'));
    const targetEl = targetDe.nativeElement;
    // const result =  targetEl.getAttribute('disabled');
    // expect(result).toEqual(true);
  });

  it('should save system material', () => {
    const item: Configure = {
      id: 'a',
      systemName: 'b',
      systemColor: 'red',
      materialJointList: [],
      createdDate: '',
      modifiedDate: '',
      estimateid: '',
      update: false
    };
    component.onSaveSystemMaterial(item);
    expect(mockConfigService.addConfigure).toHaveBeenCalled();
  });

  it('should add a system', () => {
    component.addSystem();
  });

  it('it should cancel new system', () => {
    component.onCancelNewSystem();
  });

  it('it should save a new system', () => {
    const item: Configure = {
      id: 'a',
      systemName: 'b',
      systemColor: 'red',
      materialJointList: [],
      createdDate: '',
      modifiedDate: '',
      estimateid: '',
      update: false
    };

    const expectedLength = component.configuredSystems.length + 1;
    component.onSaveNewSystem(item);
    expect(mockConfigService.addConfigure).toHaveBeenCalled();
    expect(component.configuredSystems.length).toEqual(expectedLength);
  });


  it('should delete the system', () => {
    expect(component.configuredSystems.length).toEqual(1);
    component.onDeleteSystemMaterial('a');
    expect(mockConfigService.deleteConfigure).toHaveBeenCalled();
  });

  it('should enable takeoff button', () => {
    const item: Configure = {
      id: 'a',
      systemName: 'b',
      systemColor: 'red',
      materialJointList: [],
      createdDate: '',
      modifiedDate: '',
      estimateid: '',
      update: false
    };
    configuredSystems.push(item);

  });

});
