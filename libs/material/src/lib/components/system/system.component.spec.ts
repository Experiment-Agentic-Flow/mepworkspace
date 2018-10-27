import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import { RestConfigureService } from './../../services/rest-configure.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemComponent } from './system.component';
import { DevExtremeModule } from 'devextreme-angular';
import { SystemhostComponent } from '../systemhost/systemhost.component';
import { Configure } from '../../models/configure.model';
import { SystemhostlistComponent } from '../systemhostlist/systemhostlist.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';

class RouterStub {
  navigate(params) {  }
}

describe('SystemComponent', () => {
  let component: SystemComponent;
  let fixture: ComponentFixture<SystemComponent>;

  
  beforeEach(async(() => {
    const mockConfigService = jasmine.createSpyObj('RestConfigureService', ['addConfigure']);
    mockConfigService.addConfigure.and.returnValue( of (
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


    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule
      ],
      providers: [
        {provide: Router, useClass: RouterStub},
        {provide: RestConfigureService, useValue: mockConfigService}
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
    component.configuredSystems = new Array<Configure>();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
