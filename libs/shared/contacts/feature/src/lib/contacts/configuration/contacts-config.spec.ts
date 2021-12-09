import { inject, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from 'libs/utils-common/src/lib/application-services/state.service';
import { of } from 'rxjs';
import { ContactsConfig } from './contacts-config';

describe('ContactsConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };
    const stateServiceStub = <any>{
      applicationId$: of('')   
    };
    
    TestBed.configureTestingModule({
      providers: [ContactsConfig, { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },],
    });
  });

  it('should create', inject([ContactsConfig], (service: ContactsConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should provide the right columns to Contacts grid', () => {
    const dataFields = ['name', 'email', 'company'];
    const config = TestBed.inject(ContactsConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the default toolbar options for Contacts grid', () => {
    const config = TestBed.inject(ContactsConfig);

    expect(config.options.toolbarOptions.items.length).toEqual(0);
    expect(config.options.toolbarOptions.visible).toBeFalsy();
  });

});
