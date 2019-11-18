import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectlaborComponent } from './directlabor.component';
import { LaborPayloadModel, CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import {CommonModule} from '@angular/common';
import { FormsModule } from '@angular/forms';

import * as _ from 'lodash';

describe('DirectlaborComponent', () => {
  let component: DirectlaborComponent;
  let fixture: ComponentFixture<DirectlaborComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  const dummyPayload: LaborPayloadModel = {

    id: 'a',
    estimateId: '',
    rateType: 0,
    crewItemList: [],
    indirectLaborCrewItemList: [],
    blended: {cost: 0, fringe: 0, burden: 0, total: 0},
    crewCostPerHour: 0,
    directLaborTotalHours: 0,
    directLaborCostTotal: 0,
    indirectLaborCostTotal: 0,
    indirectLaborHoursTotal: 0,

    totalHours: 0,
    laborCostTotal: 0,
    directStarted: false,
    indirectStarted: false,
    breakdownStarted: false
  }

  @Component({ template: '', selector: 'mep-blendedrate' })
  class BlendedRateMockComponent {
    @Input() currencySymbol$;;
  }

  @Component({ template: '', selector: 'mep-crewrate' })
  class CrewRateMockComponent {
    @Input() currencySymbol$;
  }

  closeoutFacadeStub = <any> {
    labor$: of(dummyPayload)
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommonModule,
        FormsModule,
      NgSelectModule],
      declarations: [ DirectlaborComponent,
        BlendedRateMockComponent,
        CrewRateMockComponent
      ],

      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectlaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit with switchLaborRate', () => {
    spyOn(component.saveLabor, 'emit');

    component.switchLaborRate(dummyPayload);
    expect(component.saveLabor.emit).toHaveBeenCalled();
  });

  it('should emit with onSaveLabor', () => {
    spyOn(component.saveLabor, 'emit');

    component.onSaveLabor(dummyPayload);
    expect(component.saveLabor.emit).toHaveBeenCalled();
  });
});
