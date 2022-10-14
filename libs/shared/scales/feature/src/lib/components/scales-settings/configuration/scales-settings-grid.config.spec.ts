import { TestBed } from '@angular/core/testing';
import { Observable, ReplaySubject } from 'rxjs';
import { ScalesSettingsGridColumnDefinition } from './scales-settings-grid-column-definition';
import { ScalesSettingsGridConfig } from './scales-settings-grid.config';
import { StateService } from '../../../application-services/state.service';
import { Region } from '@hcworkspace/data-models/estimate-models';

describe('ScalesSettingsGridConfig', () => {
  const scalesSettingsGridColumnDefinitionMock = {
    name: {
      dataField: 'name',
    },
    screenLength: {
      dataField: 'screenLength',
    },
    drawingLength: {
      dataField: 'drawingLength',
    },
  };

  let userIdSubject: ReplaySubject<string>;

  beforeEach(() => {
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      region$: Observable<Region>,
      userId$: userIdSubject.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [
        ScalesSettingsGridConfig,
        { provide: ScalesSettingsGridColumnDefinition, useValue: scalesSettingsGridColumnDefinitionMock },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should Create', () => {
    const config = TestBed.inject(ScalesSettingsGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['name', 'screenLength', 'drawingLength'];
    const config = TestBed.inject(ScalesSettingsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(ScalesSettingsGridConfig);
    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  it('should call getGridOptions()', () => {
    const config = TestBed.inject(ScalesSettingsGridConfig);
    const spy = spyOn(config, 'getGridOptions').and.callThrough();
    config.getGridOptions();
    expect(spy).toHaveBeenCalled();
  });

  it('should provide a storage key for saving grid state that is unique to the user and scales grid', () => {
    userIdSubject.next('user-id-1');

    const config = TestBed.inject(ScalesSettingsGridConfig);
    expect(config.options.stateStoring.storageKey).toEqual('user-settings-scales-state-user-id-1');
  });
});
