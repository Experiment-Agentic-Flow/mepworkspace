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

  describe('styles$', () => {
    it('should return the styles data', () => {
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
  });

  describe('loadStyles', () => {
    it('should dispatch an action to load the styles ', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(StylesFacade);
      subject.loadStyles();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(StylesActions.loadStyles());
    });
  });

  describe('toggleCreateStyleDialog', () => {
    it('should dispatch the action toggleCreateStyleDialog', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const action = StylesActions.toggleCreateStyleDialog({ payload: true });
      const subject = TestBed.inject(StylesFacade);
      subject.toggleCreateStyleDialog(true);
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });

  describe('createStyle', () => {
    it('should dispatch the action createStyle', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const mockStyle = <any>{ name: 'test' };
      const action = StylesActions.createStyle({ payload: mockStyle });
      const subject = TestBed.inject(StylesFacade);
      subject.createStyle(mockStyle);
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    });
  });
});
