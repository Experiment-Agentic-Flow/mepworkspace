import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';

export const linePatternMap = {
  [LinePatternType.Solid]: {name: 'Solid', strokeDashArray: null },
  [LinePatternType.Dashed]: {name: 'Dashed', strokeDashArray: [10, 3]},
  [LinePatternType.DashDot]: {name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3]},
  [LinePatternType.Dotted]: {name: 'Dotted', strokeDashArray: [3, 3]},
};