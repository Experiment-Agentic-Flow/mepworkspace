import { TestBed } from '@angular/core/testing';
import { StylesFacade } from './styles.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { stylesQuery } from './styles.selectors';
import * as StylesActions from './styles.actions';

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
  it('styles$ should return the styles data', () => {
    const styles = {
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
      if (selector === stylesQuery.getStyles) {
        return of(styles);
      }
      return EMPTY;
    });
    const subject = TestBed.inject(StylesFacade);
    const emits = [];
    subject.styles$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(styles);
  });
  it('loadStyles() should dispatch an action to load the styles ', () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = TestBed.inject(StylesFacade);
    subject.loadStyles();
    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(StylesActions.loadStyles());
  });
  it('toggleCreateStyleDialog() should dispatch the action toggleCreateStyleDialog', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = StylesActions.toggleCreateStyleDialog({ payload: true });
    const subject = TestBed.inject(StylesFacade);
    subject.toggleCreateStyleDialog(true);
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });
  it('toggleCreateStyleForLayerDialog() should dispatch the action toggleCreateStyleForLayerDialog', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = StylesActions.toggleCreateStyleForLayerDialog({
      layerId: 'layer-id',
      layerName: 'layer-name',
      toggleDialog: true,
    });
    const subject = TestBed.inject(StylesFacade);
    subject.toggleCreateStyleForLayerDialog(true, 'layer-id', 'layer-name');
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });
  it('createStyle() should dispatch the action createStyle', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.createStyle({ style: mockStyle });
    const subject = TestBed.inject(StylesFacade);
    subject.createStyle(mockStyle);
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });
  it('createStyleForNewLayer() should dispatch the action createStyleForNewLayer', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const mockStyle = <any>{ name: 'test' };
    const action = StylesActions.createStyleForNewLayer({
      style: mockStyle,
      layerId: 'layer-id',
      layerName: 'layer-name',
    });
    const subject = TestBed.inject(StylesFacade);
    subject.createStyleForNewLayer(mockStyle, 'layer-id', 'layer-name');
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });
  it('setSelectedStyle() should dispatch action setSelectedStyle', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const mockStyleId = 'test';
    const action = StylesActions.setSelectedStyle({ styleId: mockStyleId });
    const subject = TestBed.inject(StylesFacade);
    subject.setSelectedStyle(mockStyleId);
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  describe('editStyle', () => {
    it('should dispatch the action editStyle', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const mockStyle = <any>{ name: 'test' };
      const action = StylesActions.editStyle({ style: mockStyle });
      const subject = TestBed.inject(StylesFacade);
      subject.editStyle(mockStyle);
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('clearSelectedStyle', () => {
    it('should dispatch the action clearSelectedStyle', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');

      const action = StylesActions.clearSelectedStyle();
      const subject = TestBed.inject(StylesFacade);
      subject.clearSelectedStyle();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('setSelectedStyle', () => {
    it('should dispatch the action setSelectedStyle', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');

      const action = StylesActions.setSelectedStyle({ styleId: 'test' });
      const subject = TestBed.inject(StylesFacade);
      subject.setSelectedStyle('test');
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('deleteStyle', () => {
    it('should dispatch the action deleteStyle', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const subject = TestBed.inject(StylesFacade);
      subject.deleteStyle();
      const action = StylesActions.deleteStyle();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('setActiveStyle', () => {
    it('should dispatch the action setActiveStyle', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');

      const action = StylesActions.setActiveStyle({ styleId: 'test' });
      const subject = TestBed.inject(StylesFacade);
      subject.setActiveStyle('test');
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('resetActiveStyle', () => {
    it('should dispatch the action resetActiveStyle', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');

      const action = StylesActions.resetActiveStyle();
      const subject = TestBed.inject(StylesFacade);
      subject.resetActiveStyle();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('deleteStyle', () => {
    it('should dispatch the action deleteStyle', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const subject = TestBed.inject(StylesFacade);
      subject.deleteStyle();
      const action = StylesActions.deleteStyle();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });
});
