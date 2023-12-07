export abstract class BaseReceiveController{

    public static updateLocalStorage(key, newValue) {
        const oldValue = localStorage.getItem(key);
        localStorage.setItem(key, newValue);
      
        const storageEvent = new StorageEvent('storage', {
          key: key,
          oldValue: oldValue,
          newValue: newValue
        });
      
        window.dispatchEvent(storageEvent);
      }
}