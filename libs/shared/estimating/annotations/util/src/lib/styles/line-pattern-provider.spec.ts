import { TestBed } from '@angular/core/testing';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { LinePattern, LinePatternProvider } from './line-pattern-provider';

describe('LinePatternProvider', () => {
  let linePatternProvider: LinePatternProvider;

  const linePatterns = [
    {
      name: 'Solid',
      label: 'style.solid',
      strokeDashArray: null,
      linePatternType: LinePatternType.Solid,
    },
    {
      name: 'Dashed',
      label: 'style.dashed',
      strokeDashArray: [10, 3],
      linePatternType: LinePatternType.Dashed,
    },
    {
      name: 'Dotted',
      label: 'style.dotted',
      strokeDashArray: [3, 3],
      linePatternType: LinePatternType.Dotted,
    },
    {
      name: 'Dash Dot',
      label: 'style.dashDot',
      strokeDashArray: [10, 3, 3, 3],
      linePatternType: LinePatternType.DashDot,
    },
  ];

  beforeEach(() => {
    linePatternProvider = TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).inject(LinePatternProvider);
  });

  describe('getLinePatterns', () => {
    it('should return line patterns', () => {
      const scopeName = 'scopeName';
      const solidLinePattern = {
        name: 'Solid',
        label: 'scopeName.style.solid',
        strokeDashArray: null,
        linePatternType: LinePatternType.Solid,
      } as LinePattern;
      const dashLinePattern = {
        name: 'Dashed',
        label: 'scopeName.style.dashed',
        strokeDashArray: [10, 3],
        linePatternType: LinePatternType.Dashed,
      } as LinePattern;
      const dotLinePattern = {
        name: 'Dotted',
        label: 'scopeName.style.dotted',
        strokeDashArray: [3, 3],
        linePatternType: LinePatternType.Dotted,
      } as LinePattern;
      const dashDotLinePattern = {
        name: 'Dash Dot',
        label: 'scopeName.style.dashDot',
        strokeDashArray: [10, 3, 3, 3],
        linePatternType: LinePatternType.DashDot,
      } as LinePattern;

      const linePatterns = linePatternProvider.getLinePatterns(scopeName);

      expect(linePatterns).toContainEqual(solidLinePattern);
      expect(linePatterns).toContainEqual(dashLinePattern);
      expect(linePatterns).toContainEqual(dotLinePattern);
      expect(linePatterns).toContainEqual(dashDotLinePattern);
    });
  });

  describe('getLinePatternFromStrokeDashArray', () => {
    linePatterns.forEach((lp: LinePattern) =>
      it('should return line pattern', () => {
        const linePatternResult = LinePatternProvider.getLinePatternFromStrokeDashArray(lp.strokeDashArray);

        expect(linePatternResult).toEqual(lp);
      })
    );
  });

  describe('getLinePatternFromLinePatternType', () => {
    linePatterns.forEach((lp: LinePattern) =>
      it('should return line pattern', () => {
        const linePatternResult = LinePatternProvider.getLinePatternFromLinePatternType(lp.linePatternType);

        expect(linePatternResult).toEqual(lp);
      })
    );
  });

  describe('getLinePatternTypeFromStrokeDashArray', () => {
    linePatterns.forEach((lp: LinePattern) =>
      it('should return line pattern', () => {
        const linePatternType = LinePatternProvider.getLinePatternTypeFromStrokeDashArray(lp.strokeDashArray);

        expect(linePatternType).toEqual(lp.linePatternType);
      })
    );
  });

  describe('getStrokeDashArrayFromLinePatternType', () => {
    linePatterns.forEach((lp: LinePattern) =>
      it('should return line pattern', () => {
        const strokeDashArray = LinePatternProvider.getStrokeDashArrayFromLinePatternType(lp.linePatternType);

        expect(strokeDashArray).toEqual(lp.strokeDashArray);
      })
    );
  });
});
