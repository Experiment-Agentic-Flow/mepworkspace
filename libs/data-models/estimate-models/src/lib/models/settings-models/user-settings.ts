  import { CanvasSettings } from './canvas-settings';
  
  export interface UserSettings {
    id? : string;
    value :  {
      canvasSettings?: CanvasSettings
    };
  }

