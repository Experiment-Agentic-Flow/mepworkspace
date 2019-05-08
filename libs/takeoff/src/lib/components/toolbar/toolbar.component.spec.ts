import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ToolbarComponent } from './toolbar.component';
import { DxTooltipModule } from 'devextreme-angular';
import { HotkeyModule, HotkeysService } from 'angular2-hotkeys';
import { CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY } from '@hcworkspace/persist';

describe('ToolbarComponent', () => {
  let component: ToolbarComponent;
  let fixture: ComponentFixture<ToolbarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ToolbarComponent ],
      imports: [DxTooltipModule, HotkeyModule],
      providers: [{ provide: HotkeysService, useFactory: () => ({ add: () => {} }) }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ToolbarComponent);
    component = fixture.componentInstance;
    component.orientation = 'vertical';
    spyOn(component.toolSelectedEvent, 'emit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change orientation if input matches vertical', () => {

   // fixture.detectChanges();
    expect(component.orientationClass).toBe('btn-group-vertical');
  });

  it('should emit an event on drawPaths', ()=>{
    const mockCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.setDrawingScale,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'setDrawingScale',
      cssIcon: 'far fa-meh'
    };

    component.activateTool(mockCommand, null);
    expect(component.toolSelectedEvent.emit).toHaveBeenCalled();

  })

});
