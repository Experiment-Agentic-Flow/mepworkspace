import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ToolsProvider } from './tools.provider';
import { ToolsService } from './tools.service';

describe('ToolsService', () => {
  let stateService: StateService;
  let toolsProvider: ToolsProvider;
  let translocoService: TranslocoService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      enableAddersElevation$: of(true),
      canvasSettings$: EMPTY,
      enableDebugTool$: EMPTY,
    });

    translocoService = {
      translate: (key) => `[${key}]`,
    } as TranslocoService;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ToolsService,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: StateService, useValue: stateService },
      ],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  describe('getNavigationTools()', () => {
    it('should return all navigation tools', () => {
      const tools = TestBed.inject(ToolsService).getNavigationTools();

      expect(tools).toEqual([
        toolsProvider.select,
        toolsProvider.pan,
        toolsProvider.zoomIn,
        toolsProvider.zoomOut,
        toolsProvider.actualSize,
        toolsProvider.fitToWindow,
      ]);
    });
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
