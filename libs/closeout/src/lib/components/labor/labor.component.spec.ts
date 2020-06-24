import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LaborComponent } from './labor.component';
import { BlendedrateComponent } from '../blendedrate/blendedrate.component';
import { MockComponent } from 'ng-mocks';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { LaborPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { of, Observable } from 'rxjs';
import { BreakmasterComponent } from '../breakmaster/breakmaster.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Component, Input } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ActivatedRoute } from '@angular/router';

describe('LaborComponent', () => {
  let component: LaborComponent;
  let fixture: ComponentFixture<LaborComponent>;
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

  @Component({ template: '', selector: 'mep-directlabor' })
  class DirectLaborMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() currency$: Observable<string>;
  }

  @Component({ template: '', selector: 'mep-indirectlabor' })
  class IndirectLaborMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() payloadModel: any;
  }

  const dummyBoolean = true;

  const activatedRouteMock = <any>{
    queryParamMap: of()
  }

  closeoutFacadeStub = <any> {
    labor$: of(dummyPayload),
    LaborLandingShow(x: boolean) {},
    onShowLaborLanding: of(dummyBoolean),
    onShowDirectLaborTotals: of(dummyBoolean),
    DirectLaborTotalsShow(x : boolean) {},
    sectionStarted(x : any) {}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [ LaborComponent,
        DirectLaborMockComponent,
        IndirectLaborMockComponent,
        MockComponent(BlendedrateComponent),
        //MockComponent(CrewrateComponent),
        MockComponent(BreakmasterComponent)
       ],
       providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock }
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should correctly set section visibility on setVisibility', () => {
    component.setVisibility('mep-crewrate');

    expect(component.crewRateVisible).toBeTruthy();
    expect(component.indirectLaborVisible).toBeFalsy();
    expect(component.breakMasterVisible).toBeFalsy();

    component.setVisibility('mep-indirectlabor');

    expect(component.indirectLaborVisible).toBeTruthy();
    expect(component.crewRateVisible).toBeFalsy();
    expect(component.breakMasterVisible).toBeFalsy();

    component.setVisibility('mep-breakmaster');

    expect(component.breakMasterVisible).toBeTruthy();
    expect(component.indirectLaborVisible).toBeFalsy();
    expect(component.crewRateVisible).toBeFalsy();
  });

  describe('setVisibility() should be called correctly based on routeParams', ()=>{
    it('laborSection is DirectLabor', ()=>{
      // Arrange
      const routeStub = <any>TestBed.get(ActivatedRoute);
      const paramsStub = { params: { laborSection: "DirectLabor"} }
      const setSpy = spyOn(component, 'setVisibility').and.callFake(()=>{});
      const checkSpy = spyOn(component, 'checkShowIndirectLaborTotals').and.callFake(()=>{});

      // Act
      routeStub.queryParamMap = of(paramsStub);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(setSpy).toHaveBeenCalledWith('mep-crewrate');
      expect(checkSpy).toHaveBeenCalled();
    });

    it('laborSection is BreakdownFactoring', ()=>{
      // Arrange
      const routeStub = <any>TestBed.get(ActivatedRoute);
      const paramsStub = { params: { laborSection: "BreakdownFactoring"} }
      const setSpy = spyOn(component, 'setVisibility').and.callFake(()=>{});
      const checkSpy = spyOn(component, 'checkShowIndirectLaborTotals').and.callFake(()=>{});

      // Act
      routeStub.queryParamMap = of(paramsStub);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(setSpy).toHaveBeenCalledWith('mep-breakmaster');
      expect(checkSpy).toHaveBeenCalled();
    });

    it('laborSection is IndirectLabor', ()=>{
      // Arrange
      const routeStub = <any>TestBed.get(ActivatedRoute);
      const paramsStub = { params: { laborSection: "IndirectLabor"} }
      const setSpy = spyOn(component, 'setVisibility').and.callFake(()=>{});
      const checkSpy = spyOn(component, 'checkShowIndirectLaborTotals').and.callFake(()=>{});

      // Act
      routeStub.queryParamMap = of(paramsStub);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(setSpy).toHaveBeenCalledWith('mep-indirectlabor');
      expect(checkSpy).toHaveBeenCalled();
    });
  
  });

  it('onUpdateFooterNav() should emit', ()=>{
    const emitSpy = spyOn(component.updateFooterNav, 'emit');
    component.onUpdateFooterNav(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('onSaveLabor() should emit', ()=>{
    const emitSpy = spyOn(component.saveLabor, 'emit');
    component.onSaveLabor(null);
    expect(emitSpy).toHaveBeenCalled();
  });

});
