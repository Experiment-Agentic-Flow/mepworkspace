/** Partially Deprecated
 * This hotkey handler is used for isoMode and not currently enabled for Truest
 * If we do not need this for new features we should remove it and use the external hotkey handler in the angular code
 */
var HotkeyHandler;

(function() {
    HotkeyHandler = function() {
        var vm = this;
        var self = {};

        self.keys = {
            category: '',
            isCapturing: false,
            capture: ''
        };


        self.watchHandler = null;

        vm.addWatchHandler = function(handler) {
            self.watchHandler = handler;
            self.reset();
        };

        vm.removeWatchHandler = function() {
            self.watchHandler = null;
            self.reset();
        };

        vm.startCapture = function(category) {
            self.reset();
            self.keys.isCapturing = true;
            self.keys.category = category;

            self.status('start');
        };

        vm.isCapturing = function() {
            return self.keys.isCapturing;
        };

        vm.keyHandler = function(e) {
            if (self.keys.isCapturing) {
                // backspace
                if (e.keyCode === 8) {
                    if (self.keys.capture.length > 0) {
                        self.keys.capture = self.keys.capture.substr(0, self.keys.capture.length - 1);

                        self.status('status');
                    }
                }
                // escape
                else if (e.keyCode === 27) {
                    vm.cancelCapture();
                }
                // space ends capture
                else if (e.keyCode === 32 || e.keyCode === 13) {
                    vm.endCapture();
                } else if (e.keyCode === 189 || (e.keyCode >= 48 && e.keyCode <= 57) || (e.keyCode >= 65 && e.keyCode <= 90) || (e.keyCode >= 96 && e.keyCode <= 122)) {
                    self.keys.capture += e.key;
                    self.status('status');
                }
            }
        };

        vm.cancelCapture = function() {
            self.keys.isCapturing = false;
            self.keys.capture = '';

            self.status('cancel');
            self.status('end');
        };

        vm.endCapture = function() {
            self.keys.isCapturing = false;

            self.status('complete');
            self.status('end');
        };

        vm.getActiveCapture = function() {
            return self.keys.capture;
        };

        self.status = function(event) {
            if (self.watchHandler)
                self.watchHandler(event, self.keys);
        };

        self.reset = function() {
            self.keys = {
                category: '',
                isCapturing: false,
                capture: ''
            };
        };

        return vm;
    };

})();