import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistsFacade }  from '@hcworkspace/persist';
import { PicklistComponent } from './picklist.component';
import { Input, Component } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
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
describe('PicklistComponent', () => {
  // tslint:disable-next-line:prefer-const
  let picklistFacadeStub: PicklistsFacade;

  let component: PicklistComponent;
  let fixture: ComponentFixture<PicklistComponent>;

  picklistFacadeStub = <any> {
    allPicklists$: of([]),
    allPicklistsForTenant$: of([]),
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        RouterTestingModule,
      ],
      declarations: [ PicklistComponent, MeppicklistDoubleComponent, MepSystemHostListDoubleComponent ],
      providers: [
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {} }) },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
