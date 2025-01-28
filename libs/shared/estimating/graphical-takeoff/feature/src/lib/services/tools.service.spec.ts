import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ToolsProvider } from './tools.provider';
import { ToolsService } from './tools.service';

describe('ToolsService', () => {
  let stateService: StateService;
  let toolsProvider: ToolsProvider;

  beforeEach(() => {
    stateService = MockService(StateService, {
      enableDebugTool$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [ToolsService, { provide: StateService, useValue: stateService }],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  describe('getDebugTools()', () => {
    it('should include debug tool', () => {
      stateService.enableDebugTool$ = of(true);
      const tools = TestBed.inject(ToolsService).getDebugTools();
      expect(tools).toContainEqual(toolsProvider.debugTool);
    });

    it('should not include debug tool', () => {
      stateService.enableDebugTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getDebugTools();
      expect(tools).not.toContain(toolsProvider.debugTool);
    });
  });
});
