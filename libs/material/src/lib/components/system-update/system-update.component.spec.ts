import { Configure } from './../../models/configure.model';
import { ColorselectorComponent } from './../colorselector/colorselector.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemUpdateComponent } from './system-update.component';
import { DevExtremeModule } from 'devextreme-angular';
import { CompletesystemmaterialComponent } from '../completesystemmaterial/completesystemmaterial.component';
import { RestSystemService } from '../../services/rest-system.service';
import { DomSanitizer } from '@angular/platform-browser';

class MockRestServiceStub {
  Materials = jasmine.createSpy('Materials');
  Joints = jasmine.createSpy('Joints');
}

class MockDomSanitizer {

}

describe('SystemUpdateComponent', () => {
  let component: SystemUpdateComponent;
  let fixture: ComponentFixture<SystemUpdateComponent>;

  beforeEach(async(() => {


    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ 
        SystemUpdateComponent,
        ColorselectorComponent,
        CompletesystemmaterialComponent
       ],
       providers: [
         {provide: RestSystemService, useClass: MockRestServiceStub},
         {provide: DomSanitizer, useClass: MockDomSanitizer}
       ]
    }) 
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemUpdateComponent);
    component = fixture.componentInstance;
    // handle inputs
    const configuredSystem = new Configure();
    component.configuredSystem = configuredSystem;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
