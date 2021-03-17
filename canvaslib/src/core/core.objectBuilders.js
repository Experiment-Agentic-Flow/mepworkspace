var MEPCanvas = (function(self) {
  /** Build objects for rendering on canvas
   * takes objects physical parameters (radius, points, width, height, etc...) and optional set of parameters
   * has defaults if parameters are not supplied.
   * 
   * self.objects.
   *            getDefaults
   *            buildCircle
   *            buildCircleForReview
   *            buildAmorphousVertex
   *            buildPolyVertex
   *            buildRectangle
   *            buildRectangleWorkspace
   *            buildLine
   *            buildTriangle
   *            buildPolygon
   *            buildStickyNote
   *            buildPathGroup
   *            buildHighlighterPath
   *            buildPath
   */

  self.objects = {
    getDefaults: function() {
      var defaults = {
        id: "",
        userId: self.activeUser.id,
        userName: self.activeUser.name,
        groupId: "",
        groupType: "",
        takeoffId: self.tool.takeoffId,
        takeoffItem: self.tool.takeoffItem,
        systemId: self.tool.takeoffItem ? self.tool.takeoffItem.configuredSystemId : '',
        picklistId: self.tool.takeoffItem ? self.tool.takeoffItem.picklistId : '',
        ordinal: 0,
        drawingId: self.drawingId,
        jobId: self.jobId,
        jobName: self.jobName,
        left: 0,
        top: 0,
        fill: self.toolProperties.fill,
        baseFill: self.toolProperties.fill,
        stroke: self.toolProperties.stroke,
        baseStroke: self.toolProperties.stroke,
        vertexStroke: self.toolProperties.vertexStroke,
        baseVertexStroke: self.toolProperties.vertexStroke,
        strokeWidth: self.toolProperties.strokeWidth,
        radius: self.toolProperties.radius ? self.toolProperties.radius : 2,
        opacity: 1,
        selectable: false,
        locked: false,
        apprentice: false,
        counted: true,
        elevation: self.toolProperties.elevation,
        length: 0,
        rawLength: 0,
        isIsometric: self.isIsoMode,
        isoLength: 0,
        detailScale: self.toolProperties.detailScale,
        linePattern: self.toolProperties.linePattern,
        strokeDashArray: self.toolProperties.linePattern.strokeDashArray,
        baseStrokeDashArray: self.toolProperties.linePattern.strokeDashArray,
        hidden: false,
        industry: self.activeIndustry,
        layer: self.activeLayer,
        layerId: self.activeLayerId,
        styleId: self.toolProperties.id,
        version: self.annotationVersion,
        supportHover: false,
        notifyOnDelete: false

      };
      return defaults;
    },

    //standard circle with optional connections
    buildCircle: function(options, left, top, line1, line2) {
      const properties = buildProperties(options);

      if (properties.strokeWidth > 4) properties.strokeWidth = 4;

      properties.left = left;
      properties.top = top;
      properties.stroke = properties.vertexStroke;
      properties.baseVertexStroke = properties.vertexStroke;

      var circle = new fabric.Circle(properties);
      self.utils.setObjectSelectionBehavior(circle);
      return circle;
    },

    //simple circle with no connections used for search results preview
    buildCircleForReview: function(options, left, top, radius) {
      const properties = buildProperties(options);

      if (properties.strokeWidth > 4) properties.strokeWidth = 4;

      properties.left = left;
      properties.top = top;
      properties.radius = radius / 2;
      properties.stroke = properties.vertexStroke;
      properties.baseVertexStroke = properties.vertexStroke;

      var circle = new fabric.Circle(properties);
      self.utils.setObjectSelectionBehavior(circle);
      return circle;
    },

    // vertex that changes shape based on lineEnding property see object.amorphouseVertex.js
    buildAmorphousVertex: function(options, left, top, radius, line1, line2) {
      const properties = buildProperties(options);

      if (properties.strokeWidth > 4) properties.strokeWidth = 4;

      properties.left = left;
      properties.top = top;
      properties.width = 25;
      properties.height = 25;
      properties.stroke = properties.vertexStroke;
      properties.strokeDashArray = null;
      properties.baseVertexStroke = properties.vertexStroke;

      var amorphousVertex = new fabric.AmorphousVertex(properties);
      self.utils.setObjectSelectionBehavior(amorphousVertex);
      return amorphousVertex;
    },

    // vertex for polygon creation mostly deprecated
    buildPolyVertex: function(options, left, top, radius) {
      const properties = buildProperties(options);

      properties.left = left;
      properties.top = top;
      properties.radius = radius;

      var polyVertex = new fabric.PolyVertex(properties);
      return polyVertex;
    },

    // standard rectangle
    buildRectangle: function(options, top, left, width, height) {
      const properties = buildProperties(options);

      properties.top = top;
      properties.left = left;
      properties.width = width;
      properties.height = height;
      properties.stroke = properties.vertexStroke;
      properties.baseStroke = properties.vertexStroke;

      var rectangle = new fabric.Rect(properties);
      return rectangle;
    },

    // rectangle for workspace concept, can have a different scale than the drawing
    buildRectangleWorkspace: function(options, top, left, width, height) {
      const properties = buildProperties(options);

      properties.top = top;
      properties.left = left;
      properties.width = width;
      properties.height = height;
      properties.stroke = properties.vertexStroke;
      properties.baseStroke = properties.vertexStroke;
      if (self.toolProperties.label !== undefined) {
        properties.label = self.toolProperties.label;
      }

      var rectangle = new fabric.RectangleWorkspace(properties);
      return rectangle;
    },

    // standard line
    buildLine: function(options, points) {
      const properties = buildProperties(options);

      if (properties.strokeWidth > 20) properties.strokeWidth = 20;

      var line = new fabric.Line(points, properties);
      return line;
    },

    // triangle used as a vertex in arrow Line
    buildTriangle: function(options, angle, width, height) {
      const properties = buildProperties(options);

      properties.angle = angle;
      properties.width = width;
      properties.height = height;
      properties.stroke = properties.vertexStroke;
      properties.baseStroke = properties.vertexStroke;

      var triangle = new fabric.Triangle(properties);
      return triangle;
    },

    // standard polygon
    buildPolygon: function(options, left, top, points) {
      const properties = buildProperties(options);

      properties.left = left;
      properties.top = top;
      properties.stroke = properties.vertexStroke;
      properties.baseStroke = properties.vertexStroke;

      var polygon = new fabric.Polygon(points, properties);
      return polygon;
    },

    // standard sticky note with hard coded fonts (TODO make fonts configurable)
    buildStickyNote: function(options, top, left, width, height) {
      const properties = buildProperties(options);

      properties.fill = "#ffff00";
      properties.backgroundColor = "#ffff00";
      properties.baseFill = "#ffff00";
      properties.top = top;
      properties.left = left;
      properties.width = width;
      properties.height = height;
      properties.stroke = "#000000";
      properties.baseStroke = "#000000";
      properties.strokeWidth = 0;
      properties.cornerStyle = "circle";
      properties.fontSize = "18";
      properties.fontFamily = "Helvetica";
      properties.text = self.stickyNoteText;

      var sticky = new fabric.StickyNote(properties);
      return sticky;
    },

    // path group for SVGs
    buildPathGroup: function(options, objects, points) {
      const properties = buildProperties(options);

      properties.left = points.x;
      properties.top = points.y;

      var pathGroup = new fabric.Group(objects, properties);
      return pathGroup;
    },

    /**
     * Applies style and options (with highlighter specific constraints) to the given path object.
     */
    buildHighlighterPath: function(pathObj, options) {
      pathObj = self.objects.buildPath(pathObj, options);

      const color = self.utils.convertHexToRGBA(pathObj.stroke, 40);
      pathObj.stroke = color;
      pathObj.baseStroke = color;

      const width = pathObj.strokeWidth < 10 ? 10 : pathObj.strokeWidth;
      pathObj.strokeWidth = width;

      return pathObj;
    },

    /**
     * Applies style and options to the given path object.
     */
    buildPath: function(pathObj, options) {
      const bundleOptions = buildProperties(options);

      pathObj.id = bundleOptions.id;
      pathObj.groupId = bundleOptions.groupId;
      pathObj.groupType = bundleOptions.groupType;
      pathObj.layer = bundleOptions.layer;
      pathObj.industry = bundleOptions.industry;
      pathObj.userName = bundleOptions.userName;
      pathObj.userId = bundleOptions.userId;
      pathObj.jobId = bundleOptions.jobId;
      pathObj.jobName = bundleOptions.jobName;
      pathObj.stroke = bundleOptions.stroke;
      pathObj.baseStroke = bundleOptions.baseStroke;
      pathObj.strokeWidth = bundleOptions.strokeWidth;
      pathObj.linePattern = { strokeDashArray: null };

      pathObj.dirty = true;
      return pathObj;
    },

  };

  function buildProperties(options) {
    // use jquery.extend to merge options object with defaults object and create our object properties
    // we want a new object or defaults would change and that wouldn't really make it full of defaults now would it?
    // defaults are stored in a function so they won't be executed at load time and cause an error if utils hasn't loaded yet
    const properties = $.extend({}, self.objects.getDefaults(), options);
    if (properties.id === '') {
      properties.id = self.utils.generateGuid();
    }
    return properties;
  }

  return self;
})(MEPCanvas || {});
