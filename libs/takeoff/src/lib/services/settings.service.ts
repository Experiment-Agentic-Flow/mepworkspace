import { Injectable } from '@angular/core';
import { KEY_BINDING_ACTION } from '@hcworkspace/data-models/estimate-models';


@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  constructor() {}

  getDefaultKeybindings() {
    const bindings = {};
    bindings[KEY_BINDING_ACTION.pan] = 'p';
    bindings[KEY_BINDING_ACTION.select] = 's';
    bindings[KEY_BINDING_ACTION.count] = 'c';
    bindings[KEY_BINDING_ACTION.length] = 'l';
    bindings[KEY_BINDING_ACTION.polygon] = 'a';
    bindings[KEY_BINDING_ACTION.search] = 'f';
    bindings[KEY_BINDING_ACTION.disconnect] = 'g';
    bindings[KEY_BINDING_ACTION.uncount] = 'Shift';
    bindings[KEY_BINDING_ACTION.adder] = 'Space';
    bindings[KEY_BINDING_ACTION.polar] = 'Control';
    return bindings;
  }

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
      keybindings: this.getDefaultKeybindings(),
      snapAngles: this.getSnapAngles(45)
    };

    return userSettings;
  }

  getSnapAngles(interval) {
    const snapAngles = [];
    for (let i = 0; i <= 360; i += interval) {
      snapAngles.push(i);
    }

    return snapAngles;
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
        url:
          'https://dev-content.liberator.ninja/mep-trimble.com-81aae64171c9434eaf12eb03af172160.png',
        x: 274.0578512396694,
        y: 25.38166791885808,
        xr: 385.2584278179413,
        yr: 35.680428178154386,
        viewWidth: 1680,
        viewHeight: 744,
        width: 1024,
        height: 889,
        loaded: true
      }
    };
  }

  getDefaultSystems() {
    return [
      {
        id: '',
        name: 'default',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1'
      }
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
          strokeDashArray: null
        }
      }
    ];
  }

  getDefaultTakeoffItems() {
    return [
      {
        id: '',
        name: 'none',
        icon: 'far fa-meh',
        color: '#d1d1d1'
      }
    ];
  }
}
