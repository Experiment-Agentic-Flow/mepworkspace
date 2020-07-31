import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklisteditComponent } from './picklistsedit.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { PickListSetupViewModel } from '@hcworkspace/hcui/picklist/data-access';

describe('PicklisteditComponent', () => {
  let component: PicklisteditComponent;
  let fixture: ComponentFixture<PicklisteditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule ],
      declarations: [ PicklisteditComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklisteditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should remove picklist', () => {
    const spy = spyOn(component.removePicklistSelected, 'emit');
    component.removePicklist({});
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('it should fire changed', () => {
    const foo : PickListSetupViewModel = {
      id: 'a',
      context: null,
      name: '',
      used: false,
      imageBase64: '',
      estimateId: '',
      tid: '',
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null
    }
    component.tenantPicklistsForEstimate = [foo];

    const spy = spyOn(component.picklistSelectedChanged, 'emit');
    component.onPicklistChanged({'id': 'a'});
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });



  it('should valdiate not taken', () => {
    const func =  (picklistId: string) : boolean => true;

    component.beforeSavingPicklist =  func;
    const result = component.validateCallBackPicklistNotTaken({'isValid': false, 'value': 'a'  });
    fixture.detectChanges();
    expect(result).toBe(true);
  });


});
