import { CompletesystemmaterialComponent } from './../completesystemmaterial/completesystemmaterial.component';
import { ColorselectorComponent } from './../colorselector/colorselector.component';
import { SystemselectorComponent } from './../systemselector/systemselector.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemhostComponent } from './systemhost.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { RestSystemService } from '../../services/rest-system.service';

class MockRestServiceStub {
  Materials = jasmine.createSpy('Materials');
  Joints = jasmine.createSpy('Joints');
  SystemMaterialList = jasmine.createSpy('SystemMaterialList');
  
}

describe('SystemhostComponent', () => {
  let component: SystemhostComponent;
  let fixture: ComponentFixture<SystemhostComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule,
        RouterTestingModule],
      declarations: [ 
        SystemhostComponent,
        MockComponent(SystemselectorComponent),
        MockComponent(ColorselectorComponent),
        MockComponent(CompletesystemmaterialComponent)
       ],
       providers: [
        {provide: RestSystemService, useClass: MockRestServiceStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemhostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
