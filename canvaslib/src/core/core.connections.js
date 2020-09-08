var MEPCanvas = (function(self) {
  // object connector
  // connect objects to each other
  // primary use is connecting lines to circles

  self.connections = {
    connect: function(object, connection) {
      object.connections = object.connections || [];
      object.connectionIds = object.connectionIds || [];

      object.connections = object.connections.concat(connection);

      const existingIdx = object.connectionIds.findIndex(x => x.lineId === connection[0].line.id);
      if (existingIdx < 0) {
        object.connectionIds = object.connectionIds.concat(processConnection(connection));
      }

      function processConnection(connection) {
        var connectionIds = [];
        connection.forEach(element => {
          var connectionId = {
            attach: element.attach,
            lineId: element.line.id,
            mirror: element.mirror,
            mirrorObjId: element.mirrorObj ? element.mirrorObj.id : null
          };

          connectionIds.push(connectionId);
        });

        return connectionIds;
      }

      object.updateConnections =
        object.updateConnections ||
        function(ignoreLength) {
          //ignore length calculations
          for (var idx in object.connections) {
            var left = object.left;
            var top = object.top;

            if (object.connections[idx].attach === "end") object.connections[idx].line.set({ x2: left, y2: top });
            else object.connections[idx].line.set({ x1: left, y1: top });

            object.connections[idx].line.setCoords();

            if (!ignoreLength) {
              var lineLengths = self.calculate.scaledLineLength(object.connections[idx].line);
              object.connections[idx].line.length = lineLengths.length;
              object.connections[idx].line.rawLength = lineLengths.rawLength;
            }

            if (object.connections[idx].mirror) {
              var line = object.connections[idx].line;
              var mirrorObj = object.connections[idx].mirrorObj;
              var angle = self.calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);

              var angleAdj = object.type === "triangle" || mirrorObj.type === "triangle" ? 90 : 0;
              object.angle = angle + angleAdj;
              mirrorObj.angle = object.angle;
            }

            if (object.connections[idx].line.decorations) {
              object.connections[idx].line.updateDecorations(true);
              object.connections[idx].line.showDecorations(true);
            }
          }
        };

      object.removeConnection =
        object.removeConnection ||
        function(id) {
          object.connections = object.connections.filter(objs => objs.line.id !== id);
          object.connectionIds = object.connectionIds.filter(objs => objs.lineId !== id);
        };
    }
  };

  return self;
})(MEPCanvas || {});
