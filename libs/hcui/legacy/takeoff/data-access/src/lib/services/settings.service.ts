import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  constructor() {}

  getDefaultUserSettings(userId) {
    const userSettings = {
      userId: userId,
      activeIndustry: 0,
      activeJobid: '',
      activeDrawingid: '',
      activeLayerId: '',
      activeStyleId: '',
      drawingPosition: '',
      shadowsEnabled: false,
      adderValue: 0,
      showOnDrawing: true,
    };

    return userSettings;
  }

  getDefaultAppSettings() {
    return {
      drawingId: 'drawingid',
      drawingName: 'drawingname',
      jobId: 'jobid',
      jobName: 'jobname',
      activeUser: 'activeUser',
      detached: false,
      activeIndustry: 'Mechanical',
      activeLayer: 'Hot Water',
      drawingPosition: {
        rotate: 0,
        scale: 0.7113610798650168,
        url: 'https://dev-content.liberator.ninja/mep-trimble.com-81aae64171c9434eaf12eb03af172160.png',
        x: 274.0578512396694,
        y: 25.38166791885808,
        xr: 385.2584278179413,
        yr: 35.680428178154386,
        viewWidth: 1680,
        viewHeight: 744,
        width: 1024,
        height: 889,
        loaded: true,
      },
    };
  }

  getDefaultSystems() {
    return [
      {
        id: '',
        name: 'default',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
      },
    ];
  }

  getDefaultStyles() {
    return [
      {
        id: '',
        name: 'Default',
        stroke: '#000000',
        vertexStroke: '#000000',
        strokeWidth: 4,
        radius: 10,
        fill: '#000000',
        linePattern: {
          name: 'solid',
          strokeDashArray: null,
        },
      },
    ];
  }

  getDefaultTakeoffItems() {
    return [
      {
        id: '',
        name: 'none',
        icon: 'far fa-meh',
        color: '#d1d1d1',
      },
    ];
  }
}
