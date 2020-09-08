/* //TODO: trackable class is not used at the moment, consider removing
class trackable {
    constructor(arg = {}) {
        this.changes = {};

        for (var key in arg) {
            this[key] = arg[key];
        }

        this.proxy = new Proxy(this, {
            set(target, name, value) {
                if (value !== target[name]) {
                    target[name] = value;
                    target.changes[name] = value;
                }

                // This is to ensure that assignment of dynamic properties succeeds in files 'using strict'
                return true;
            }
        });

        // Call this function to clear all tracked changes while keeping all properties and values intact.
        this.clearChanges = function () {
            for (var prop in this.changes) {
                if (this.changes.hasOwnProperty(prop)) {
                    delete this.changes[prop];
                }
            }
        };

        this.getChangeOrDefault = function (name, defaultContainer, containerPropName=name) {
            return this.changes.hasOwnProperty(name) ? this.changes[name] : defaultContainer[containerPropName];
        };
    }
};
*/
