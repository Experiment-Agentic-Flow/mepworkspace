import CallbackHandler from "../core/callback-handler";

export class ActiveKeys {
    static keys = {
        pressedKeys: [] as number[],
        active: '',
        activeCode: -1,
        shift: false,
        ctrl: false,
        alt: false
      };

     static sendKeyboardInfo(event: any, keyData: any) {
        var keys: any[] = [];
    
        var info = {
          category: keyData.category,
          event: event,
          keys: keys,
          isCapturing: keyData.isCapturing,
          capture: keyData.capture
        };
        CallbackHandler.invoke({
          name: "inputModeCallback",
          type: "input",
          data: { info: info }
        });
      }
}