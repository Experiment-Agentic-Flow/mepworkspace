export class Guid {
    
    static createAsString(): string {
    
    
    // TODO: replace this with a real Guid generator class
    // stole this function for this class: export function uuidv4() 
    // estimate-model.ts
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (Math.random() * 16) | 0,
            v = c == 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
        });
    }
  }
