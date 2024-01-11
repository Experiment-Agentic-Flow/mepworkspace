import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RootPathSelectorComponent } from './root-path-selector.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RootpathService } from 'libs/sysque/toolbelt/utils/src/lib/rootpath.service';
import { Observable, Subscription, of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ToolBeltState, initialState } from '../../+state/tool-belt.reducer';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { By } from '@angular/platform-browser';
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

  it('should handle storage event correctly for get root path', () => {
    const event = new StorageEvent('storage', {
      key: 'rootPath',
      newValue: 'test',
    });
    component.handleStorageEvent(event);
    expect(component.rootPath$.subscribe((path) => expect(path).toEqual('test')));
  });

  //#region manage mode styling tests
  it('should have the rp-txt-1-manage-mode class when in manage mode', () => {
    component.manageMode = true;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.rp-txt-1'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('rp-txt-1-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
  });

  it('should not have the rp-txt-1-manage-mode class when not in manage mode', () => {
    component.manageMode = false;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.rp-txt-1'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('rp-txt-1');
    expect(className).not.toContain('rp-txt-1-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const justifyContent = window.getComputedStyle(element.nativeElement).justifyContent;
    expect(justifyContent).toEqual('');
    const alignItems = window.getComputedStyle(element.nativeElement).alignItems;
    expect(alignItems).toEqual('');
    const gap = window.getComputedStyle(element.nativeElement).gap;
    expect(gap).toEqual('');
    const display = window.getComputedStyle(element.nativeElement).display;
    expect(display).toEqual('block');
  });

  it('should have the rp-txt-2-manage-mode class when in manage mode', () => {
    component.manageMode = true;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.rp-txt-2'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('rp-txt-2-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
  });

  it('should not have the rp-txt-2-manage-mode class when not in manage mode', () => {
    component.manageMode = false;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.rp-txt-2'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('rp-txt-2');
    expect(className).not.toContain('rp-txt-2-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const height = window.getComputedStyle(element.nativeElement).height;
    expect(height).toEqual('');
    const position = window.getComputedStyle(element.nativeElement).position;
    expect(position).toEqual('');
    const borderRight = window.getComputedStyle(element.nativeElement).borderRight;
    expect(borderRight).toEqual('');
    const backgroundColor = window.getComputedStyle(element.nativeElement).backgroundColor;
    expect(backgroundColor).toEqual('');
  });
  //#endregion manage mode styling tests
});
