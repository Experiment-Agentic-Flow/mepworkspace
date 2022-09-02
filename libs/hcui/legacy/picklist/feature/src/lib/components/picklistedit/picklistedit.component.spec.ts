import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklisteditComponent } from './picklistsedit.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PickListSetupViewModel } from '@hcworkspace/hcui/legacy/picklist/data-access';

describe('PicklisteditComponent', () => {
  let component: PicklisteditComponent;
  let fixture: ComponentFixture<PicklisteditComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
        declarations: [PicklisteditComponent],
        providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      }).compileComponents();
    })
  );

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
    const foo: PickListSetupViewModel = {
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
      discriminator: null,
    };
    component.tenantPicklistsForEstimate = [foo];

    const spy = spyOn(component.picklistSelectedChanged, 'emit');
    component.onPicklistChanged({ id: 'a' });
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  describe('validateCallBackPicklistNotTaken', () => {
    it('should validate picklist by before saving picklist', () => {
      const func = (picklistId: string): boolean => true;
      component.beforeSavingPicklist = jasmine
        .createSpy('beforeSavingPicklist', func)
        .withArgs('a')
        .and.returnValue(true);

      const result = component.validateCallBackPicklistNotTaken({ isValid: false, value: 'a' });

      expect(result).toBeTruthy();
      expect(component.beforeSavingPicklist).toHaveBeenCalledWith('a');
    });

    it('should validate picklist not calling before saving picklist', () => {
      expect(component.validateCallBackPicklistNotTaken({ isValid: false })).toBeTruthy();
    });
  });
});
