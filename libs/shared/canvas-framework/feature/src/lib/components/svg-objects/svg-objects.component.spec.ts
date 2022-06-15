import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SvgObjectsComponent } from './svg-objects.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ToolsService } from '../../services/tools.service';
import { CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY } from '@hcworkspace/shared/canvas-framework/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('SvgObjectsComponent', () => {
  let component: SvgObjectsComponent;
  let fixture: ComponentFixture<SvgObjectsComponent>;

  beforeEach(
    waitForAsync(() => {
      const logsFacade: LogsFacade = <any>{
        get allLogs$() {
          return;
        },
        loadUserLogs() {},
        saveLog(op, msg) {},
      };

      const toolsService: Partial<ToolsService> = {
        buildSimpleCommand: () => undefined,
      };

      TestBed.configureTestingModule({
        declarations: [SvgObjectsComponent],
        imports: [HttpClientTestingModule, TranslocoTestingModule],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
          { provide: LogsFacade, useFactory: () => logsFacade },
          { provide: ToolsService, useFactory: () => toolsService },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(SvgObjectsComponent);
    component = fixture.componentInstance;
    spyOn(component.svgObjectsEvent, 'emit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an event on renderObject', () => {
    const mockDrawSVGCommand: CanvasCommand = {
      type: TOOL_TYPE.simple,
      command: COMMAND.setDrawingScale,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'setDrawingScale',
      cssIcon: 'far fa-meh',
    };
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockDrawSVGCommand);

    component.renderObject(mockDrawSVGCommand);
    expect(component.svgObjectsEvent.emit).toHaveBeenCalled();
  });

  it('should emit an event on drawPaths', () => {
    const mockDrawSVGCommand: CanvasCommand = {
      type: TOOL_TYPE.simple,
      command: COMMAND.setDrawingScale,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'setDrawingScale',
      cssIcon: 'far fa-meh',
    };
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockDrawSVGCommand);

    component.drawPaths();
    expect(component.svgObjectsEvent.emit).toHaveBeenCalled();
  });
});
