import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RootPathSelectorComponent } from './root-path-selector.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RootpathService } from 'libs/sysque/toolbelt/utils/src/lib/rootpath.service';
import { Observable, Subscription, of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ToolBeltState, initialState } from '../../+state/tool-belt.reducer';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
const mockMessageService = {
  sendRequest: jest.fn(),
};
describe('RootPathSelectorComponent', () => {
  let component: RootPathSelectorComponent;
  let fixture: ComponentFixture<RootPathSelectorComponent>;
  let service: RootpathService;
  let store: Store<ToolBeltState>;
  let win: Window;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RootPathSelectorComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: DotNetRequestMessageService, useValue: mockMessageService, window: win },
        provideMockStore({ initialState }),
      ],
    }).compileComponents();
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(RootPathSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a value when onValueChanged is called', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

  it('should set userEmail and version on getInitialData', () => {
    // Arrange
    const expectedRootPath = 'abc';

    const messageHandlerSpy = jest.spyOn(component.messageHandler, 'sendRequest').mockReturnValue(expectedRootPath);
    const setRootPathChangeSpy = jest.spyOn(component.rootPathService, 'setRootPathChange');
    const detectChangesSpy = jest.spyOn(component.cdr, 'detectChanges');
    // Act
    component.getRootPath();

    // Assert
    expect(messageHandlerSpy).toHaveBeenCalledWith('SelectRootPath');
    component.rootPath$.subscribe((path) => expect(path).toEqual(expectedRootPath));
    expect(setRootPathChangeSpy).toHaveBeenCalledWith(expectedRootPath);
    expect(detectChangesSpy).toHaveBeenCalled();
  });

  it('should handle storage event correctly for ApplyConduitIdReturnCodes', () => {
    const event = new StorageEvent('storage', {
      key: 'rootPath',
      newValue: 'test',
    });
    component.handleStorageEvent(event);
    expect(component.rootPath$.subscribe((path) => expect(path).toEqual('test')));
  });

});
