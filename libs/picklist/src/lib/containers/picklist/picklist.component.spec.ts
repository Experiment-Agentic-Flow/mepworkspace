import { async, TestBed } from '@angular/core/testing';
import { PicklistsFacade, SystemSetupViewModel }  from '@hcworkspace/persist';
import { PicklistComponent } from './picklist.component';
import { Input, Component, Directive, HostListener } from '@angular/core';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { By } from '@angular/platform-browser';
import { clickButton } from 'libs/test-helpers';
import { StateService } from '../../application-services/state.service';
@Component({ selector: 'mep-systemhost', template: '' })
class MeppicklistDoubleComponent {
  @Input() beforeSavingSystem;
  @Input() tenantPicklistsForEstimate;
 
}

@Component({ selector: 'mep-systemhostlist', template: '' })
class MepSystemHostListDoubleComponent {
  @Input() systemsForEstimate;
  @Input() tenantPicklistsForEstimate;
}

@Directive({
  selector: '[routerLink]'
})
export class RouterLinkDirectiveStub {
  @Input('routerLink') linkParams: any;
  navigatedTo: any = null;

  @HostListener('click')
  onClick() {
    this.navigatedTo = this.linkParams;
  }
}

describe('PicklistComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule
      ],
      declarations: [ PicklistComponent, MeppicklistDoubleComponent, MepSystemHostListDoubleComponent, RouterLinkDirectiveStub ],
      providers: [
        { provide: PicklistsFacade, useValue: {
          allPicklists$: of([]),
          allPicklistsForTenant$: of([]),
          createSystem() {}
        } },
        { provide: StateService, useValue: {
          areUploadedDrawings$: of()
        } }
      ]
    })
    .compileComponents();
  }));

  it('should set buttons on add system', () => {
    const component = TestBed.createComponent(PicklistComponent).componentInstance;
    component.addSystem();
    expect(component.newSystemAddVisible).toBe(true);
  });

  it('should set buttons on cancel system', () => {
    const component = TestBed.createComponent(PicklistComponent).componentInstance;
    component.newSystemAddVisible = true;
    component.onCancelNewSystem();
    expect(component.newSystemAddVisible).toBe(false);
  });

  it('should save system on delete' , () => {
    const fixture = TestBed.createComponent(PicklistComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.newSystemAddVisible = true;
    component.onDeleteNewSystemForEstimate(<SystemSetupViewModel>{});
    expect(component.newSystemAddVisible).toBe(false);
  });

  it('should call save system on save new system', () => {
    const component = TestBed.createComponent(PicklistComponent).componentInstance;

    const spy = spyOn(component, 'onSaveSystem').and.callFake( () => {});
    component.onSaveNewSystem(<SystemSetupViewModel>{});
    expect(spy).toHaveBeenCalled();
  });

  it('should decison on save system', () => {
    const pickListFacade = TestBed.get(PicklistsFacade);
    pickListFacade.createSystem = jasmine.createSpy('createSystem');

    const fixture = TestBed.createComponent(PicklistComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.onSaveSystem(<SystemSetupViewModel>{});
    expect(pickListFacade.createSystem).toHaveBeenCalled();
  });

  it('should delete system for estimate', () => {
    const pickListFacade = TestBed.get(PicklistsFacade);
    pickListFacade.deleteSystem = jasmine.createSpy('deleteSystem');

    const component = TestBed.createComponent(PicklistComponent).componentInstance;

    component.systemSetupViewModelsForEstimateCopy =[<SystemSetupViewModel>{ id: 'pkp' }];

    component.onDeleteSystemForEstimate('pkp');
    expect(pickListFacade.deleteSystem).toHaveBeenCalled();

  })

  describe('Next Button', () => {
    it('should navigate to the tick sheet if there are no uploaded drawings.', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.areUploadedDrawings$ = of(false);

      const fixture = TestBed.createComponent(PicklistComponent);
      fixture.detectChanges();

      clickButton(fixture, '#btnBeginTakeoff');

      const link = fixture.debugElement.query(By.css('#btnBeginTakeoff'));
      const stub = link.injector.get(RouterLinkDirectiveStub);
      
      expect(stub.navigatedTo).toEqual(['ticksheet']);
    });

    it('should navigate to takeoff is there are uploaded drawings.', () => {
      const stateService: StateService = TestBed.get(StateService);
      stateService.areUploadedDrawings$ = of(true);

      const fixture = TestBed.createComponent(PicklistComponent);
      fixture.detectChanges();

      clickButton(fixture, '#btnBeginTakeoff');

      const link = fixture.debugElement.query(By.css('#btnBeginTakeoff'));
      const stub = link.injector.get(RouterLinkDirectiveStub);
      
      expect(stub.navigatedTo).toEqual(['takeoff']);
    });
  });
});
