export class StyleConstants {
  private static readonly unlinked_Style = {
    border: 'rgba(255, 190, 0, 0.8)',
    borderDashArray: [4, 2],
    corner: '#31708f',
    cornerSize: 6,
    borderScaleFactor: 3,
    padding: 2,
  };

  private static readonly linked_Style = {
    border: 'rgba(255, 190, 0, 0.8)',
    borderDashArray: [4, 2],
    corner: '#3c763d',
    cornerSize: 6,
    borderScaleFactor: 2,
    padding: 2,
  };

  static get SELECT_STYLE() {
    return {
      unlinked: { ...this.unlinked_Style },
      linked: { ...this.linked_Style },
    };
  }

  static readonly SELECT_SHADOW = {
    color: 'rgba(0, 67, 123, 0.9)',
    blur: 10,
    offsetX: 0,
    offsetY: 0,
    affectStroke: true,
  };

  static readonly UNLINKED_SHADOW = {
    color: 'rgba(0, 83, 239, 0.9)',
    blur: 6,
    offsetX: 0,
    offsetY: 0,
    affectStroke: true,
  };

  static readonly STYLE_OPTIONS = {
    highlighterOpacity: 40 / 100,
    unlinkedOpacity: 40 / 100,
    circleOpacity: 10 / 100,
    fillOpacity: 10 / 100,
    penOpacity: 100 / 100,
    pathwayOpacity: 40 / 100,
  };

  /**
   * Default state when the selection rectangle is first drawn
   */
  static readonly SELECTION_RECTANGLE_STYLE = {
    fill: 'rgba(33, 124, 187, 0.15)',
    stroke: '#217CBB',
    strokeDashArray: null,
  };

  /**
   * Processing state when selection is being analyzed
   */
  static readonly SELECTION_RECTANGLE_PROCESSING_STYLE = {
    fill: 'rgba(33, 124, 187, 0.5)',
    stroke: '#217CBB',
    opacity: 1,
    strokeDashArray: null,
    strokeWidth: 2,
  };

  /**
   * Success state when operation completes successfully
   */
  static readonly SELECTION_RECTANGLE_SUCCESS_STYLE = {
    fill: 'rgba(52, 156, 68, 0.1)',
    stroke: '#1E8A44',
    opacity: 1,
    strokeDashArray: null,
    strokeWidth: 2,
  };
}
