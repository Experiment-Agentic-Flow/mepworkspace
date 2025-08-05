import { Injectable } from '@angular/core';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({ providedIn: 'root' })
export class LinePatternProvider {
  private static linePatterns: LinePattern[] = [
    { name: 'Solid', strokeDashArray: null, label: 'style.solid', linePatternType: LinePatternType.Solid },
    {
      name: 'Dashed',
      strokeDashArray: [10, 3],
      label: 'style.dashed',
      linePatternType: LinePatternType.Dashed,
    },
    {
      name: 'Dotted',
      strokeDashArray: [3, 3],
      label: 'style.dotted',
      linePatternType: LinePatternType.Dotted,
    },
    {
      name: 'Dash Dot',
      strokeDashArray: [10, 3, 3, 3],
      label: 'style.dashDot',
      linePatternType: LinePatternType.DashDot,
    },
  ];

  constructor(private translocoService: TranslocoService) {}

  static getStrokeDashArrayFromLinePatternType(type: LinePatternType): number[] {
    return LinePatternProvider.getLinePatternFromLinePatternType(type)?.strokeDashArray;
  }

  static getLinePatternTypeFromStrokeDashArray(strokeDashArray: number[]): LinePatternType {
    return LinePatternProvider.getLinePatternFromStrokeDashArray(strokeDashArray)?.linePatternType;
  }

  static getLinePatternFromLinePatternType(type: LinePatternType): LinePattern {
    return LinePatternProvider.linePatterns.find((lp) => lp.linePatternType === type);
  }

  static getLinePatternFromStrokeDashArray(strokeDashArray: number[]): LinePattern {
    return LinePatternProvider.linePatterns.find(
      (lp) => JSON.stringify(lp.strokeDashArray || null) === JSON.stringify(strokeDashArray || null)
    );
  }

  getLinePatterns(scopeName: string): LinePattern[] {
    return LinePatternProvider.linePatterns.map(
      (lp): LinePattern => ({
        ...lp,
        label: this.translocoService.translate(`${scopeName}.${lp.label}`),
      })
    );
  }
}

export interface LinePattern {
  name: string;
  label: string;
  linePatternType: LinePatternType;
  strokeDashArray: number[];
}
