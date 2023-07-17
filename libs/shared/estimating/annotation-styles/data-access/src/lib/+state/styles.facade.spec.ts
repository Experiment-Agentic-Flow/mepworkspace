import { TestBed } from '@angular/core/testing';
import { StylesFacade } from './styles.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { stylesQuery } from './styles.selectors';
import * as StylesActions from './styles.actions';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('StylesFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [StylesFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(StylesFacade);
    expect(subject).toBeTruthy();
  });

  it('companyStyles$ should return the company styles data', () => {
    const companyStyles = {
      id: 132556,
      name: 'CUSTOM RANK',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    };
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === stylesQuery.getCompanyStyles) {
        return of(companyStyles);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(StylesFacade);
    const emits = [];
    subject.companyStyles$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(companyStyles);
  });

  it('jobStyles$ should return the job styles data', () => {
    const jobStyles = {
      id: 132556,
      jobId: 'JOB_ID_MOCK',
      name: 'CUSTOM RANK',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: 'Solid',
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
    };
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((selector) => {
      if (selector === stylesQuery.getJobStyles) {
        return of(jobStyles);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(StylesFacade);
    const emits = [];
    subject.jobStyles$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(jobStyles);
  });

  it('loadCompanyStyles() should dispatch an action to load the company styles ', () => {
    const action = StylesActions.loadCompanyStyles();
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.loadCompanyStyles();

    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(action);
  });

  it('loadJobStyles() should dispatch an action to load the job styles ', () => {
    const JOB_ID = 'job-id';
    const action = StylesActions.loadJobStyles({ jobId: JOB_ID, industry: DiscriminatorIndustry.Electrical });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.loadJobStyles(JOB_ID, DiscriminatorIndustry.Electrical);

    expect(mockStore.dispatch).toHaveBeenCalledOnceWith(action);
  });

  it('toggleCreateStyleDialog() should dispatch the action toggleCreateStyleDialog', () => {
    const action = StylesActions.toggleCreateStyleDialog();
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.toggleCreateStyleDialog();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('toggleAddCompanyStylesDialog() should dispatch the action toggleAddCompanyStylesDialog', () => {
    const action = StylesActions.toggleAddCompanyStylesDialog();
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.toggleAddCompanyStylesDialog();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('toggleCreateStyleForLayerDialog() should dispatch the action toggleCreateStyleForLayerDialog', () => {
    const action = StylesActions.toggleCreateStyleForLayerDialog({
      layerId: 'layer-id',
      layerName: 'layer-name'
    });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.toggleCreateStyleForLayerDialog('layer-id', 'layer-name');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('forceClosingPopupDialogs() should dispatch the action forceClosingPopupDialogs', () => {
    const action = StylesActions.forceClosingPopupDialogs();
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.forceClosingPopupDialogs();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('createCompanyStyle() should dispatch the action createCompanyStyle', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.createCompanyStyle({ style: mockStyle });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.createCompanyStyle(mockStyle);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('createJobStyle() should dispatch the action createJobStyle', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.createJobStyle({ style: mockStyle });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.createJobStyle(mockStyle);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('createCompanyStyleForNewLayer() should dispatch the action createCompanyStyleForNewLayer', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.createCompanyStyleForNewLayer({
      style: mockStyle,
      layerId: 'layer-id',
      layerName: 'layer-name',
    });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.createCompanyStyleForNewLayer(mockStyle, 'layer-id', 'layer-name');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('createJobStyleForNewLayer() should dispatch the action createJobStyleForNewLayer', () => {
    const mockStyle = <any>{ name: 'test', jobId: 'job-id' };
    const action = StylesActions.createJobStyleForNewLayer({
      style: mockStyle,
      layerId: 'layer-id',
      layerName: 'layer-name',
    });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.createJobStyleForNewLayer(mockStyle, 'layer-id', 'layer-name');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('setSelectedStyle() should dispatch action setSelectedStyle', () => {
    const mockStyleId = 'test';
    const action = StylesActions.setSelectedStyle({ styleId: mockStyleId });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.setSelectedStyle(mockStyleId);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('editCompanyStyle() should dispatch the action editCompanyStyle', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.editCompanyStyle({ style: mockStyle });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.editCompanyStyle(mockStyle);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('editJobStyle() should dispatch the action editJobStyle', () => {
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.editJobStyle({ style: mockStyle });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.editJobStyle(mockStyle);

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('clearSelectedStyle() should dispatch the action clearSelectedStyle', () => {
    const action = StylesActions.clearSelectedStyle();
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.clearSelectedStyle();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('setSelectedStyle() should dispatch the action setSelectedStyle', () => {
    const action = StylesActions.setSelectedStyle({ styleId: 'test' });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.setSelectedStyle('test');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('setActiveStyle() should dispatch the action setActiveStyle', () => {
    const action = StylesActions.setActiveStyle({ styleId: 'test' });
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.setActiveStyle('test');

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('resetActiveStyle() should dispatch the action resetActiveStyle', () => {
    const action = StylesActions.resetActiveStyle();
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.resetActiveStyle();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('clearJobStyles() should dispatch the action clearJobStyles', () => {
    const action = StylesActions.clearJobStyles();
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.clearJobStyles();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('deleteCompanyStyle() should dispatch the action deleteCompanyStyle', () => {
    const action = StylesActions.deleteCompanyStyle();
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.deleteCompanyStyle();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('deleteJobStyle() should dispatch the action deleteJobStyle', () => {
    const action = StylesActions.deleteJobStyle();
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.deleteJobStyle();

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('addCompanyStylesToJob() should dispatch the action addCompanyStylesToJob', () => {
    const mockInput = <any>{ styleIds: ["test"], jobId: "test"};
    const action = StylesActions.addCompanyStylesToJob(mockInput);
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');

    const subject = TestBed.inject(StylesFacade);
    subject.addCompanyStylesToJob(["test"], "test");

    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });
});
