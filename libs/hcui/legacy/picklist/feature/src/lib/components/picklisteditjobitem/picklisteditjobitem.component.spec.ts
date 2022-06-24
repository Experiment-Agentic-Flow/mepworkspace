import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklisteditjobitemComponent } from './picklisteditjobitem.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PickListSetupViewModel } from '@hcworkspace/hcui/legacy/picklist/data-access';

describe('PicklisteditjobitemComponent', () => {
  let component: PicklisteditjobitemComponent;
  let fixture: ComponentFixture<PicklisteditjobitemComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
        declarations: [PicklisteditjobitemComponent],
        providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklisteditjobitemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on remove', () => {
    const spy = spyOn(component.removePicklistSelected, 'emit');
    component.removePicklist(0);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  describe('validateCallBackPicklistNotTaken', () => {
    it('should validate not taken', () => {
      const foo: PickListSetupViewModel = {
        id: 'a',
        context: null,
        name: 'abc',
        used: false,
        imageBase64: '',
        estimateId: '',
        tid: '',
        createdDate: null,
        modifiedDate: null,
        jobItem: false,
        discriminator: null,
      };

      component.picklistsForEstimate = [foo];

      const res = component.validateCallBackPicklistNotTaken({ isValid: false, value: 'abc' });
      fixture.detectChanges();
      expect(res).toBeFalsy();
    });

    it('should check valid one before picklist not taken', () => {
      const foo: PickListSetupViewModel = {
        id: 'a',
        context: null,
        name: 'abc',
        used: false,
        imageBase64: '',
        estimateId: '',
        tid: '',
        createdDate: null,
        modifiedDate: null,
        jobItem: false,
        discriminator: null,
      };

      component.picklistsForEstimate = [foo];

      const res = component.validateCallBackPicklistNotTaken({ isValid: false, value: 'abc1' });
      fixture.detectChanges();
      expect(res).toBeTruthy();
    });
  });
});
