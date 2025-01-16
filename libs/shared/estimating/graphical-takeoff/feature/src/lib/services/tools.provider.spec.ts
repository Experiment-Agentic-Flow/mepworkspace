import { TestBed } from '@angular/core/testing';
import { COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ToolsProvider } from './tools.provider';

describe('ToolsProvider', () => {
  let toolsProvider: ToolsProvider;

  beforeEach(() => {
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
      providers: [ToolsProvider],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  describe('debugTool', () => {
    it('should define COMMAND.toggleDebugTools', () => {
      const canvasCommand = toolsProvider.debugTool;
      expect(canvasCommand.command).toEqual(COMMAND.toggleDebugTools);
    });
  });
});
