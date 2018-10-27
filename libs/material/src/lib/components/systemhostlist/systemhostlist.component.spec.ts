import { Configure } from './../../models/configure.model';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemhostlistComponent } from './systemhostlist.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { SystemUpdateComponent } from '../system-update/system-update.component';

describe('SystemhostlistComponent', () => {
  let component: SystemhostlistComponent;
  let fixture: ComponentFixture<SystemhostlistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule
      ],
      declarations: [ 
        SystemhostlistComponent,
        MockComponent(SystemUpdateComponent)
       ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemhostlistComponent);
    component = fixture.componentInstance;
    component.configuredSystems = new Array<Configure>();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
