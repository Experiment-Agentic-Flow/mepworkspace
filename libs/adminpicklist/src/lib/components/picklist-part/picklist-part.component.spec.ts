import { ColorselectorComponent } from '@hcworkspace/share';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistPartComponent as PicklistPartComponent } from './picklist-part.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { ManagePicklistComponent } from '../manage-picklist/manage-picklist.component';
import { ManagePartsComponent } from '../manage-parts/manage-parts.component';
import { Directive, Input } from '@angular/core';
import { ItemService, PersistConfigService } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('PicklistPartsComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }
  let component: PicklistPartComponent;
  let fixture: ComponentFixture<PicklistPartComponent>;
  let storeStub: Store<any>;
  let itemStub: ItemService;
  beforeEach(async(() => {

    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    itemStub = <ItemService> {
      saveSeedSystems(e) {},
      publishPicklists(e) {},
      saveSeedPicklists(e) {},
      discardDirtyPicklists(e) {},
      getFittingDetail(e) {},
      partCheckUnique(e) {},
      picklistNameCheckUnique(e) {},
      picklistSentToUpdate(e) {},
      allPicklistsSentToUpdate(e) {},
      picklistSentToDelete(e) {},
      systemsSentToUpdate(e) {},
      partsCheckReordered(e) {},
      picklistsCheckReordered(e) {},
    };
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        RouterTestingModule
      ],
      declarations: [ PicklistPartComponent, MockComponent(ManagePicklistComponent), MockComponent(ManagePartsComponent),
        MockComponent(ColorselectorComponent), BusyStubDirective ],
        providers: [
          { provide: Store, useFactory: () => storeStub },
          { provide: PersistConfigService, useValue: {}},
          { provide: ItemService, useFactory: () => itemStub}
        ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show managed parts on picklist emit', () => {
    spyOn( component.selectedPicklistEmit, 'emit');
    component.onSelectedPicklistEmit(null);
    fixture.detectChanges();
    expect(component.selectedPicklistEmit.emit).toHaveBeenCalled();
  });

  it('should emit on back button clicked', () => {
    spyOn( component.backButtonClicked, 'emit');
    component.onBackButtonClicked(null);
    fixture.detectChanges();
    expect(component.backButtonClicked.emit).toHaveBeenCalled();
  });

});

