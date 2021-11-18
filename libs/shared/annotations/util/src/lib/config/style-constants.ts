export class StyleConstants {
  static SELECT_STYLE = {
    apprentice: {
      border: '#a94442',
      borderDashArray: [4, 2],
      corner: '#a94442',
      cornerSize: 6,
      borderScaleFactor: 2,
      padding: 2,
    },
    unlinked: {
      border: 'rgba(255, 190, 0, 0.8)',
      borderDashArray: [4, 2],
      corner: '#31708f',
      cornerSize: 6,
      borderScaleFactor: 3,
      padding: 2,
    },
    linked: {
      border: 'rgba(255, 190, 0, 0.8)',
      borderDashArray: [4, 2],
      corner: '#3c763d',
      cornerSize: 6,
      borderScaleFactor: 2,
      padding: 2,
    },
  };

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

  static STYLE_OPTIONS = {
    highlighterOpacity: 40 / 100,
    unlinkedOpacity: 40 / 100,
    circleOpacity: 10 / 100,
    fillOpacity: 10 / 100,
  };
}
