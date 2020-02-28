import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddTakeoffComponent } from './add-takeoff.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule, TRANSLOCO_MISSING_HANDLER, TranslocoMissingHandler, TranslocoConfig, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Component, Input } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { FlatSystemsView } from '@hcworkspace/data-models/estimate-models';

// tslint:disable-next-line:component-selector
@Component({ selector: 'ng-select', template: '' })
class NgSelectTestDoubleComponent {
  @Input() items;
  @Input() addTag;
  @Input() searchFn;
  @Input() placeholder;
}

const mockSystems: FlatSystemsView[] = [
  {
    systemName: 'systemName',
    color: 'color',
    systemId: 'systemId',
    picklistId: 'picklistId',
    picklistName: 'picklistName',
    icon: 'icon',
    jobItem: false,
    id: 'mocksysId'
  },
  {
    systemName: 'systemName2',
    color: 'color2',
    systemId: 'systemId2',
    picklistId: 'picklistId2',
    picklistName: 'picklistName2',
    icon: 'icon2',
    jobItem: true,
    id: 'mocksysId2'
  }
];

describe('AddTakeoffComponent', () => {
  let component: AddTakeoffComponent;
  let fixture: ComponentFixture<AddTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}}],
      imports: [
        HttpClientTestingModule,
        FormsModule,
        DevextremeTestDoublesModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [ AddTakeoffComponent,
        NgSelectTestDoubleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('add new takeoff', () => {

    describe('start takeoff button', () => {
      it('should have a method to start new takeoff that shows the add new takeoff form and emits an event to the parent container', () => {
        const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
        const spyStartTakeoff = spyOn(subject.onStartNewTakeoff, 'emit');
        subject.ngOnInit();
        expect(subject.showNewTakeoffForm).toBeDefined();
        expect(subject.showNewTakeoffForm).toBeFalsy();

        subject.startNewTakeoff();
        expect(subject.showNewTakeoffForm).toBeTruthy();
        expect(spyStartTakeoff).toHaveBeenCalled();
      });
    });

    it('should emit an onAddNewTakeoffSystemChanged event if the addNewTakeoffSystemSelect is changed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spySystemChanged = spyOn(subject.onAddNewTakeoffSystemChanged, 'emit');
      subject.ngOnInit();
      subject.addNewTakeoffSystemChanged({ value: 'picklistId2|systemId2' });
      expect(spySystemChanged).toHaveBeenCalled();
    });

    it('should emit a takeoff item changed event if addNewTakeoffItemChanged is executed', () => {
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyItemChanged = spyOn(subject.onAddNewTakeoffItemChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffItemChanged({ value: 'imAitem!' });
      expect(spyItemChanged).toHaveBeenCalled();
    });

    it('should emit a size changed event if addNewTakeoffSizeChanged is executed', ()=>{
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spySizeChanged = spyOn(subject.onAddNewTakeoffSizeChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffSizeChanged({value: '1/2' });

      expect(spySizeChanged).toHaveBeenCalled();
    });

    it('should emit a quantity changed event if addNewTakeoffQuantityChanged is executed', ()=>{
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyQuantityChanged = spyOn(subject.onAddNewTakeoffQuantityChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffQuantityChanged(99);

      expect(spyQuantityChanged).toHaveBeenCalled();
    });

    it('should emit a quantity changed event if addNewTakeoffQuantityChanged is executed', ()=>{
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyQuantityChanged = spyOn(subject.onAddNewTakeoffQuantityChanged, 'emit');
      subject.ngOnInit();

      subject.addNewTakeoffQuantityChanged(99);

      expect(spyQuantityChanged).toHaveBeenCalled();
    });

    it('should emit a create custom item event if createCustomItem is executed', ()=>{
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyCustomItem = spyOn(subject.onCreateCustomItem, 'emit');
      subject.ngOnInit();

      subject.createCustomItem('myitemyo','myidyo');

      expect(spyCustomItem).toHaveBeenCalled();
    });

    it('should emit a create new size event if createNewSize is executed', ()=>{
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      const spyNewSize = spyOn(subject.onCreateNewSize, 'emit');
      subject.ngOnInit();

      subject.createNewSize();

      expect(spyNewSize).toHaveBeenCalled();
    });


    it('should have a function that emits the end new takeoff run event', ()=>{
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      subject.ngOnInit();
      const spyEndEvent = spyOn(subject.onEndNewTakeoff, 'emit');
      subject.endNewTakeoff();
      expect(spyEndEvent).toHaveBeenCalled();
    });


    it('should have a function that emits the cancel new takeoff run event', ()=>{
      const subject = TestBed.createComponent(AddTakeoffComponent).componentInstance;
      subject.ngOnInit();
      const spyCancelEvent = spyOn(subject.onCancelNewTakeoff, 'emit');
      subject.cancelNewTakeoff();
      expect(spyCancelEvent).toHaveBeenCalled();
    });

  });

});
