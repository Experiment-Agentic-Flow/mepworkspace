import { Injectable } from '@angular/core';
import { KEY_BINDING_ACTION } from '../../../../persist/src/lib/takeoff/models/canvasCommand';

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
      },
      {
        id: 'layer1',
        name: 'Chilled Water Supply',
        icon: 'fas fa-tint',
        styleId: 'mockWaterStyle1',
        color: '#5484ed',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 1
      },
      {
        id: 'layer2',
        name: 'Chilled Water Return',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 2
      },
      {
        id: 'layer3',
        name: 'Compressed Air',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 3
      },
      {
        id: 'layer4',
        name: 'Condensate',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 4
      },
      {
        id: 'layer5',
        name: 'Condenser Water',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 5
      },
      {
        id: 'layer6',
        name: 'Domestic Potable Water',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 6
      },
      {
        id: 'layer7',
        name: 'Domestic Potable Water Underground',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 7
      },
      {
        id: 'layer8',
        name: 'Domestic Underground Potable Water',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 8
      },
      {
        id: 'layer9',
        name: 'Heating Water',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 9
      },
      {
        id: 'layer10',
        name: 'Heating Equipment',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 10
      },
      {
        id: 'layer11',
        name: 'Medical Gas',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 11
      },
      {
        id: 'layer12',
        name: 'Natural Gas',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 12
      },
      {
        id: 'layer13',
        name: 'Natural Gas Underground',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 13
      },
      {
        id: 'layer14',
        name: 'Plumbing Fixtures',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 14
      },
      {
        id: 'layer15',
        name: 'Process',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 15
      },
      {
        id: 'layer16',
        name: 'Radiant Heat',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 16
      },
      {
        id: 'layer17',
        name: 'Refrigeration',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 17
      },
      {
        id: 'layer18',
        name: 'Sanitary Dwv Above Ground',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 18
      },
      {
        id: 'layer19',
        name: 'Sanitary Dwv Below Ground',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 19
      },
      {
        id: 'layer20',
        name: 'Sanitary Dwv Acid Waste',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 20
      },
      {
        id: 'layer21',
        name: 'Sanitary Vent',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 21
      },
      {
        id: 'layer22',
        name: 'Steam - Low Pressure',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 22
      },
      {
        id: 'layer23',
        name: 'Steam - Medium Pressure',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 23
      },
      {
        id: 'layer24',
        name: 'Steam - High Pressure',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 24
      },
      {
        id: 'layer25',
        name: 'Storm Sewer Above Ground',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 25
      },
      {
        id: 'layer26',
        name: 'Storm Sewer Under Ground',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 26
      },
      {
        id: 'layer27',
        name: 'Waste Water Flanged',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 27
      },
      {
        id: 'layer28',
        name: 'Waste Water Grooved',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 28
      },
      {
        id: 'layer29',
        name: 'Electrical',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 1,
        active: false,
        occurrences: 0,
        system: false,
        order: 29
      },
      {
        id: 'layer30',
        name: 'No System',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 1
      },
      {
        id: 'layer31',
        name: 'Lighting',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 2
      },
      {
        id: 'layer32',
        name: 'Distribution',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 3
      },
      {
        id: 'layer33',
        name: 'Feeders',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 4
      },
      {
        id: 'layer34',
        name: 'Branch Wiring',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 5
      },
      {
        id: 'layer35',
        name: 'Wiring Devices',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 6
      },
      {
        id: '54cb381e-0d88-425c-836c-33655d3c7bf4',
        name: 'Fire Alarm',
        icon: 'fas fa-fire-extinguisher',
        styleId: '400de83f-92eb-4b90-894e-30b259134260',
        color: '#dc2127',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 7
      },
      {
        id: 'layer37',
        name: 'Cable Tray',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 8
      },
      {
        id: 'layer38',
        name: 'Duct Banks',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 9
      },
      {
        id: 'layer39',
        name: 'Controls',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 10
      },
      {
        id: 'layer40',
        name: 'Grounding',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 11
      },
      {
        id: 'layer41',
        name: 'Motor & Equipment Connections',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 12
      },
      {
        id: 'layer42',
        name: 'Transformers',
        icon: 'far fa-meh',
        styleId: null,
        color: '#d1d1d1',
        industry: 0,
        active: false,
        occurrences: 0,
        system: false,
        order: 13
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
      },
      {
        id: 'style1',
        name: 'Branch Wiring',
        stroke: '#51b749',
        vertexStroke: '#7ae7bf',
        strokeWidth: 7,
        radius: 10,
        fill: '#51b749',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'mockWaterStyle1',
        name: 'Liquid',
        stroke: '#5484ed',
        vertexStroke: '#5484ed',
        strokeWidth: 5,
        radius: 10,
        fill: '#a4bdfc',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style3',
        name: 'Clock',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#a4bdfc',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: '400de83f-92eb-4b90-894e-30b259134261',
        name: 'Controls',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style5',
        name: 'Dimming',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style6',
        name: 'Distribution',
        stroke: '#51b749',
        vertexStroke: '#7ae7bf',
        strokeWidth: 7,
        radius: 10,
        fill: '#51b749',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style7',
        name: 'Duct Banks',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style8',
        name: 'Ducts & Trays',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style9',
        name: 'Electric Heating',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style10',
        name: 'Feeders',
        stroke: '#ff887c',
        vertexStroke: '#dc2127',
        strokeWidth: 7,
        radius: 10,
        fill: '#5484ed',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: '400de83f-92eb-4b90-894e-30b259134260',
        name: 'Fire Alarm',
        stroke: '#dc2127',
        vertexStroke: '#ff887c',
        strokeWidth: 7,
        radius: 10,
        fill: '#dc2127',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style12',
        name: 'Gas Detection',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#a4bdfc',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style13',
        name: 'Grounding',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style14',
        name: 'Lighting',
        stroke: '#ff887c',
        vertexStroke: '#ffbe00',
        strokeWidth: 7,
        radius: 10,
        fill: '#fbd75b',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style15',
        name: 'Miscellaneous',
        stroke: '#ffbe00',
        vertexStroke: '#ff887c',
        strokeWidth: 7,
        radius: 10,
        fill: '#ffbe00',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style16',
        name: 'Motor & Equipment Connections',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style17',
        name: 'Nurse Call',
        stroke: '#ffbe00',
        vertexStroke: '#51b749',
        strokeWidth: 7,
        radius: 10,
        fill: '#a4bdfc',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style18',
        name: 'Phone & Computer',
        stroke: '#ff887c',
        vertexStroke: '#dc2127',
        strokeWidth: 7,
        radius: 10,
        fill: '#ffb878',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style19',
        name: 'Security Alarm',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#a4bdfc',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style20',
        name: 'Signaling Equipment',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#a4bdfc',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style21',
        name: 'Sound & P/A',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style22',
        name: 'Television',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#a4bdfc',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style23',
        name: 'Transformers',
        stroke: '#7bd148',
        vertexStroke: '#5484ed',
        strokeWidth: 7,
        radius: 10,
        fill: '#7bd148',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style24',
        name: 'Wiring Devices',
        stroke: '#ff887c',
        vertexStroke: '#ffb878',
        strokeWidth: 7,
        radius: 10,
        fill: '#ff887c',
        linePattern: {
          name: 'solid',
          strokeDashArray: null
        }
      },
      {
        id: 'style25',
        name: 'Default',
        stroke: '#7bd148',
        vertexStroke: '#ffb878',
        strokeWidth: 7,
        radius: 10,
        fill: '#5484ed',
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
      },
      {
        id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f2',
        name: 'Carbon Steel Pipe Elbow',
        icon: 'fas fa-cog',
        color: '#353535'
      },
      {
        id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f3',
        name: 'Carbon Steel Pipe',
        icon: 'fas fa-cog',
        color: '#353535'
      },
      {
        id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f4',
        name: 'Copper Pipe Elbow',
        icon: 'fas fa-cog',
        color: '#B87333'
      },
      {
        id: '7abde5b6-ba8d-4bca-9516-7f7712a4c0f5',
        name: 'Copper Pipe',
        icon: 'fas fa-cog',
        color: '#B87333'
      }
    ];
  }

  getDefaultDrawingScales() {
    return [

      {
        id: 'scale1',
        name: '1\' = 10 feet',
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 200
      },
      {
        id: 'scale2',
        name: '1\' = 20 feet',
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 20.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 201
      },
      {
        id: 'scale3',
        name: '1\' = 30 feet',
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 30.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 202
      },
      {
        id: 'scale4',
        name: '1\' = 40 feet',
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 40.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 203
      },
      {
        id: 'scale5',
        name: '1\' = 50 feet',
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 50.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 204
      },
      {
        id: 'scale6',
        name: '1\' = 60 feet',
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 60.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 205
      },
      {
        id: 'scale7',
        name: '1\' = 80 feet',
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 80.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 206
      },
      {
        id: 'scale8',
        name: '1\' = 100 feet',
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 100.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 207
      }
    ]
  }
}
