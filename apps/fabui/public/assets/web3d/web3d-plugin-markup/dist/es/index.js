import {
  Vector3 as t,
  Object3D as e,
  Box3 as i,
  Matrix4 as n,
  Frustum as s,
  Raycaster as r,
  ShaderMaterial as a,
  NormalBlending as o,
  NoBlending as l,
  UniformsUtils as c,
  ShaderLib as h,
  Color as d,
  Vector2 as p,
  RedFormat as u,
  DoubleSide as m,
  Texture as g,
  Mesh as f,
  ConeGeometry as b,
  Euler as y,
  Float32BufferAttribute as v,
  InstancedBufferGeometry as w,
  InstancedBufferAttribute as x,
  Sphere as P,
  RGBAFormat as _,
  LinearFilter as S,
  Scene as L,
  OrthographicCamera as M,
  RenderTarget as k,
  FloatType as T,
  NearestFilter as A,
  HalfFloatType as E,
  LinearMipmapLinearFilter as C,
  Ray as D,
  Vector4 as z,
  Quaternion as H,
  Plane as O,
  UniformsLib as U,
  LineSegments as F,
  Uint8BufferAttribute as I,
  InstancedInterleavedBuffer as B,
  InterleavedBufferAttribute as j,
  MeshBasicMaterial as V,
  AlwaysDepth as N,
  SphereGeometry as R,
  Sprite as W,
  TextureLoader as G,
  SpriteMaterial as $,
  Line3 as K,
  MathUtils as Z,
  BufferGeometry as q,
  EllipseCurve as Y,
  LineBasicMaterial as X,
  Line as J,
  BufferAttribute as Q,
  Triangle as tt,
  Camera as et,
} from '../../../web3d/dist/es/index.js';
import {
  MeshBasicNodeMaterial as it,
  uniform as nt,
  wgslFn as st,
  cameraProjectionMatrix as rt,
  attribute as at,
  NodeType as ot,
  vertexIndex as lt,
  modelViewMatrix as ct,
  varying as ht,
  vec2 as dt,
} from '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
var pt = function (t, e) {
  return (
    (pt =
      Object.setPrototypeOf ||
      ({ __proto__: [] } instanceof Array &&
        function (t, e) {
          t.__proto__ = e;
        }) ||
      function (t, e) {
        for (var i in e) Object.prototype.hasOwnProperty.call(e, i) && (t[i] = e[i]);
      }),
    pt(t, e)
  );
};
function ut(t, e) {
  if ('function' != typeof e && null !== e)
    throw new TypeError('Class extends value ' + String(e) + ' is not a constructor or null');
  function i() {
    this.constructor = t;
  }
  (pt(t, e), (t.prototype = null === e ? Object.create(e) : ((i.prototype = e.prototype), new i())));
}
function mt(t, e, i, n) {
  return new (i || (i = Promise))(function (s, r) {
    function a(t) {
      try {
        l(n.next(t));
      } catch (t) {
        r(t);
      }
    }
    function o(t) {
      try {
        l(n.throw(t));
      } catch (t) {
        r(t);
      }
    }
    function l(t) {
      var e;
      t.done
        ? s(t.value)
        : ((e = t.value),
          e instanceof i
            ? e
            : new i(function (t) {
                t(e);
              })).then(a, o);
    }
    l((n = n.apply(t, e || [])).next());
  });
}
function gt(t, e) {
  var i,
    n,
    s,
    r = {
      label: 0,
      sent: function () {
        if (1 & s[0]) throw s[1];
        return s[1];
      },
      trys: [],
      ops: [],
    },
    a = Object.create(('function' == typeof Iterator ? Iterator : Object).prototype);
  return (
    (a.next = o(0)),
    (a.throw = o(1)),
    (a.return = o(2)),
    'function' == typeof Symbol &&
      (a[Symbol.iterator] = function () {
        return this;
      }),
    a
  );
  function o(o) {
    return function (l) {
      return (function (o) {
        if (i) throw new TypeError('Generator is already executing.');
        for (; a && ((a = 0), o[0] && (r = 0)), r; )
          try {
            if (
              ((i = 1),
              n &&
                (s = 2 & o[0] ? n.return : o[0] ? n.throw || ((s = n.return) && s.call(n), 0) : n.next) &&
                !(s = s.call(n, o[1])).done)
            )
              return s;
            switch (((n = 0), s && (o = [2 & o[0], s.value]), o[0])) {
              case 0:
              case 1:
                s = o;
                break;
              case 4:
                return (r.label++, { value: o[1], done: !1 });
              case 5:
                (r.label++, (n = o[1]), (o = [0]));
                continue;
              case 7:
                ((o = r.ops.pop()), r.trys.pop());
                continue;
              default:
                if (!((s = r.trys), (s = s.length > 0 && s[s.length - 1]) || (6 !== o[0] && 2 !== o[0]))) {
                  r = 0;
                  continue;
                }
                if (3 === o[0] && (!s || (o[1] > s[0] && o[1] < s[3]))) {
                  r.label = o[1];
                  break;
                }
                if (6 === o[0] && r.label < s[1]) {
                  ((r.label = s[1]), (s = o));
                  break;
                }
                if (s && r.label < s[2]) {
                  ((r.label = s[2]), r.ops.push(o));
                  break;
                }
                (s[2] && r.ops.pop(), r.trys.pop());
                continue;
            }
            o = e.call(t, r);
          } catch (t) {
            ((o = [6, t]), (n = 0));
          } finally {
            i = s = 0;
          }
        if (5 & o[0]) throw o[1];
        return { value: o[0] ? o[1] : void 0, done: !0 };
      })([o, l]);
    };
  }
}
function ft(t) {
  var e = 'function' == typeof Symbol && Symbol.iterator,
    i = e && t[e],
    n = 0;
  if (i) return i.call(t);
  if (t && 'number' == typeof t.length)
    return {
      next: function () {
        return (t && n >= t.length && (t = void 0), { value: t && t[n++], done: !t });
      },
    };
  throw new TypeError(e ? 'Object is not iterable.' : 'Symbol.iterator is not defined.');
}
function bt(t, e) {
  var i = 'function' == typeof Symbol && t[Symbol.iterator];
  if (!i) return t;
  var n,
    s,
    r = i.call(t),
    a = [];
  try {
    for (; (void 0 === e || e-- > 0) && !(n = r.next()).done; ) a.push(n.value);
  } catch (t) {
    s = { error: t };
  } finally {
    try {
      n && !n.done && (i = r.return) && i.call(r);
    } finally {
      if (s) throw s.error;
    }
  }
  return a;
}
function yt(t, e, i) {
  if (i || 2 === arguments.length)
    for (var n, s = 0, r = e.length; s < r; s++)
      (!n && s in e) || (n || (n = Array.prototype.slice.call(e, 0, s)), (n[s] = e[s]));
  return t.concat(n || Array.prototype.slice.call(e));
}
function vt(t) {
  return this instanceof vt ? ((this.v = t), this) : new vt(t);
}
function wt(t, e, i) {
  if (!Symbol.asyncIterator) throw new TypeError('Symbol.asyncIterator is not defined.');
  var n,
    s = i.apply(t, e || []),
    r = [];
  return (
    (n = Object.create(('function' == typeof AsyncIterator ? AsyncIterator : Object).prototype)),
    a('next'),
    a('throw'),
    a('return', function (t) {
      return function (e) {
        return Promise.resolve(e).then(t, c);
      };
    }),
    (n[Symbol.asyncIterator] = function () {
      return this;
    }),
    n
  );
  function a(t, e) {
    s[t] &&
      ((n[t] = function (e) {
        return new Promise(function (i, n) {
          r.push([t, e, i, n]) > 1 || o(t, e);
        });
      }),
      e && (n[t] = e(n[t])));
  }
  function o(t, e) {
    try {
      (i = s[t](e)).value instanceof vt ? Promise.resolve(i.value.v).then(l, c) : h(r[0][2], i);
    } catch (t) {
      h(r[0][3], t);
    }
    var i;
  }
  function l(t) {
    o('next', t);
  }
  function c(t) {
    o('throw', t);
  }
  function h(t, e) {
    (t(e), r.shift(), r.length && o(r[0][0], r[0][1]));
  }
}
function xt(t) {
  if (!Symbol.asyncIterator) throw new TypeError('Symbol.asyncIterator is not defined.');
  var e,
    i = t[Symbol.asyncIterator];
  return i
    ? i.call(t)
    : ((t = ft(t)),
      (e = {}),
      n('next'),
      n('throw'),
      n('return'),
      (e[Symbol.asyncIterator] = function () {
        return this;
      }),
      e);
  function n(i) {
    e[i] =
      t[i] &&
      function (e) {
        return new Promise(function (n, s) {
          (function (t, e, i, n) {
            Promise.resolve(n).then(function (e) {
              t({ value: e, done: i });
            }, e);
          })(n, s, (e = t[i](e)).done, e.value);
        });
      };
  }
}
function Pt(t) {
  return 'function' == typeof t;
}
function _t(t) {
  var e = t(function (t) {
    (Error.call(t), (t.stack = new Error().stack));
  });
  return ((e.prototype = Object.create(Error.prototype)), (e.prototype.constructor = e), e);
}
'function' == typeof SuppressedError && SuppressedError;
var St = _t(function (t) {
  return function (e) {
    (t(this),
      (this.message = e
        ? e.length +
          ' errors occurred during unsubscription:\n' +
          e
            .map(function (t, e) {
              return e + 1 + ') ' + t.toString();
            })
            .join('\n  ')
        : ''),
      (this.name = 'UnsubscriptionError'),
      (this.errors = e));
  };
});
function Lt(t, e) {
  if (t) {
    var i = t.indexOf(e);
    0 <= i && t.splice(i, 1);
  }
}
var Mt = (function () {
    function t(t) {
      ((this.initialTeardown = t), (this.closed = !1), (this._parentage = null), (this._finalizers = null));
    }
    var e;
    return (
      (t.prototype.unsubscribe = function () {
        var t, e, i, n, s;
        if (!this.closed) {
          this.closed = !0;
          var r = this._parentage;
          if (r)
            if (((this._parentage = null), Array.isArray(r)))
              try {
                for (var a = ft(r), o = a.next(); !o.done; o = a.next()) {
                  o.value.remove(this);
                }
              } catch (e) {
                t = { error: e };
              } finally {
                try {
                  o && !o.done && (e = a.return) && e.call(a);
                } finally {
                  if (t) throw t.error;
                }
              }
            else r.remove(this);
          var l = this.initialTeardown;
          if (Pt(l))
            try {
              l();
            } catch (t) {
              s = t instanceof St ? t.errors : [t];
            }
          var c = this._finalizers;
          if (c) {
            this._finalizers = null;
            try {
              for (var h = ft(c), d = h.next(); !d.done; d = h.next()) {
                var p = d.value;
                try {
                  At(p);
                } catch (t) {
                  ((s = null != s ? s : []), t instanceof St ? (s = yt(yt([], bt(s)), bt(t.errors))) : s.push(t));
                }
              }
            } catch (t) {
              i = { error: t };
            } finally {
              try {
                d && !d.done && (n = h.return) && n.call(h);
              } finally {
                if (i) throw i.error;
              }
            }
          }
          if (s) throw new St(s);
        }
      }),
      (t.prototype.add = function (e) {
        var i;
        if (e && e !== this)
          if (this.closed) At(e);
          else {
            if (e instanceof t) {
              if (e.closed || e._hasParent(this)) return;
              e._addParent(this);
            }
            (this._finalizers = null !== (i = this._finalizers) && void 0 !== i ? i : []).push(e);
          }
      }),
      (t.prototype._hasParent = function (t) {
        var e = this._parentage;
        return e === t || (Array.isArray(e) && e.includes(t));
      }),
      (t.prototype._addParent = function (t) {
        var e = this._parentage;
        this._parentage = Array.isArray(e) ? (e.push(t), e) : e ? [e, t] : t;
      }),
      (t.prototype._removeParent = function (t) {
        var e = this._parentage;
        e === t ? (this._parentage = null) : Array.isArray(e) && Lt(e, t);
      }),
      (t.prototype.remove = function (e) {
        var i = this._finalizers;
        (i && Lt(i, e), e instanceof t && e._removeParent(this));
      }),
      (t.EMPTY = (((e = new t()).closed = !0), e)),
      t
    );
  })(),
  kt = Mt.EMPTY;
function Tt(t) {
  return t instanceof Mt || (t && 'closed' in t && Pt(t.remove) && Pt(t.add) && Pt(t.unsubscribe));
}
function At(t) {
  Pt(t) ? t() : t.unsubscribe();
}
var Et = {
    onUnhandledError: null,
    onStoppedNotification: null,
    Promise: void 0,
    useDeprecatedSynchronousErrorHandling: !1,
    useDeprecatedNextContext: !1,
  },
  Ct = {
    setTimeout: function (t, e) {
      for (var i = [], n = 2; n < arguments.length; n++) i[n - 2] = arguments[n];
      var s = Ct.delegate;
      return (null == s ? void 0 : s.setTimeout)
        ? s.setTimeout.apply(s, yt([t, e], bt(i)))
        : setTimeout.apply(void 0, yt([t, e], bt(i)));
    },
    clearTimeout: function (t) {
      var e = Ct.delegate;
      return ((null == e ? void 0 : e.clearTimeout) || clearTimeout)(t);
    },
    delegate: void 0,
  };
function Dt(t) {
  Ct.setTimeout(function () {
    throw t;
  });
}
function zt() {}
function Ht(t) {
  t();
}
var Ot = (function (t) {
    function e(e) {
      var i = t.call(this) || this;
      return ((i.isStopped = !1), e ? ((i.destination = e), Tt(e) && e.add(i)) : (i.destination = Vt), i);
    }
    return (
      ut(e, t),
      (e.create = function (t, e, i) {
        return new Bt(t, e, i);
      }),
      (e.prototype.next = function (t) {
        this.isStopped || this._next(t);
      }),
      (e.prototype.error = function (t) {
        this.isStopped || ((this.isStopped = !0), this._error(t));
      }),
      (e.prototype.complete = function () {
        this.isStopped || ((this.isStopped = !0), this._complete());
      }),
      (e.prototype.unsubscribe = function () {
        this.closed || ((this.isStopped = !0), t.prototype.unsubscribe.call(this), (this.destination = null));
      }),
      (e.prototype._next = function (t) {
        this.destination.next(t);
      }),
      (e.prototype._error = function (t) {
        try {
          this.destination.error(t);
        } finally {
          this.unsubscribe();
        }
      }),
      (e.prototype._complete = function () {
        try {
          this.destination.complete();
        } finally {
          this.unsubscribe();
        }
      }),
      e
    );
  })(Mt),
  Ut = Function.prototype.bind;
function Ft(t, e) {
  return Ut.call(t, e);
}
var It = (function () {
    function t(t) {
      this.partialObserver = t;
    }
    return (
      (t.prototype.next = function (t) {
        var e = this.partialObserver;
        if (e.next)
          try {
            e.next(t);
          } catch (t) {
            jt(t);
          }
      }),
      (t.prototype.error = function (t) {
        var e = this.partialObserver;
        if (e.error)
          try {
            e.error(t);
          } catch (t) {
            jt(t);
          }
        else jt(t);
      }),
      (t.prototype.complete = function () {
        var t = this.partialObserver;
        if (t.complete)
          try {
            t.complete();
          } catch (t) {
            jt(t);
          }
      }),
      t
    );
  })(),
  Bt = (function (t) {
    function e(e, i, n) {
      var s,
        r,
        a = t.call(this) || this;
      Pt(e) || !e
        ? (s = { next: null != e ? e : void 0, error: null != i ? i : void 0, complete: null != n ? n : void 0 })
        : a && Et.useDeprecatedNextContext
          ? (((r = Object.create(e)).unsubscribe = function () {
              return a.unsubscribe();
            }),
            (s = {
              next: e.next && Ft(e.next, r),
              error: e.error && Ft(e.error, r),
              complete: e.complete && Ft(e.complete, r),
            }))
          : (s = e);
      return ((a.destination = new It(s)), a);
    }
    return (ut(e, t), e);
  })(Ot);
function jt(t) {
  Dt(t);
}
var Vt = {
    closed: !0,
    next: zt,
    error: function (t) {
      throw t;
    },
    complete: zt,
  },
  Nt = ('function' == typeof Symbol && Symbol.observable) || '@@observable';
function Rt(t) {
  return t;
}
var Wt = (function () {
  function t(t) {
    t && (this._subscribe = t);
  }
  return (
    (t.prototype.lift = function (e) {
      var i = new t();
      return ((i.source = this), (i.operator = e), i);
    }),
    (t.prototype.subscribe = function (t, e, i) {
      var n,
        s = this,
        r =
          ((n = t) && n instanceof Ot) ||
          ((function (t) {
            return t && Pt(t.next) && Pt(t.error) && Pt(t.complete);
          })(n) &&
            Tt(n))
            ? t
            : new Bt(t, e, i);
      return (
        Ht(function () {
          var t = s,
            e = t.operator,
            i = t.source;
          r.add(e ? e.call(r, i) : i ? s._subscribe(r) : s._trySubscribe(r));
        }),
        r
      );
    }),
    (t.prototype._trySubscribe = function (t) {
      try {
        return this._subscribe(t);
      } catch (e) {
        t.error(e);
      }
    }),
    (t.prototype.forEach = function (t, e) {
      var i = this;
      return new (e = Gt(e))(function (e, n) {
        var s = new Bt({
          next: function (e) {
            try {
              t(e);
            } catch (t) {
              (n(t), s.unsubscribe());
            }
          },
          error: n,
          complete: e,
        });
        i.subscribe(s);
      });
    }),
    (t.prototype._subscribe = function (t) {
      var e;
      return null === (e = this.source) || void 0 === e ? void 0 : e.subscribe(t);
    }),
    (t.prototype[Nt] = function () {
      return this;
    }),
    (t.prototype.pipe = function () {
      for (var t, e = [], i = 0; i < arguments.length; i++) e[i] = arguments[i];
      return (
        0 === (t = e).length
          ? Rt
          : 1 === t.length
            ? t[0]
            : function (e) {
                return t.reduce(function (t, e) {
                  return e(t);
                }, e);
              }
      )(this);
    }),
    (t.prototype.toPromise = function (t) {
      var e = this;
      return new (t = Gt(t))(function (t, i) {
        var n;
        e.subscribe(
          function (t) {
            return (n = t);
          },
          function (t) {
            return i(t);
          },
          function () {
            return t(n);
          }
        );
      });
    }),
    (t.create = function (e) {
      return new t(e);
    }),
    t
  );
})();
function Gt(t) {
  var e;
  return null !== (e = null != t ? t : Et.Promise) && void 0 !== e ? e : Promise;
}
function $t(t) {
  return function (e) {
    if (
      (function (t) {
        return Pt(null == t ? void 0 : t.lift);
      })(e)
    )
      return e.lift(function (e) {
        try {
          return t(e, this);
        } catch (t) {
          this.error(t);
        }
      });
    throw new TypeError('Unable to lift unknown Observable type');
  };
}
function Kt(t, e, i, n, s) {
  return new Zt(t, e, i, n, s);
}
var Zt = (function (t) {
    function e(e, i, n, s, r, a) {
      var o = t.call(this, e) || this;
      return (
        (o.onFinalize = r),
        (o.shouldUnsubscribe = a),
        (o._next = i
          ? function (t) {
              try {
                i(t);
              } catch (t) {
                e.error(t);
              }
            }
          : t.prototype._next),
        (o._error = s
          ? function (t) {
              try {
                s(t);
              } catch (t) {
                e.error(t);
              } finally {
                this.unsubscribe();
              }
            }
          : t.prototype._error),
        (o._complete = n
          ? function () {
              try {
                n();
              } catch (t) {
                e.error(t);
              } finally {
                this.unsubscribe();
              }
            }
          : t.prototype._complete),
        o
      );
    }
    return (
      ut(e, t),
      (e.prototype.unsubscribe = function () {
        var e;
        if (!this.shouldUnsubscribe || this.shouldUnsubscribe()) {
          var i = this.closed;
          (t.prototype.unsubscribe.call(this), !i && (null === (e = this.onFinalize) || void 0 === e || e.call(this)));
        }
      }),
      e
    );
  })(Ot),
  qt = _t(function (t) {
    return function () {
      (t(this), (this.name = 'ObjectUnsubscribedError'), (this.message = 'object unsubscribed'));
    };
  }),
  Yt = (function (t) {
    function e() {
      var e = t.call(this) || this;
      return (
        (e.closed = !1),
        (e.currentObservers = null),
        (e.observers = []),
        (e.isStopped = !1),
        (e.hasError = !1),
        (e.thrownError = null),
        e
      );
    }
    return (
      ut(e, t),
      (e.prototype.lift = function (t) {
        var e = new Xt(this, this);
        return ((e.operator = t), e);
      }),
      (e.prototype._throwIfClosed = function () {
        if (this.closed) throw new qt();
      }),
      (e.prototype.next = function (t) {
        var e = this;
        Ht(function () {
          var i, n;
          if ((e._throwIfClosed(), !e.isStopped)) {
            e.currentObservers || (e.currentObservers = Array.from(e.observers));
            try {
              for (var s = ft(e.currentObservers), r = s.next(); !r.done; r = s.next()) {
                r.value.next(t);
              }
            } catch (t) {
              i = { error: t };
            } finally {
              try {
                r && !r.done && (n = s.return) && n.call(s);
              } finally {
                if (i) throw i.error;
              }
            }
          }
        });
      }),
      (e.prototype.error = function (t) {
        var e = this;
        Ht(function () {
          if ((e._throwIfClosed(), !e.isStopped)) {
            ((e.hasError = e.isStopped = !0), (e.thrownError = t));
            for (var i = e.observers; i.length; ) i.shift().error(t);
          }
        });
      }),
      (e.prototype.complete = function () {
        var t = this;
        Ht(function () {
          if ((t._throwIfClosed(), !t.isStopped)) {
            t.isStopped = !0;
            for (var e = t.observers; e.length; ) e.shift().complete();
          }
        });
      }),
      (e.prototype.unsubscribe = function () {
        ((this.isStopped = this.closed = !0), (this.observers = this.currentObservers = null));
      }),
      Object.defineProperty(e.prototype, 'observed', {
        get: function () {
          var t;
          return (null === (t = this.observers) || void 0 === t ? void 0 : t.length) > 0;
        },
        enumerable: !1,
        configurable: !0,
      }),
      (e.prototype._trySubscribe = function (e) {
        return (this._throwIfClosed(), t.prototype._trySubscribe.call(this, e));
      }),
      (e.prototype._subscribe = function (t) {
        return (this._throwIfClosed(), this._checkFinalizedStatuses(t), this._innerSubscribe(t));
      }),
      (e.prototype._innerSubscribe = function (t) {
        var e = this,
          i = this,
          n = i.hasError,
          s = i.isStopped,
          r = i.observers;
        return n || s
          ? kt
          : ((this.currentObservers = null),
            r.push(t),
            new Mt(function () {
              ((e.currentObservers = null), Lt(r, t));
            }));
      }),
      (e.prototype._checkFinalizedStatuses = function (t) {
        var e = this,
          i = e.hasError,
          n = e.thrownError,
          s = e.isStopped;
        i ? t.error(n) : s && t.complete();
      }),
      (e.prototype.asObservable = function () {
        var t = new Wt();
        return ((t.source = this), t);
      }),
      (e.create = function (t, e) {
        return new Xt(t, e);
      }),
      e
    );
  })(Wt),
  Xt = (function (t) {
    function e(e, i) {
      var n = t.call(this) || this;
      return ((n.destination = e), (n.source = i), n);
    }
    return (
      ut(e, t),
      (e.prototype.next = function (t) {
        var e, i;
        null === (i = null === (e = this.destination) || void 0 === e ? void 0 : e.next) ||
          void 0 === i ||
          i.call(e, t);
      }),
      (e.prototype.error = function (t) {
        var e, i;
        null === (i = null === (e = this.destination) || void 0 === e ? void 0 : e.error) ||
          void 0 === i ||
          i.call(e, t);
      }),
      (e.prototype.complete = function () {
        var t, e;
        null === (e = null === (t = this.destination) || void 0 === t ? void 0 : t.complete) ||
          void 0 === e ||
          e.call(t);
      }),
      (e.prototype._subscribe = function (t) {
        var e, i;
        return null !== (i = null === (e = this.source) || void 0 === e ? void 0 : e.subscribe(t)) && void 0 !== i
          ? i
          : kt;
      }),
      e
    );
  })(Yt),
  Jt = (function (t) {
    function e(e) {
      var i = t.call(this) || this;
      return ((i._value = e), i);
    }
    return (
      ut(e, t),
      Object.defineProperty(e.prototype, 'value', {
        get: function () {
          return this.getValue();
        },
        enumerable: !1,
        configurable: !0,
      }),
      (e.prototype._subscribe = function (e) {
        var i = t.prototype._subscribe.call(this, e);
        return (!i.closed && e.next(this._value), i);
      }),
      (e.prototype.getValue = function () {
        var t = this,
          e = t.hasError,
          i = t.thrownError,
          n = t._value;
        if (e) throw i;
        return (this._throwIfClosed(), n);
      }),
      (e.prototype.next = function (e) {
        t.prototype.next.call(this, (this._value = e));
      }),
      e
    );
  })(Yt),
  Qt = new Wt(function (t) {
    return t.complete();
  });
function te(t) {
  return t[t.length - 1];
}
function ee(t) {
  return (e = te(t)) && Pt(e.schedule) ? t.pop() : void 0;
  var e;
}
var ie = function (t) {
  return t && 'number' == typeof t.length && 'function' != typeof t;
};
function ne(t) {
  return Pt(null == t ? void 0 : t.then);
}
function se(t) {
  return Pt(t[Nt]);
}
function re(t) {
  return Symbol.asyncIterator && Pt(null == t ? void 0 : t[Symbol.asyncIterator]);
}
function ae(t) {
  return new TypeError(
    'You provided ' +
      (null !== t && 'object' == typeof t ? 'an invalid object' : "'" + t + "'") +
      ' where a stream was expected. You can provide an Observable, Promise, ReadableStream, Array, AsyncIterable, or Iterable.'
  );
}
var oe = 'function' == typeof Symbol && Symbol.iterator ? Symbol.iterator : '@@iterator';
function le(t) {
  return Pt(null == t ? void 0 : t[oe]);
}
function ce(t) {
  return wt(this, arguments, function () {
    var e, i, n;
    return gt(this, function (s) {
      switch (s.label) {
        case 0:
          ((e = t.getReader()), (s.label = 1));
        case 1:
          (s.trys.push([1, , 9, 10]), (s.label = 2));
        case 2:
          return [4, vt(e.read())];
        case 3:
          return ((i = s.sent()), (n = i.value), i.done ? [4, vt(void 0)] : [3, 5]);
        case 4:
          return [2, s.sent()];
        case 5:
          return [4, vt(n)];
        case 6:
          return [4, s.sent()];
        case 7:
          return (s.sent(), [3, 2]);
        case 8:
          return [3, 10];
        case 9:
          return (e.releaseLock(), [7]);
        case 10:
          return [2];
      }
    });
  });
}
function he(t) {
  return Pt(null == t ? void 0 : t.getReader);
}
function de(t) {
  if (t instanceof Wt) return t;
  if (null != t) {
    if (se(t))
      return (
        (s = t),
        new Wt(function (t) {
          var e = s[Nt]();
          if (Pt(e.subscribe)) return e.subscribe(t);
          throw new TypeError('Provided object does not correctly implement Symbol.observable');
        })
      );
    if (ie(t))
      return (
        (n = t),
        new Wt(function (t) {
          for (var e = 0; e < n.length && !t.closed; e++) t.next(n[e]);
          t.complete();
        })
      );
    if (ne(t))
      return (
        (i = t),
        new Wt(function (t) {
          i.then(
            function (e) {
              t.closed || (t.next(e), t.complete());
            },
            function (e) {
              return t.error(e);
            }
          ).then(null, Dt);
        })
      );
    if (re(t)) return pe(t);
    if (le(t))
      return (
        (e = t),
        new Wt(function (t) {
          var i, n;
          try {
            for (var s = ft(e), r = s.next(); !r.done; r = s.next()) {
              var a = r.value;
              if ((t.next(a), t.closed)) return;
            }
          } catch (t) {
            i = { error: t };
          } finally {
            try {
              r && !r.done && (n = s.return) && n.call(s);
            } finally {
              if (i) throw i.error;
            }
          }
          t.complete();
        })
      );
    if (he(t)) return pe(ce(t));
  }
  var e, i, n, s;
  throw ae(t);
}
function pe(t) {
  return new Wt(function (e) {
    (function (t, e) {
      var i, n, s, r;
      return mt(this, void 0, void 0, function () {
        var a, o;
        return gt(this, function (l) {
          switch (l.label) {
            case 0:
              (l.trys.push([0, 5, 6, 11]), (i = xt(t)), (l.label = 1));
            case 1:
              return [4, i.next()];
            case 2:
              if ((n = l.sent()).done) return [3, 4];
              if (((a = n.value), e.next(a), e.closed)) return [2];
              l.label = 3;
            case 3:
              return [3, 1];
            case 4:
              return [3, 11];
            case 5:
              return ((o = l.sent()), (s = { error: o }), [3, 11]);
            case 6:
              return (l.trys.push([6, , 9, 10]), n && !n.done && (r = i.return) ? [4, r.call(i)] : [3, 8]);
            case 7:
              (l.sent(), (l.label = 8));
            case 8:
              return [3, 10];
            case 9:
              if (s) throw s.error;
              return [7];
            case 10:
              return [7];
            case 11:
              return (e.complete(), [2]);
          }
        });
      });
    })(t, e).catch(function (t) {
      return e.error(t);
    });
  });
}
function ue(t, e, i, n, s) {
  (void 0 === n && (n = 0), void 0 === s && (s = !1));
  var r = e.schedule(function () {
    (i(), s ? t.add(this.schedule(null, n)) : this.unsubscribe());
  }, n);
  if ((t.add(r), !s)) return r;
}
function me(t, e) {
  return (
    void 0 === e && (e = 0),
    $t(function (i, n) {
      i.subscribe(
        Kt(
          n,
          function (i) {
            return ue(
              n,
              t,
              function () {
                return n.next(i);
              },
              e
            );
          },
          function () {
            return ue(
              n,
              t,
              function () {
                return n.complete();
              },
              e
            );
          },
          function (i) {
            return ue(
              n,
              t,
              function () {
                return n.error(i);
              },
              e
            );
          }
        )
      );
    })
  );
}
function ge(t, e) {
  return (
    void 0 === e && (e = 0),
    $t(function (i, n) {
      n.add(
        t.schedule(function () {
          return i.subscribe(n);
        }, e)
      );
    })
  );
}
function fe(t, e) {
  if (!t) throw new Error('Iterable cannot be null');
  return new Wt(function (i) {
    ue(i, e, function () {
      var n = t[Symbol.asyncIterator]();
      ue(
        i,
        e,
        function () {
          n.next().then(function (t) {
            t.done ? i.complete() : i.next(t.value);
          });
        },
        0,
        !0
      );
    });
  });
}
function be(t, e) {
  if (null != t) {
    if (se(t))
      return (function (t, e) {
        return de(t).pipe(ge(e), me(e));
      })(t, e);
    if (ie(t))
      return (function (t, e) {
        return new Wt(function (i) {
          var n = 0;
          return e.schedule(function () {
            n === t.length ? i.complete() : (i.next(t[n++]), i.closed || this.schedule());
          });
        });
      })(t, e);
    if (ne(t))
      return (function (t, e) {
        return de(t).pipe(ge(e), me(e));
      })(t, e);
    if (re(t)) return fe(t, e);
    if (le(t))
      return (function (t, e) {
        return new Wt(function (i) {
          var n;
          return (
            ue(i, e, function () {
              ((n = t[oe]()),
                ue(
                  i,
                  e,
                  function () {
                    var t, e, s;
                    try {
                      ((e = (t = n.next()).value), (s = t.done));
                    } catch (t) {
                      return void i.error(t);
                    }
                    s ? i.complete() : i.next(e);
                  },
                  0,
                  !0
                ));
            }),
            function () {
              return Pt(null == n ? void 0 : n.return) && n.return();
            }
          );
        });
      })(t, e);
    if (he(t))
      return (function (t, e) {
        return fe(ce(t), e);
      })(t, e);
  }
  throw ae(t);
}
function ye(t, e) {
  return $t(function (i, n) {
    var s = 0;
    i.subscribe(
      Kt(n, function (i) {
        n.next(t.call(e, i, s++));
      })
    );
  });
}
function ve(t, e, i) {
  return (
    void 0 === i && (i = 1 / 0),
    Pt(e)
      ? ve(function (i, n) {
          return ye(function (t, s) {
            return e(i, t, n, s);
          })(de(t(i, n)));
        }, i)
      : ('number' == typeof e && (i = e),
        $t(function (e, n) {
          return (function (t, e, i, n, s, r, a, o) {
            var l = [],
              c = 0,
              h = 0,
              d = !1,
              p = function () {
                !d || l.length || c || e.complete();
              },
              u = function (t) {
                return c < n ? m(t) : l.push(t);
              },
              m = function (t) {
                (r && e.next(t), c++);
                var o = !1;
                de(i(t, h++)).subscribe(
                  Kt(
                    e,
                    function (t) {
                      (null == s || s(t), r ? u(t) : e.next(t));
                    },
                    function () {
                      o = !0;
                    },
                    void 0,
                    function () {
                      if (o)
                        try {
                          c--;
                          for (
                            var t = function () {
                              var t = l.shift();
                              a
                                ? ue(e, a, function () {
                                    return m(t);
                                  })
                                : m(t);
                            };
                            l.length && c < n;
                          )
                            t();
                          p();
                        } catch (t) {
                          e.error(t);
                        }
                    }
                  )
                );
              };
            return (
              t.subscribe(
                Kt(e, u, function () {
                  ((d = !0), p());
                })
              ),
              function () {
                null == o || o();
              }
            );
          })(e, n, t, i);
        }))
  );
}
function we() {
  for (var t = [], e = 0; e < arguments.length; e++) t[e] = arguments[e];
  var i = ee(t),
    n = (function (t, e) {
      return 'number' == typeof te(t) ? t.pop() : e;
    })(t, 1 / 0),
    s = t;
  return s.length
    ? 1 === s.length
      ? de(s[0])
      : (function (t) {
          return (void 0 === t && (t = 1 / 0), ve(Rt, t));
        })(n)(
          (function (t, e) {
            return e ? be(t, e) : de(t);
          })(s, i)
        )
    : Qt;
}
function xe(t, e) {
  return $t(function (i, n) {
    var s = 0;
    i.subscribe(
      Kt(n, function (i) {
        return t.call(e, i, s++) && n.next(i);
      })
    );
  });
}
function Pe(t, e) {
  return $t(function (i, n) {
    var s = null,
      r = 0,
      a = !1,
      o = function () {
        return a && !s && n.complete();
      };
    i.subscribe(
      Kt(
        n,
        function (i) {
          null == s || s.unsubscribe();
          var a = 0,
            l = r++;
          de(t(i, l)).subscribe(
            (s = Kt(
              n,
              function (t) {
                return n.next(e ? e(i, t, l, a++) : t);
              },
              function () {
                ((s = null), o());
              }
            ))
          );
        },
        function () {
          ((a = !0), o());
        }
      )
    );
  });
}
function _e(t) {
  return $t(function (e, i) {
    (de(t).subscribe(
      Kt(
        i,
        function () {
          return i.complete();
        },
        zt
      )
    ),
      !i.closed && e.subscribe(i));
  });
}
function Se(t, e, i) {
  var n = Pt(t) || e || i ? { next: t, error: e, complete: i } : t;
  return n
    ? $t(function (t, e) {
        var i;
        null === (i = n.subscribe) || void 0 === i || i.call(n);
        var s = !0;
        t.subscribe(
          Kt(
            e,
            function (t) {
              var i;
              (null === (i = n.next) || void 0 === i || i.call(n, t), e.next(t));
            },
            function () {
              var t;
              ((s = !1), null === (t = n.complete) || void 0 === t || t.call(n), e.complete());
            },
            function (t) {
              var i;
              ((s = !1), null === (i = n.error) || void 0 === i || i.call(n, t), e.error(t));
            },
            function () {
              var t, e;
              (s && (null === (t = n.unsubscribe) || void 0 === t || t.call(n)),
                null === (e = n.finalize) || void 0 === e || e.call(n));
            }
          )
        );
      })
    : Rt;
}
class Le {
  static zero = Object.freeze(new t(0, 0, 0));
  static one = Object.freeze(new t(1, 1, 1));
  static up = Object.freeze(new t(0, 0, 1));
  static down = Object.freeze(new t(0, 0, -1));
  static forward = Object.freeze(new t(0, 1, 0));
  static back = Object.freeze(new t(0, -1, 0));
  static right = Object.freeze(new t(1, 0, 0));
  static left = Object.freeze(new t(-1, 0, 0));
  static threejsUp = Object.freeze(new t(0, 1, 0));
  static threejsDown = Object.freeze(new t(0, -1, 0));
  static threejsForward = Object.freeze(new t(0, 0, 1));
  static threejsBack = Object.freeze(new t(0, 0, -1));
  static threejsCameraForward = Object.freeze(new t(0, 0, -1));
  static threejsCameraBack = Object.freeze(new t(0, 0, 1));
}
(() => {
  const e = new t(),
    i = new t();
})();
class Me {
  map = new Map();
  createKey(t, e) {
    return `${t}_${e}`;
  }
  get(t, e) {
    return this.map.get(this.createKey(t, e));
  }
  set(t, e, i) {
    this.map.set(this.createKey(t, e), i);
  }
  has(t, e) {
    return this.map.has(this.createKey(t, e));
  }
  clear() {
    this.map.clear();
  }
}
const ke = (() => {
    const t = new Me();
    return (e) => {
      t.clear();
      for (let i = 0; i < e.length / 3; ++i) {
        const n = e[3 * i],
          s = e[3 * i + 1],
          r = e[3 * i + 2];
        (t.set(n, s, i), t.set(s, r, i), t.set(r, n, i));
      }
      const i = new Uint32Array(e.length);
      for (let n = 0; n < e.length / 3; ++n) {
        const s = e[3 * n],
          r = e[3 * n + 1],
          a = e[3 * n + 2];
        ((i[3 * n] = t.has(r, s) ? t.get(r, s) : n),
          (i[3 * n + 1] = t.has(a, r) ? t.get(a, r) : n),
          (i[3 * n + 2] = t.has(s, a) ? t.get(s, a) : n));
      }
      return i;
    };
  })(),
  Te = (() => {
    const t = (t, e) => `${t[3 * e]}_${t[3 * e + 1]}_${t[3 * e + 2]}`;
    return (e, i) => {
      const n = new Map();
      for (let i = 0; i < e.length / 3; ++i) {
        const s = t(e, i);
        n.has(s) || n.set(s, i);
      }
      for (let s = 0; s < i.length; ++s) {
        const r = t(e, i[s]);
        i[s] = n.get(r);
      }
    };
  })();
class Ae {
  get modelId() {
    return this.root.name;
  }
  root = new e();
  boundingBox;
  transformCallback;
  constructor(t) {
    ((this.root.name = t), (this.boundingBox = new Jt(new i())), this.root.up.copy(Le.up));
  }
  getModelBoundingBox() {
    return this.boundingBox.value.clone().applyMatrix4(this.root.matrixWorld);
  }
  async getBoundingBox(t) {
    return this.getModelBoundingBox();
  }
  subscribeToBoundingBox(t) {
    this.boundingBox.subscribe(() => t());
  }
  subscribeToTransform(t) {
    this.transformCallback = t;
  }
  transform(t) {
    (t.decompose || (t = new n().fromArray(t.elements)),
      t.decompose(this.root.position, this.root.quaternion, this.root.scale),
      this.root.updateMatrixWorld(!0),
      this.transformCallback && this.transformCallback());
  }
  isLoading() {
    return !1;
  }
  dispose() {}
}
class Ee extends e {
  _api;
  selected;
  isEditing = !1;
  boundingBoxSubject = new Jt(new i());
  origin;
  boundingBox;
  _color;
  coloredMaterials = [];
  settingSubscriptions = new Map();
  constructor(t, e, i) {
    (super(),
      (this._api = e),
      (this.name = t),
      (this.origin = i),
      this._api.eventDispatcher.dispatch(new CustomEvent('markupadded', { detail: this })));
  }
  subscribeToSettings() {
    for (const [t, e] of this.settingSubscriptions) this._api.settingsDispatcher.subscribe(t, e);
  }
  unsubscribeFromSettings() {
    for (const [t, e] of this.settingSubscriptions) this._api.settingsDispatcher.unsubscribe(t, e);
  }
  hideLabels(t) {}
  get color() {
    return this._color;
  }
  set color(t) {
    ((this._color = t), this.applyColor(t), this.dispatchModifiedEvent());
  }
  applyColor(t) {
    for (const e of this.coloredMaterials) e.color.copy(t);
    this._api.renderingManager.redraw(!1);
  }
  updateBoundingBox() {
    (this.boundingBoxSubject.value.setFromObject(this), this.boundingBoxSubject.next(this.boundingBoxSubject.value));
  }
  dispatchModifiedEvent() {
    (this._api.eventDispatcher.dispatch(new CustomEvent('markupmodified', { detail: this })), (this.isEditing = !1));
  }
  pickPointSnapped(t, e, i) {
    t.frustum.containsPoint(e) &&
      i.push({
        snapType: 2,
        point: e.clone(),
        distance: t.ray.origin.distanceTo(e),
        distanceToRay: t.ray.distanceSqToPoint(e),
        caster: t,
        object: this,
        id: this.id,
        model: this.parent,
        pickPriority: 1,
      });
  }
  select() {
    ((this.selected = !0), this.applyColor(this._api.settingsDispatcher.settings.selectionColor));
  }
  deselect() {
    ((this.selected = !1), this.applyColor(this._color));
  }
  dispose() {
    (this.traverse((t) => {
      (t.geometry && t.geometry.dispose(), t.material && t.material.dispose());
    }),
      this._api.eventDispatcher.dispatch(new CustomEvent('markupremoved', { detail: this })),
      this.unsubscribeFromSettings());
  }
}
class Ce {
  static transformFrustum(t, e, i = new s()) {
    for (let n = 0; n < i.planes.length; n++) i.planes[n].copy(t.planes[n]).applyMatrix4(e);
    return i;
  }
  static planesIntersectBoxInternal = (() => {
    const e = new t();
    return (t, i, n) => {
      for (let s = 0, r = t.length; s < r; s++) {
        const r = t[s].normal;
        if (
          (e.set(
            r.x >= 0 !== n ? i.max.x : i.min.x,
            r.y >= 0 !== n ? i.max.y : i.min.y,
            r.z >= 0 !== n ? i.max.z : i.min.z
          ),
          t[s].distanceToPoint(e) < 0)
        )
          return !1;
      }
      return !0;
    };
  })();
  static planesIntersectBox(t, e) {
    return Ce.planesIntersectBoxInternal(t, e, !1);
  }
  static planesContainBox(t, e) {
    return Ce.planesIntersectBoxInternal(t, e, !0);
  }
  static insideNonIntersectingPlanes(t, e) {
    let i = !0;
    for (const n of e) i = i && n.distanceToPoint(t) >= 0;
    return i;
  }
}
class De extends r {
  screenPosition;
  frustum;
  snapDistance;
  constructor() {
    super();
  }
}
class ze extends a {
  isDepthPeelingMaterial = !0;
  _globalUniforms;
  origTransparent;
  origOpacity;
  get transparent() {
    return this._globalUniforms && void 0 !== this._globalUniforms.globalTransparent
      ? this._globalUniforms.globalTransparent
      : this.origTransparent;
  }
  set transparent(t) {
    this.origTransparent = t;
  }
  get opacity() {
    return this.origOpacity;
  }
  set opacity(t) {
    ((this.origOpacity = t),
      !this._globalUniforms?.globalOpacity && this.uniforms?.opacity && (this.uniforms.opacity.value = t));
  }
  updateTransparency() {
    if (this._globalUniforms) {
      this._globalUniforms.globalOpacity &&
        (this.uniforms.opacity.value = this.origOpacity * this._globalUniforms.globalOpacity.value);
      const t = this.origTransparent || void 0 !== this._globalUniforms.globalTransparent;
      ((this.uniforms.transparent.value = Number(t)), (this.blending = t ? o : l));
    }
  }
  constructor(t, e) {
    (super(t),
      (this._globalUniforms = e),
      (this.origOpacity = t.uniforms.opacity.value),
      (this.origTransparent = t.transparent),
      delete this.transparent,
      delete this.opacity);
  }
}
class He extends ze {
  isWVMaterial = !0;
  setIntersection(t) {
    ((this.clipIntersection = t), (this.needsUpdate = !0));
  }
  get color() {
    return this.uniforms.diffuse.value;
  }
  set color(t) {
    this.uniforms.diffuse.value = t;
  }
  constructor(t, e) {
    (super(t, e), (this.clipping = !0), (this.lights = !1));
  }
  clone() {
    throw new Error('Material is not cloneable');
  }
  copy(t) {
    throw new Error('Material can not be copied');
  }
}
class Oe extends He {
  get isPointsMaterial() {
    if (!this.sizeAttenuation && this.offset) {
      const t = this.uniforms.viewSize.value.y;
      this.uniforms.offset.value.copy(this.offset).multiplyScalar(window.devicePixelRatio / t);
    } else this.offset && this._parameters.map.image && this.uniforms.offset.value.copy(this.offset);
    return (
      !!this._globalUniforms.xrEnabled !== this.xrEnabled && (this.xrEnabled = !!this._globalUniforms.xrEnabled),
      this.updateTransparency(),
      !1
    );
  }
  offset;
  sizeAttenuation;
  get size() {
    return this.uniforms.size.value;
  }
  set xrEnabled(t) {
    ((this.defines.XR_ENABLED = t), (this.needsUpdate = !0));
  }
  get xrEnabled() {
    return !!this.defines.XR_ENABLED;
  }
  _parameters;
  constructor(t, e) {
    const i = Object.assign(
        c.clone(h.points.uniforms),
        {
          diffuse: { value: new d(t.color) },
          map: { type: 't', value: t.map },
          offset: { value: new p() },
          size: { value: t.size },
          opacity: { value: t.opacity ?? 1 },
          transparent: { value: t.transparent ?? !1 },
        },
        e
      ),
      n = Object.assign(
        {
          uniforms: i,
          defines: {
            USE_MAP: t.useTexture ?? !0,
            USE_POINTUV: void 0 === t.usePointUv || t.usePointUv,
            USE_SIZEBUFFER: !!t.useSizeBuffer,
            USE_ROTATIONBUFFER: !!t.useRotationBuffer,
            RED_FORMAT: !(!t.map || t.map.format !== u),
            XR_ENABLED: !!e.xrEnabled,
          },
          vertexShader:
            '\n    uniform float size;\n    uniform float pixelRatio;\n    uniform vec2 offset;\n    uniform vec2 viewSize;\n\n    attribute vec3 instancePosition;\n\n    #ifdef USE_COLOR\n        varying vec3 vColor;\n    #endif\n    #ifdef USE_POINTUV\n        attribute vec4 pointUv;\n    #else\n        vec4 pointUv = vec4(0.0, 0.0, 1.0, 1.0);\n    #endif\n    #ifdef USE_SIZEBUFFER\n        attribute vec4 pointSize;\n    #endif\n    #ifdef USE_ROTATIONBUFFER\n        attribute float rotation;\n    #endif\n    \n    varying vec2 vUv;\n\n    #include <common>\n    #include <clipping_planes_pars_vertex>\n\n    vec2 getVertexValue(vec4 pointValue, int index) {\n        if (index == 0)         return vec2(pointValue.z, pointValue.w);\n        else if (index == 1)    return vec2(pointValue.z, pointValue.y);\n        else if (index == 2)    return vec2(pointValue.x, pointValue.y);\n        else                    return vec2(pointValue.x, pointValue.w);\n    }\n    \n    mat4 getLookAtMatrix(vec3 eye, vec3 target, vec3 up) {\n        vec3 zAxis = normalize(eye - target);\n        vec3 xAxis = normalize(cross(up, zAxis));\n        vec3 yAxis = normalize(cross(zAxis, xAxis));\n        \n        return mat4(\n            vec4(xAxis, 0.0),\n            vec4(yAxis, 0.0),\n            vec4(zAxis, 0.0),\n            vec4(0.0, 0.0, 0.0, 1.0)\n        );\n    }\n\n    void main() {\n\n        /*\n         * (-1,1)   2---1  (1,1)\n         *          |  |\n         * (-1,-1)  3---0  (1,-1)\n         */\n        int localIndex = gl_VertexID % 6;\n        if (localIndex == 3) localIndex = 0;\n        if (localIndex == 4) localIndex = 2;\n        if (localIndex == 5) localIndex = 3;\n        \n        #ifdef USE_COLOR\n            vColor = color;\n        #endif\n        \n        #ifdef USE_SIZEBUFFER\n            vec2 vertexOffset = 2.0 * getVertexValue(pointSize, localIndex);\n            vertexOffset = vec2(vertexOffset.x, -vertexOffset.y);\n        #else\n            vec2 vertexOffset = position.xy * size;\n        #endif\n\n        #ifdef USE_ROTATIONBUFFER\n            vec2 rot = vec2(cos(rotation), sin(rotation));\n            mat2 rotationMatrix = mat2(rot.x, -rot.y, rot.y, rot.x);\n            vertexOffset = rotationMatrix * vertexOffset;\n        #endif\n\n        #ifndef XR_ENABLED\n            vec4 mvPosition = modelViewMatrix * vec4(instancePosition, 1.0);\n            vec4 pointPos = projectionMatrix * mvPosition;\n        \n            #ifdef USE_SIZEATTENUATION\n                vertexOffset *= vec2(viewSize.y / viewSize.x, 1.0) * projectionMatrix[1][1];\n            #else\n                vertexOffset *= pixelRatio / viewSize;\n                pointPos /= pointPos.w;\n        \n                // Make screen position pixel perfect\n                vec2 screenPos = 0.5 * (pointPos.xy + 1.0) * viewSize;\n                // Round to the nearest pixel center\n                screenPos = round(screenPos);\n                // Convert back to clip space\n                pointPos.xy = (screenPos / viewSize) * 2.0 - 1.0;\n            #endif\n\n            pointPos.xy += offset * pointPos.w + vertexOffset;\n            gl_Position = pointPos;\n        #else\n            /**\n             * In XR, screen space is perceived differently. It makes more sense to define billboards as positioned and\n             * oriented in world-space, but facing the camera while respecting the up direction (no roll).\n             */\n\n            vec4 instanceWorldPosition = modelMatrix * vec4(instancePosition, 1.0);\n            instanceWorldPosition /= instanceWorldPosition.w;\n    \n            #ifdef USE_SIZEATTENUATION\n                // Vertex offset is already in world space, no need to do anything further.\n            #else\n                float fov = atan(1.0 / projectionMatrix[1][1]) * 2.0;\n                float r = distance(instanceWorldPosition.xyz, cameraPosition);\n                vec2 viewRatio = vertexOffset / viewSize;\n                vec2 worldOffsetSize = fov * r * viewRatio;\n    \n                // Find the world-space billboard size that will yield our desired screen-space size:\n                vertexOffset = 0.5 * worldOffsetSize * pixelRatio * vec2(viewSize.x / viewSize.y, 1.0);\n            #endif\n\n            mat4 lookAtMatrix = getLookAtMatrix(cameraPosition, instanceWorldPosition.xyz, vec3(0.0, 0.0, 1.0));\n            vec4 worldOffset = lookAtMatrix * vec4(vertexOffset.x, vertexOffset.y, 0.0, 1.0);\n            vec4 vertexWorldPos = instanceWorldPosition + vec4(worldOffset.xyz, 0.0);\n            vec4 vertexPos = projectionMatrix * viewMatrix * vertexWorldPos;\n            vertexPos /= vertexPos.w;\n            \n            gl_Position = vertexPos;\n        #endif\n        \n        vUv = getVertexValue(pointUv, localIndex);\n        vUv = vec2(vUv.x, 1.0 - vUv.y); // Correction\n\n        #include <clipping_planes_vertex>\n    }\n',
          fragmentShader:
            '\n    #include <clipping_planes_pars_fragment>\n    #include <depth_peeling_pars_fragment>\n\n    uniform vec3 diffuse;\n    uniform float opacity;\n    uniform sampler2D map;\n\n    #ifdef USE_COLOR\n        varying vec3 vColor;\n    #endif\n    \n    varying vec2 vUv;\n    \n    void main() {\n        #include <clipping_planes_fragment>\n        #include <depth_peeling_fragment>\n\n        vec4 diffuseColor = vec4(diffuse, opacity);\n        #ifdef USE_COLOR\n            diffuseColor.rgb *= vColor;\n        #endif\n        \n        #ifdef USE_MAP\n            vec4 mapTexel = texture2D(map, vUv);\n            #ifdef RED_FORMAT\n                mapTexel = vec4(vec3(1.0), mapTexel.r);\n            #endif\n            diffuseColor *= mapTexel;\n        #endif\n        \n        if (diffuseColor.a <= 0.0)\n            discard; // better selection effect\n\n        gl_FragColor = diffuseColor;\n    }\n',
        },
        t
      );
    (delete n.color,
      delete n.map,
      delete n.size,
      delete n.sizeAttenuation,
      delete n.useTexture,
      delete n.usePointUv,
      delete n.useSizeBuffer,
      delete n.useRotationBuffer,
      delete n.offset,
      delete n.flipY,
      super(n, e),
      (this._parameters = t),
      (this.offset = t.offset),
      (this.sizeAttenuation = t.sizeAttenuation),
      (this.alphaTest = 0.001),
      (this.side = m));
  }
  clone() {
    const t = new Oe(this._parameters, this._globalUniforms);
    return ((t.sizeAttenuation = this.sizeAttenuation), t);
  }
}
class Ue extends it {
  isWeb3DNodeMaterial = !0;
  uniforms = {};
  constructor(t) {
    super(t);
  }
  addUniform(t, e, i) {
    (e instanceof g && (i = 'texture'), (this.uniforms[t] = nt(e, i).label(t)));
  }
  getUniformsList() {
    return [...Object.values(this.uniforms)];
  }
}
class Fe extends Ue {
  offset;
  useSizeBuffer;
  usePointUv;
  redFormat;
  _parameters;
  _globalUniforms;
  constructor(t, e) {
    const i = Object.assign({}, t);
    (delete i.color,
      delete i.map,
      delete i.size,
      delete i.sizeAttenuation,
      delete i.usePointUv,
      delete i.useSizeBuffer,
      delete i.useRotationBuffer,
      delete i.offset,
      delete i.flipY,
      super(i),
      (this._parameters = t),
      (this._globalUniforms = e),
      (this.offset = t.offset),
      (this.useSizeBuffer = !!t.useSizeBuffer),
      (this.usePointUv = void 0 === t.usePointUv || t.usePointUv),
      (this.redFormat = !(!t.map || t.map.format !== u)),
      (this.alphaTest = 0.001),
      (this.side = m),
      this.addUniform('map', t.map, 'texture'),
      this.addUniform('sizeAttenuation', +t.sizeAttenuation || 0),
      this.addUniform('diffuse', new d(t.color)),
      this.addUniform('size', t.size || 0),
      this.addUniform('opacity', t.opacity ?? 1),
      this.addUniform('viewSize', e.viewSize.value),
      this.addUniform('pixelRatio', e.pixelRatio.value));
    const n = st(this.getVertexShader(), [...this.getUniformsList(), rt]),
      s = {
        position: at('position', ot.VECTOR3),
        instancePosition: at('instancePosition', ot.VECTOR3),
        pointSize: at('pointSize', ot.VECTOR4),
        pointUv: at('pointUv', ot.VECTOR4),
        vertexIndex: lt,
        modelViewMatrix: ct,
      };
    this.vertexNode = n(s);
    const r = st(this.getFragmentShader(), this.getUniformsList());
    ((this.colorNode = r({ vUv: ht(dt(), 'vUv') })), (this.side = m));
  }
  get sizeAttenuation() {
    return 1 === this.uniforms.sizeAttenuation.value;
  }
  set sizeAttenuation(t) {
    this.uniforms.sizeAttenuation.value = +t;
  }
  clone() {
    const t = new Fe(this._parameters, this._globalUniforms);
    return ((t.sizeAttenuation = this.sizeAttenuation), t);
  }
  getVertexShader() {
    return `\n            fn mainPosition(\n                position: vec3<f32>,\n                instancePosition: vec3<f32>,\n                ${this.useSizeBuffer ? 'pointSize: vec4<f32>,' : ''}\n                ${this.usePointUv ? 'pointUv: vec4<f32>,' : ''}\n                vertexIndex: u32,\n                modelViewMatrix: mat4x4<f32>\n            ) -> vec4<f32> {\n                var U = object;\n                \n                 /*\n                 * (-1,1)   2---1  (1,1)\n                 *          |  |\n                 * (-1,-1)  3---0  (1,-1)\n                 */\n                var localIndex = vertexIndex % 6;\n                if (localIndex == 3) { localIndex = 0; }\n                if (localIndex == 4) { localIndex = 2; }\n                if (localIndex == 5) { localIndex = 3; }\n                \n                var mvPosition: vec4<f32> = modelViewMatrix * vec4(instancePosition, 1);\n                var pointPos: vec4<f32> = render.cameraProjectionMatrix * mvPosition;\n                \n                var vertexOffset: vec2<f32>;\n                ${this.useSizeBuffer ? 'vertexOffset = 2 * getVertexValue(pointSize, localIndex);\n                    vertexOffset.y = -vertexOffset.y;' : 'vertexOffset = position.xy * U.size;'}\n                \n                if (U.sizeAttenuation == 1) {\n                    vertexOffset *= vec2(U.viewSize.y / U.viewSize.x, 1) * render.cameraProjectionMatrix[1][1] / pointPos.w;\n                } else {\n                    vertexOffset *= U.pixelRatio / U.viewSize;\n                }\n                \n                pointPos /= pointPos.w;\n                \n                ${this.usePointUv ? '' : 'var pointUv = vec4<f32>(0, 0, 1, 1);'}\n                varyings.vUv = getVertexValue(pointUv, localIndex);\n                    \n                return pointPos + vec4<f32>(vertexOffset, 0, 0);\n            }\n            \n            fn getVertexValue(pointValue: vec4<f32>, index: u32) -> vec2<f32> {\n                switch index {\n                    case 0: { return vec2(pointValue.z, pointValue.w); }\n                    case 1: { return vec2(pointValue.z, pointValue.y); }\n                    case 2: { return vec2(pointValue.x, pointValue.y); }\n                    default: { return vec2(pointValue.x, pointValue.w); }\n                }\n            }\n        `;
  }
  getFragmentShader() {
    return `\n            fn mainColor(vUv: vec2<f32>) -> vec4<f32> {\n                var U = object;\n                var diffuseColor = vec4<f32>(U.diffuse, U.opacity);\n                var mapTexel = textureSample(map, map_sampler, vUv);\n                ${this.redFormat ? 'mapTexel = vec4<f32>(1, 1, 1, mapTexel.r);' : ''}\n                diffuseColor *= mapTexel;\n                if (diffuseColor.a <= 0) { discard; } // better selection effect\n                return diffuseColor;\n            }\n        `;
  }
}
const Ie = {
  mm: { inMillimeters: 1, symbol: 'mm' },
  cm: { inMillimeters: 10, symbol: 'cm' },
  m: { inMillimeters: 1e3, symbol: 'm' },
  km: { inMillimeters: 1e6, symbol: 'km' },
  ft: { inMillimeters: 304.8, symbol: 'ft' },
  in: { inMillimeters: 25.4, symbol: 'in' },
  yd: { inMillimeters: 914.4, symbol: 'yd' },
  mi: { inMillimeters: 1609344, symbol: 'mi' },
  custom: { inMillimeters: 1e3, symbol: 'm' },
};
function Be(t, e, i = 2) {
  const n = Ie[e];
  return `${(function (t, e) {
    const i = Math.pow(10, e);
    return Math.round(t * i) / i;
  })(t / n.inMillimeters, i)} ${n.symbol}`;
}
const je = (t, e) => (i) => Be(1e3 * i, t, e),
  Ve = new t(),
  Ne = new t();
function Re(t, e, i, n) {
  const s = new f(t, e);
  return (
    (function (t, e, i) {
      t.renderOrder = 1;
      let n;
      (t.traverse((t) => {
        t instanceof f && (n = t);
      }),
        (n.onBeforeRender = () => {
          let n = e.camera.getProjectionCompensatingScale(
            t.getWorldPosition(Ve).distanceTo(e.camera.getWorldPosition(Ne))
          );
          (i && (n = i(n)), t.scale.set(n, n, n), t.updateMatrixWorld(!0));
        }));
    })(s, i, n),
    s
  );
}
function We(t) {
  const e = new b(t / 3, t, 10);
  return (e.applyMatrix4(new n().makeRotationFromEuler(new y(-Math.PI / 2, 0, 0)).setPosition(0, 0, t / 2)), e);
}
function Ge(t) {
  const e = new d().copySRGBToLinear(t);
  return 0.299 * e.r + 0.587 * e.g + 0.114 * e.b;
}
const $e = new v([1, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, -1, -1, 0], 3),
  Ke = new t(),
  Ze = new i();
class qe extends w {
  isMeshPointGeometry = !0;
  constructor() {
    (super(), this.init());
  }
  init() {
    this.setAttribute('position', $e);
  }
  get instancePositionAttribute() {
    return this.getAttribute('instancePosition');
  }
  setPositions(t, e) {
    (this.hasAttribute('instancePosition') && this.clear(),
      this.setInstancedAttribute(new x(t, 3, !1, 1), 'instancePosition', e),
      (this.instanceCount = t.length / 3));
  }
  setPointUv(t, e) {
    this.setInstancedAttribute(new x(t, 4, !1, 1), 'pointUv', e);
  }
  setPointSizes(t, e) {
    this.setInstancedAttribute(new x(t, 4, !1, 1), 'pointSize', e);
  }
  setColors(t, e) {
    this.setInstancedAttribute(new x(t, 3, !0, 1), 'color', e);
  }
  setRotations(t, e) {
    this.setInstancedAttribute(new x(t, 1, !1, 1), 'rotation', e);
  }
  clear() {
    (this.deleteAttribute('instancePosition'),
      this.deleteAttribute('pointUv'),
      this.deleteAttribute('pointSize'),
      this.deleteAttribute('color'),
      this.deleteAttribute('rotation'),
      this.deleteAttribute('position'),
      this.dispose(),
      this.init());
  }
  setInstancedAttribute(t, e, i) {
    ((t.name = e), i && (t.onUploadCallback = i), this.setAttribute(e, t));
  }
  addGroup(t, e, i) {
    this.groups.push({ start: 0, count: 1 / 0, instanceOffset: t, instanceCount: e, materialIndex: i });
  }
  getNonInstancedGroups() {
    return this.groups.map((t) => ({
      start: t.instanceOffset,
      count: t.instanceCount,
      materialIndex: t.materialIndex,
    }));
  }
  applyMatrix4(t) {
    return (
      this.instancePositionAttribute.applyMatrix4(t),
      this.boundingBox && this.computeBoundingBox(),
      this.boundingSphere && this.computeBoundingSphere(),
      this
    );
  }
  computeBoundingBox() {
    this.boundingBox || (this.boundingBox = new i());
    const t = this.instancePositionAttribute;
    t ? this.boundingBox.setFromArray(t.array) : this.boundingBox.makeEmpty();
  }
  computeBoundingSphere() {
    this.boundingSphere || (this.boundingSphere = new P());
    const t = this.instancePositionAttribute;
    if (t) {
      const e = this.boundingSphere.center;
      (Ze.setFromArray(t.array), Ze.getCenter(e));
      let i = 0;
      for (let n = 0, s = t.array.length; n < s; n += 3)
        (Ke.fromArray(t.array, n), (i = Math.max(i, e.distanceToSquared(Ke))));
      this.boundingSphere.radius = Math.sqrt(i);
    }
  }
}
var Ye, Xe;
(!(function (t) {
  ((t[(t.None = 0)] = 'None'),
    (t[(t.Top = 1)] = 'Top'),
    (t[(t.Bottom = 2)] = 'Bottom'),
    (t[(t.Left = 4)] = 'Left'),
    (t[(t.Right = 8)] = 'Right'),
    (t[(t.All = 15)] = 'All'));
})(Ye || (Ye = {})),
  (function (t) {
    ((t[(t.TEXT = 0)] = 'TEXT'), (t[(t.RECTANGLE = 1)] = 'RECTANGLE'), (t[(t.IMAGE = 2)] = 'IMAGE'));
  })(Xe || (Xe = {})));
class Je {
  lineSpace = 1.2;
  scaleByPixelRatio = !0;
  static ATLAS_MARGIN = 4;
  measurementContext = document.createElement('canvas').getContext('2d');
  get pixelRatio() {
    return this.scaleByPixelRatio ? devicePixelRatio : 1;
  }
  calculateSize(t) {
    const e = t.text.split(/\r?\n/);
    this.measurementContext.font = this.getFontString(t);
    const i = this.measurementContext.measureText(t.text),
      n = t.margin || 0,
      s = this.getLineHeight(t),
      r = i.actualBoundingBoxAscent,
      a = r + i.actualBoundingBoxDescent,
      o = s * (e.length - 1) + a + 2 * n;
    let l = 0;
    for (const t of e) {
      const e = this.measurementContext.measureText(t).width;
      e > l && (l = e);
    }
    return ((l += 2 * n), { width: l, height: o, bbAscent: r });
  }
  getFontString(t) {
    const e = t.size * this.pixelRatio;
    return `${t.weight || ''} ${e}${t.sizeUnit || 'px'} ${t.font}`;
  }
  getLineHeight(t) {
    let e = t.size;
    return (
      ('em' !== t.sizeUnit && 'rem' !== t.sizeUnit) ||
        (e *= parseInt(getComputedStyle(document.documentElement).fontSize)),
      e * this.lineSpace * this.pixelRatio
    );
  }
  static draw(t, e) {
    if (e.type === Xe.RECTANGLE) this.drawBorders(t, e);
    else if (e.type === Xe.TEXT) this.drawText(t, e);
    else {
      if (e.type !== Xe.IMAGE) throw new Error('Unknown draw command type');
      this.drawImage(t, e);
    }
  }
  static drawBorders(t, e) {
    (e.backgroundColor && ((t.fillStyle = e.backgroundColor), t.fillRect(e.x, e.y, e.width, e.height)),
      e.borderMask &&
        e.borderColor &&
        ((t.strokeStyle = e.borderColor),
        (t.lineWidth = e.borderWidth || 1),
        t.beginPath(),
        t.moveTo(e.x, e.y),
        e.borderMask & Ye.Top && t.lineTo(e.x + e.width, e.y),
        t.moveTo(e.x, e.y + e.height),
        e.borderMask & Ye.Bottom && t.lineTo(e.x + e.width, e.y + e.height),
        t.moveTo(e.x, e.y),
        e.borderMask & Ye.Left && t.lineTo(e.x, e.y + e.height),
        t.moveTo(e.x + e.width, e.y),
        e.borderMask & Ye.Right && t.lineTo(e.x + e.width, e.y + e.height),
        t.stroke()));
  }
  static drawText(t, e) {
    ((t.fillStyle = e.color || '#ffffff'),
      (t.font = e.fontString),
      e.outlineWidth &&
        e.outlineColor &&
        ((t.strokeStyle = e.outlineColor), (t.lineWidth = e.outlineWidth), t.strokeText(e.text, e.x, e.y)),
      t.fillText(e.text, e.x, e.y));
  }
  static drawImage(t, e) {
    t.drawImage(e.image, e.x, e.y);
  }
}
class Qe extends Je {
  isWebgpu;
  textures = { atlases: [], samples: [] };
  constructor(t) {
    (super(), (this.isWebgpu = t));
  }
  generateTextTexture(t = !0) {
    const e = { atlasIndex: this.textures.atlases.length, offsetX: 0, offsetY: 0, width: 0, height: 0 },
      i = document.createElement('canvas'),
      n = { texture: this.createTextTexture(i, t), canvas: i, size: 0 };
    return (this.textures.atlases.push(n), this.textures.samples.push(e), e);
  }
  updateTextTexture(t, e, i = !0) {
    const { width: n, height: s, bbAscent: r } = this.calculateSize(e),
      a = this.getLineHeight(e),
      o = e.margin || 0,
      l = e.text.split(/\r?\n/),
      c = new Array();
    (e.backgroundColor || e.borderColor) &&
      c.push({
        type: Xe.RECTANGLE,
        x: 1,
        y: 1,
        width: n,
        height: s,
        margin: o,
        backgroundColor: e.backgroundColor,
        borderColor: e.borderColor,
        borderWidth: e.borderWidth,
        borderMask: e.borderMask,
      });
    for (let t = 0; t < l.length; ++t)
      c.push({
        type: Xe.TEXT,
        fontString: this.getFontString(e),
        text: l[t],
        x: o + 1,
        y: r + t * a + o + 1,
        color: e.color,
        outlineColor: e.outlineColor,
        outlineWidth: e.outlineWidth,
      });
    const h = this.textures.samples[t];
    ((h.width = n + 2), (h.height = s + 2));
    const d = this.textures.atlases[t],
      p = h.width + Je.ATLAS_MARGIN,
      u = h.height + Je.ATLAS_MARGIN,
      m = d.canvas;
    (p > m.width || u > m.height) &&
      ((m.width = 1 + ~~(1.3 * p)),
      (m.height = 1 + ~~(1.3 * u)),
      (d.size = Math.max(m.width, m.height)),
      d.texture.dispose(),
      (d.texture = this.createTextTexture(m, i)));
    const g = m.getContext('2d');
    g.clearRect(0, 0, m.width, m.height);
    for (const t of c) Je.draw(g, t);
    d.texture.needsUpdate = !0;
  }
  getAtlasTexture(t) {
    return this.textures.atlases[t].texture;
  }
  disposeOfText(t) {
    const e = this.textures.atlases[t];
    e &&
      (e.texture.dispose(), e.canvas && ti(e.canvas), delete this.textures.atlases[t], delete this.textures.samples[t]);
  }
  dispose() {
    for (const t of this.textures.samples) t && this.disposeOfText(t.atlasIndex);
  }
  createTextTexture(t, e) {
    const i = new g(t);
    return (
      (i.needsUpdate = !0),
      (i.format = e ? u : _),
      (i.minFilter = S),
      (i.magFilter = S),
      (i.generateMipmaps = !1),
      (i.premultiplyAlpha = !0),
      this.isWebgpu && (i.flipY = !1),
      i
    );
  }
}
const ti = (t) => {
  ((t.width = 0), (t.height = 0), t.remove());
};
(() => {
  const e = new t();
})();
const ei = new r();
function ii(t, e, i, n = new D()) {
  return (ei.setFromCamera(ni(t, e), i), n.copy(ei.ray));
}
function ni(t, e, i = new p()) {
  const n = e.getBoundingClientRect();
  return ((i.x = ((t.x - n.left) / e.clientWidth) * 2 - 1), (i.y = (-(t.y - n.top) / e.clientHeight) * 2 + 1), i);
}
const si = (() => {
  const e = new t();
  return (t, i, n, s) => {
    if ((e.copy(t).applyMatrix4(i.matrixWorldInverse), !(e.z > 0)))
      return (e.applyMatrix4(i.projectionMatrix), (e.x = ((e.x + 1) * n) / 2), (e.y = ((1 - e.y) * s) / 2), e);
  };
})();
class ri extends f {
  _camera;
  _container;
  sphere = new P();
  point = new t();
  useBillboardPicking = !1;
  constructor(t, e, i, n) {
    (super(t, e), (this._camera = i), (this._container = n));
  }
  raycast(t, e) {
    const i = this.geometry,
      n = this.matrixWorld;
    if (
      !this.useBillboardPicking &&
      (null === i.boundingSphere && i.computeBoundingSphere(),
      this.sphere.copy(i.boundingSphere),
      this.sphere.applyMatrix4(n),
      (this.sphere.radius += this._getSnapWorldRadiusAndOffset(
        this.sphere.center.distanceTo(t.ray.origin),
        t.snapDistance
      ).radius),
      !1 === t.ray.intersectsSphere(this.sphere))
    )
      return;
    const s = this.geometry.attributes.instancePosition,
      r = (i) => {
        (this.point.fromArray(s.array, 3 * i).applyMatrix4(n),
          this.useBillboardPicking ? this._raycastBillboard(i, t, e) : this._raycastPoint(this.point, i, t, e));
      };
    if (this.geometry.groups && this.geometry.groups.length > 0)
      for (const t of this.geometry.groups) for (let e = t.instanceOffset; e < t.instanceCount; e++) r(e);
    else for (let t = 0; t < s.count; t++) r(t);
  }
  _getSnapWorldRadiusAndOffset(t, e) {
    const i = Array.isArray(this.material) ? this.material[0] : this.material;
    if (i.sizeAttenuation) return { radius: i.size, verticalOffset: i.offset?.y };
    {
      const n = this._camera.getViewWorldSize(t) / this._container.clientWidth;
      return { radius: n * (i.size + (e || 0)), verticalOffset: n * (i.offset?.y || 0) };
    }
  }
  _raycastPoint(e, i, n, s) {
    const r = e.distanceTo(n.ray.origin),
      { radius: a, verticalOffset: o } = this._getSnapWorldRadiusAndOffset(r, n.snapDistance),
      l = 0 != o ? new t(e.x, e.y, e.z + o) : e,
      c = n.ray.distanceSqToPoint(l);
    c < a * a &&
      s.push({ distance: r, distanceToRay: Math.sqrt(c), point: e.clone(), index: i, face: null, object: this });
  }
  _raycastBillboard = (() => {
    const e = new t(),
      i = new z(),
      n = new p(),
      s = new p(),
      r = new t();
    return (t, a, o) => {
      if (!a.screenPosition) return;
      const l = this.geometry.attributes.instancePosition,
        c = this.geometry.attributes.pointSize,
        h = Array.isArray(this.material) ? this.material[0] : this.material;
      (e.fromArray(l.array, 3 * t).applyMatrix4(this.matrixWorld),
        c ? i.fromArray(c.array, 4 * t) : i.set(-1, -1, 1, 1).multiplyScalar(0.5 * h.size));
      if (
        (h.sizeAttenuation ? this.getAttenuatedScreenRect(e, i, n, s) : this.getNonAttenuatedScreenRect(e, i, n, s)) &&
        n.x <= a.screenPosition.x &&
        a.screenPosition.x <= s.x &&
        n.y <= a.screenPosition.y &&
        a.screenPosition.y <= s.y
      ) {
        const i = e.distanceTo(this._camera.getWorldPosition(r));
        o.push({
          distance: i,
          distanceToRay: 0,
          point: a.ray.origin.clone().addScaledVector(a.ray.direction, i),
          index: t,
          face: null,
          object: this,
        });
      }
    };
  })();
  getNonAttenuatedScreenRect(t, e, i, n) {
    const s = si(t, this._camera, this._container.clientWidth, this._container.clientHeight);
    return !!s && (i.set(s.x + e.x, s.y + e.y), n.set(s.x + e.z, s.y + e.w), !0);
  }
  getAttenuatedScreenRect = (() => {
    const e = new t(),
      i = new t(),
      n = new t(),
      s = new t(),
      r = new H();
    return (t, a, o, l) => {
      (this._camera.getWorldQuaternion(r),
        n.copy(Le.right).applyQuaternion(r),
        s.copy(Le.threejsUp).applyQuaternion(r));
      const c = this._container.clientWidth,
        h = this._container.clientHeight;
      e.copy(t)
        .addScaledVector(n, 2 * a.x)
        .addScaledVector(s, 2 * -a.y);
      const d = si(e, this._camera, c, h);
      if (!d) return !1;
      (o.set(d.x, d.y),
        i
          .copy(t)
          .addScaledVector(n, 2 * a.z)
          .addScaledVector(s, 2 * -a.w));
      const p = si(i, this._camera, c, h);
      return !!p && (l.set(p.x, p.y), !0);
    };
  })();
}
class ai extends e {
  _api;
  generator;
  sample;
  alignment = new p();
  offset = new p();
  text = '';
  textResolutionRatio = 1;
  color = '#000000';
  backgroundColor;
  borderColor;
  borderMask = Ye.None;
  outlineWidth;
  outlineColor;
  margin = 3;
  fontSize = 1;
  fontSizeUnit = 'rem';
  font = '"Open Sans", sans-serif';
  fontWeight = 'bold';
  labelObject;
  material;
  geom;
  constructor(t, e) {
    (super(),
      (this._api = t),
      (this.generator = e),
      (this.generator.scaleByPixelRatio = !1),
      (this.geom = new qe()),
      this.geom.setPositions(new Float32Array(3)),
      this.geom.setPointUv(new Float32Array(4)),
      this.geom.setPointSizes(new Float32Array(4)),
      (this.geom.groups = void 0));
    const i = {
      sizeAttenuation: !1,
      depthTest: !1,
      transparent: !0,
      usePointUv: !0,
      useSizeBuffer: !0,
      clippingPlanes: this._api.renderingManager.clippingPlanes,
    };
    ((this.material = this._api.renderingManager.isWebgpu()
      ? new Fe(i, this._api.renderingManager.uniforms)
      : new Oe(i, this._api.renderingManager.uniforms)),
      (this.labelObject = new ri(this.geom, this.material, this._api.camera, this._api.container)),
      (this.labelObject.useBillboardPicking = !0),
      this.add(this.labelObject),
      (this.sample = this.generator.generateTextTexture(!1)));
  }
  updateTexture() {
    this.generator.updateTextTexture(
      this.sample.atlasIndex,
      {
        text: this.text,
        font: this.font,
        size: this.fontSize * this.textResolutionRatio,
        sizeUnit: this.fontSizeUnit,
        weight: this.fontWeight,
        margin: this.margin * this.textResolutionRatio,
        color: this.color,
        backgroundColor: this.backgroundColor,
        borderColor: this.borderColor,
        borderWidth: this.textResolutionRatio,
        borderMask: this.borderMask,
        outlineWidth: this.outlineWidth * this.textResolutionRatio,
        outlineColor: this.outlineColor,
      },
      !1
    );
    const t = this.generator.getAtlasTexture(this.sample.atlasIndex);
    (this.material.uniforms.map.value !== t && (this.material.uniforms.map.value = t), this.updateAttributes());
  }
  updateAttributes() {
    const t = this.material.uniforms.map.value;
    (t &&
      (this.geom
        .getAttribute('pointUv')
        .array.set([
          this.sample.offsetX / t.image.width,
          this.sample.offsetY / t.image.height,
          (this.sample.offsetX + this.sample.width) / t.image.width,
          (this.sample.offsetY + this.sample.height) / t.image.height,
        ]),
      (this.geom.getAttribute('pointUv').needsUpdate = !0)),
      this.geom
        .getAttribute('pointSize')
        .array.set([
          this.width * (-0.5 + this.alignment.x) + this.offset.x,
          this.height * (-0.5 + this.alignment.y) + this.offset.y,
          this.width * (0.5 + this.alignment.x) + this.offset.x,
          this.height * (0.5 + this.alignment.y) + this.offset.y,
        ]),
      (this.geom.getAttribute('pointSize').needsUpdate = !0));
  }
  get width() {
    return this.sample.width / this.textResolutionRatio;
  }
  get height() {
    return this.sample.height / this.textResolutionRatio;
  }
  getScreenRect = (() => {
    const e = new t();
    return (t) => {
      (this.getWorldPosition(e), this._api.camera.updateMatrixWorld());
      const i = si(e, this._api.camera, this._api.container.clientWidth, this._api.container.clientHeight);
      return (
        !!i &&
        ((t.left = i.x + this.width * (-0.5 + this.alignment.x) + this.offset.x),
        (t.right = i.x + this.width * (0.5 + this.alignment.x) + this.offset.x),
        (t.top = i.y + this.height * (-0.5 + this.alignment.y) + this.offset.y),
        (t.bottom = i.y + this.height * (0.5 + this.alignment.y) + this.offset.y),
        !0)
      );
    };
  })();
  dispose() {
    (this.generator.disposeOfText(this.sample.atlasIndex), this.material.dispose(), this.geom.dispose(), this.clear());
  }
}
class oi extends ai {
  _unformattedValue;
  _formatter;
  static RenderingLayer = 10;
  get value() {
    return this._unformattedValue;
  }
  constructor(t, e) {
    const i = new Qe(e.renderingManager.isWebgpu());
    (super(e, i),
      this.labelObject.layers.set(oi.RenderingLayer),
      (this.textResolutionRatio = 2),
      (this.visible = !1),
      'custom' === t.lengthUnit
        ? (this._formatter = t.customLengthFormatter)
        : (this._formatter = je(t.lengthUnit, t.decimals)));
  }
  updateText(t) {
    ('custom' === t.lengthUnit
      ? (this._formatter = t.customLengthFormatter)
      : (this._formatter = je(t.lengthUnit, t.decimals)),
      (this.text = this._formatter(this._unformattedValue)));
  }
  dispose() {
    (super.dispose(), this.generator.dispose());
  }
}
class li extends Ae {
  _api;
  static get ModelId() {
    return 'markup';
  }
  isSelectable = !0;
  intersectTarget = [];
  constructor(t) {
    (super(li.ModelId), (this._api = t));
  }
  _setSelection(t) {
    this._clearSelection();
    for (const e of t) this.root.getObjectById(e).select();
  }
  _clearSelection() {
    this.root.children.forEach((t) => t.deselect());
  }
  async areaPick(t, e) {
    if (!Ce.planesIntersectBox(t.frustum.planes, this.getModelBoundingBox())) return null;
    const i = [];
    return (
      this.root.children.forEach((n) => {
        e
          ? Ce.planesContainBox(t.frustum.planes, n.boundingBoxSubject.value) && i.push(n)
          : Ce.planesIntersectBox(t.frustum.planes, n.boundingBoxSubject.value) && i.push(n);
      }),
      0 === i.length
        ? null
        : Promise.resolve({ model: this, object: i[0], id: i[0].id, childrenIds: i.map((t) => t.id), caster: t })
    );
  }
  async pick(t) {
    const e = this.root.children.filter((t) => t instanceof Ee && !t.isEditing && t.visible),
      i = t.layers.mask;
    t.layers.set(oi.RenderingLayer);
    let n = this.intersect(e, t);
    if (
      ((t.layers.mask = i), n || (t.frustum.intersectsBox(this.getModelBoundingBox()) && (n = this.intersect(e, t))), n)
    ) {
      const e = this.findMarkup(n.object),
        i = { caster: t, model: this, object: e, id: e.id, pickPriority: 1 };
      return Object.assign(i, n);
    }
  }
  intersect(t, e) {
    const i = e
        .intersectObjects(t, !0, this.intersectTarget)
        .filter((t) => t.object.visible && t.object.parent.visible),
      n = i.find((t) => t.object.userData.isMovable) || i[0];
    return ((this.intersectTarget.length = 0), n);
  }
  async pickSnapped(t, e) {
    if (!t.frustum.intersectsBox(this.boundingBox.value)) return;
    const i = new Array();
    for (const n of this.root.children) n instanceof Ee && !n.isEditing && n.pickSnapped(t, e, i);
    return (i.forEach((t) => (t.model = this)), i);
  }
  findMarkup(t) {
    for (; t; ) {
      if (t instanceof Ee) return t;
      t = t.parent;
    }
  }
  async getBoundingBox(t) {
    if (t) {
      const e = new i(),
        n = new i(),
        s = new i();
      for (const i of t) {
        const t = this.root.getObjectById(i);
        (t.boundingBox ? s.union(n.copy(t.boundingBox).applyMatrix4(t.matrixWorld)) : s.setFromObject(t), e.union(s));
      }
      return e;
    }
    return super.getModelBoundingBox();
  }
  add(t) {
    (t.boundingBoxSubject.subscribe(() => this.updateBoundingBox()), this.root.add(t));
  }
  updateBoundingBox() {
    (this.boundingBox.value.makeEmpty(),
      this.root.children.forEach((t) => {
        this.boundingBox.value.union(t.boundingBoxSubject.value);
      }),
      this.boundingBox.value.expandByScalar(1.1),
      this.boundingBox.next(this.boundingBox.value));
  }
  set visible(t) {
    this.root.visible = t;
    for (const e of this.root.children) e.hideLabels(!t);
    this._api.renderingManager.redraw(!1);
  }
  get visible() {
    return this.root.visible;
  }
}
const ci = (t) => (e) =>
  (function (t, e) {
    return !e || (t.mouseButton === e.button && !t.isTouch) || (t.touchCount === e.touchCount && t.isTouch);
  })(e, t);
const hi = (t, e) =>
    we(
      t.pointerUp$.pipe(xe((t) => t.mouseButton === e.button || (t.touchCount !== e.touchCount && t.isTouch))),
      t.pointerMove$.pipe(
        xe((t) => (!t.isTouch && !t.anyMouseButtonDown) || (t.isTouch && t.touchCount !== e.touchCount))
      )
    ),
  di = (t) => !(!t || !t.intersection),
  pi = (t, e) => async (i) => ((i.intersection = await t.pick(new p(i.x, i.y), e)), i);
function ui(t) {
  return t.intersection && t.intersection.object && t.intersection.object.userData.isMovable;
}
const mi = (t) => (
    !t.intersection ||
      (t.intersection.object && !t.intersection.object.userData.isMovable) ||
      (t.intersection = void 0),
    t
  ),
  gi = (t, e, i) => {
    const n = e;
    n.userData.isMovable = !0;
    let s = !1,
      r = !1;
    const a = (t) => {
        s && ((t.origin = n), i.dragging(t));
      },
      o = (e) => {
        s &&
          ((e.origin = n),
          (i.origin = void 0),
          i.dragEnd(e),
          (s = !1),
          r && t.eventDispatcher.dragEnd(void 0),
          (r = !1));
      },
      l = { button: 0, touchCount: 1 };
    return (
      t.inputHandler.pointerDown$
        .pipe(
          xe(ci(l)),
          ve(pi(t.inputHandler.picker)),
          xe((t) => ui(t) && i.selected && t.intersection.object === n),
          Se((e) => {
            ((e.origin = n), i.dragStart(e), r || t.eventDispatcher.dragStart(void 0), (r = !0), (s = !0));
          }),
          Pe(() =>
            we(
              t.inputHandler.pointerMove$.pipe(ve(pi(t.inputHandler.picker)), _e(hi(t.inputHandler, l)), ye(mi), Se(a)),
              t.inputHandler.pointerUp$.pipe(Se(o))
            )
          )
        )
        .subscribe(),
      n
    );
  },
  fi = (e, i, n, s) => {
    const r = i;
    r.userData.isMovable = !0;
    let a = !1,
      o = !1;
    const l = !!s;
    s = s || new O();
    const c = new D(),
      h = new t(),
      d = (t) => (ii(t, e.container, e.camera, c), c.intersectPlane(s, h), (t.intersection = { point: h }), t),
      p = (t) => {
        a && ((t.origin = r), n.dragging(t));
      },
      u = (t) => {
        a &&
          ((t.origin = r),
          (n.origin = void 0),
          n.dragEnd(t),
          (a = !1),
          o && e.eventDispatcher.dragEnd(void 0),
          (o = !1));
      },
      m = { button: 0, touchCount: 1 };
    return (
      e.inputHandler.pointerDown$
        .pipe(
          xe(ci(m)),
          ve(pi(e.inputHandler.picker)),
          xe((t) => ui(t) && n.selected && t.intersection.object === r),
          Se((t) => {
            if (t.intersection.object === r) {
              if (((t.origin = r), !l)) {
                const e = t.intersection.caster.ray.direction.clone().negate();
                s.setFromNormalAndCoplanarPoint(e, t.intersection.point);
              }
              (n.dragStart(t), o || e.eventDispatcher.dragStart(void 0), (o = !0), (a = !0));
            }
          }),
          Pe(() =>
            we(
              e.inputHandler.pointerMove$.pipe(_e(hi(e.inputHandler, m)), ye(d), Se(p)),
              e.inputHandler.pointerUp$.pipe(ye(d), Se(u))
            )
          )
        )
        .subscribe(),
      r
    );
  };
((U.line = {
  worldUnits: { value: 1 },
  linewidth: { value: 1 },
  resolution: { value: new p(1, 1) },
  dashOffset: { value: 0 },
  dashScale: { value: 1 },
  dashSize: { value: 1 },
  gapSize: { value: 1 },
}),
  (h.line = {
    uniforms: c.merge([U.common, U.fog, U.line]),
    vertexShader:
      "\n\t\t#include <common>\n\t\t#include <color_pars_vertex>\n\t\t#include <fog_pars_vertex>\n\t\t#include <logdepthbuf_pars_vertex>\n\t\t#include <clipping_planes_pars_vertex>\n\n\t\tuniform float linewidth;\n\t\tuniform vec2 resolution;\n\n\t\tattribute vec3 instanceStart;\n\t\tattribute vec3 instanceEnd;\n\n\t\tattribute vec3 instanceColorStart;\n\t\tattribute vec3 instanceColorEnd;\n\n\t\t#ifdef WORLD_UNITS\n\n\t\t\tvarying vec4 worldPos;\n\t\t\tvarying vec3 worldStart;\n\t\t\tvarying vec3 worldEnd;\n\n\t\t\t#ifdef USE_DASH\n\n\t\t\t\tvarying vec2 vUv;\n\n\t\t\t#endif\n\n\t\t#else\n\n\t\t\tvarying vec2 vUv;\n\n\t\t#endif\n\n\t\t#ifdef USE_DASH\n\n\t\t\tuniform float dashScale;\n\t\t\tattribute float instanceDistanceStart;\n\t\t\tattribute float instanceDistanceEnd;\n\t\t\tvarying float vLineDistance;\n\n\t\t#endif\n\n\t\tvoid trimSegment( const in vec4 start, inout vec4 end ) {\n\n\t\t\t// trim end segment so it terminates between the camera plane and the near plane\n\n\t\t\t// conservative estimate of the near plane\n\t\t\tfloat a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column\n\t\t\tfloat b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column\n\t\t\tfloat nearEstimate = - 0.5 * b / a;\n\n\t\t\tfloat alpha = ( nearEstimate - start.z ) / ( end.z - start.z );\n\n\t\t\tend.xyz = mix( start.xyz, end.xyz, alpha );\n\n\t\t}\n\n\t\tvoid main() {\n\n\t\t\t#ifdef USE_COLOR\n\n\t\t\t\tvColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;\n\n\t\t\t#endif\n\n\t\t\t#ifdef USE_DASH\n\n\t\t\t\tvLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;\n\t\t\t\tvUv = uv;\n\n\t\t\t#endif\n\n\t\t\tfloat aspect = resolution.x / resolution.y;\n\n\t\t\t// camera space\n\t\t\tvec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );\n\t\t\tvec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );\n\n\t\t\t#ifdef WORLD_UNITS\n\n\t\t\t\tworldStart = start.xyz;\n\t\t\t\tworldEnd = end.xyz;\n\n\t\t\t#else\n\n\t\t\t\tvUv = uv;\n\n\t\t\t#endif\n\n\t\t\t// special case for perspective projection, and segments that terminate either in, or behind, the camera plane\n\t\t\t// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space\n\t\t\t// but we need to perform ndc-space calculations in the shader, so we must address this issue directly\n\t\t\t// perhaps there is a more elegant solution -- WestLangley\n\n\t\t\tbool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column\n\n\t\t\tif ( perspective ) {\n\n\t\t\t\tif ( start.z < 0.0 && end.z >= 0.0 ) {\n\n\t\t\t\t\ttrimSegment( start, end );\n\n\t\t\t\t} else if ( end.z < 0.0 && start.z >= 0.0 ) {\n\n\t\t\t\t\ttrimSegment( end, start );\n\n\t\t\t\t}\n\n\t\t\t}\n\n\t\t\t// clip space\n\t\t\tvec4 clipStart = projectionMatrix * start;\n\t\t\tvec4 clipEnd = projectionMatrix * end;\n\n\t\t\t// ndc space\n\t\t\tvec3 ndcStart = clipStart.xyz / clipStart.w;\n\t\t\tvec3 ndcEnd = clipEnd.xyz / clipEnd.w;\n\n\t\t\t// direction\n\t\t\tvec2 dir = ndcEnd.xy - ndcStart.xy;\n\n\t\t\t// account for clip-space aspect ratio\n\t\t\tdir.x *= aspect;\n\t\t\tdir = normalize( dir );\n\n\t\t\t#ifdef WORLD_UNITS\n\n\t\t\t\tvec3 worldDir = normalize( end.xyz - start.xyz );\n\t\t\t\tvec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );\n\t\t\t\tvec3 worldUp = normalize( cross( worldDir, tmpFwd ) );\n\t\t\t\tvec3 worldFwd = cross( worldDir, worldUp );\n\t\t\t\tworldPos = position.y < 0.5 ? start: end;\n\n\t\t\t\t// height offset\n\t\t\t\tfloat hw = linewidth * 0.5;\n\t\t\t\tworldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;\n\n\t\t\t\t// don't extend the line if we're rendering dashes because we\n\t\t\t\t// won't be rendering the endcaps\n\t\t\t\t#ifndef USE_DASH\n\n\t\t\t\t\t// cap extension\n\t\t\t\t\tworldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;\n\n\t\t\t\t\t// add width to the box\n\t\t\t\t\tworldPos.xyz += worldFwd * hw;\n\n\t\t\t\t\t// endcaps\n\t\t\t\t\tif ( position.y > 1.0 || position.y < 0.0 ) {\n\n\t\t\t\t\t\tworldPos.xyz -= worldFwd * 2.0 * hw;\n\n\t\t\t\t\t}\n\n\t\t\t\t#endif\n\n\t\t\t\t// project the worldpos\n\t\t\t\tvec4 clip = projectionMatrix * worldPos;\n\n\t\t\t\t// shift the depth of the projected points so the line\n\t\t\t\t// segments overlap neatly\n\t\t\t\tvec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;\n\t\t\t\tclip.z = clipPose.z * clip.w;\n\n\t\t\t#else\n\n\t\t\t\tvec2 offset = vec2( dir.y, - dir.x );\n\t\t\t\t// undo aspect ratio adjustment\n\t\t\t\tdir.x /= aspect;\n\t\t\t\toffset.x /= aspect;\n\n\t\t\t\t// sign flip\n\t\t\t\tif ( position.x < 0.0 ) offset *= - 1.0;\n\n\t\t\t\t// endcaps\n\t\t\t\tif ( position.y < 0.0 ) {\n\n\t\t\t\t\toffset += - dir;\n\n\t\t\t\t} else if ( position.y > 1.0 ) {\n\n\t\t\t\t\toffset += dir;\n\n\t\t\t\t}\n\n\t\t\t\t// adjust for linewidth\n\t\t\t\toffset *= linewidth;\n\n\t\t\t\t// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...\n\t\t\t\toffset /= resolution.y;\n\n\t\t\t\t// select end\n\t\t\t\tvec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;\n\n\t\t\t\t// back to clip space\n\t\t\t\toffset *= clip.w;\n\n\t\t\t\tclip.xy += offset;\n\n\t\t\t#endif\n\n\t\t\tgl_Position = clip;\n\n\t\t\tvec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation\n\n\t\t\t#include <logdepthbuf_vertex>\n\t\t\t#include <clipping_planes_vertex>\n\t\t\t#include <fog_vertex>\n\n\t\t}\n\t\t",
    fragmentShader:
      '\n\t\tuniform vec3 diffuse;\n\t\tuniform float opacity;\n\t\tuniform float linewidth;\n\n\t\t#ifdef USE_DASH\n\n\t\t\tuniform float dashOffset;\n\t\t\tuniform float dashSize;\n\t\t\tuniform float gapSize;\n\n\t\t#endif\n\n\t\tvarying float vLineDistance;\n\n\t\t#ifdef WORLD_UNITS\n\n\t\t\tvarying vec4 worldPos;\n\t\t\tvarying vec3 worldStart;\n\t\t\tvarying vec3 worldEnd;\n\n\t\t\t#ifdef USE_DASH\n\n\t\t\t\tvarying vec2 vUv;\n\n\t\t\t#endif\n\n\t\t#else\n\n\t\t\tvarying vec2 vUv;\n\n\t\t#endif\n\n\t\t#include <common>\n\t\t#include <color_pars_fragment>\n\t\t#include <fog_pars_fragment>\n\t\t#include <logdepthbuf_pars_fragment>\n\t\t#include <clipping_planes_pars_fragment>\n\n\t\tvec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {\n\n\t\t\tfloat mua;\n\t\t\tfloat mub;\n\n\t\t\tvec3 p13 = p1 - p3;\n\t\t\tvec3 p43 = p4 - p3;\n\n\t\t\tvec3 p21 = p2 - p1;\n\n\t\t\tfloat d1343 = dot( p13, p43 );\n\t\t\tfloat d4321 = dot( p43, p21 );\n\t\t\tfloat d1321 = dot( p13, p21 );\n\t\t\tfloat d4343 = dot( p43, p43 );\n\t\t\tfloat d2121 = dot( p21, p21 );\n\n\t\t\tfloat denom = d2121 * d4343 - d4321 * d4321;\n\n\t\t\tfloat numer = d1343 * d4321 - d1321 * d4343;\n\n\t\t\tmua = numer / denom;\n\t\t\tmua = clamp( mua, 0.0, 1.0 );\n\t\t\tmub = ( d1343 + d4321 * ( mua ) ) / d4343;\n\t\t\tmub = clamp( mub, 0.0, 1.0 );\n\n\t\t\treturn vec2( mua, mub );\n\n\t\t}\n\n\t\tvoid main() {\n\n\t\t\tfloat alpha = opacity;\n\t\t\tvec4 diffuseColor = vec4( diffuse, alpha );\n\n\t\t\t#include <clipping_planes_fragment>\n\n\t\t\t#ifdef USE_DASH\n\n\t\t\t\tif ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps\n\n\t\t\t\tif ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX\n\n\t\t\t#endif\n\n\t\t\t#ifdef WORLD_UNITS\n\n\t\t\t\t// Find the closest points on the view ray and the line segment\n\t\t\t\tvec3 rayEnd = normalize( worldPos.xyz ) * 1e5;\n\t\t\t\tvec3 lineDir = worldEnd - worldStart;\n\t\t\t\tvec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );\n\n\t\t\t\tvec3 p1 = worldStart + lineDir * params.x;\n\t\t\t\tvec3 p2 = rayEnd * params.y;\n\t\t\t\tvec3 delta = p1 - p2;\n\t\t\t\tfloat len = length( delta );\n\t\t\t\tfloat norm = len / linewidth;\n\n\t\t\t\t#ifndef USE_DASH\n\n\t\t\t\t\t#ifdef USE_ALPHA_TO_COVERAGE\n\n\t\t\t\t\t\tfloat dnorm = fwidth( norm );\n\t\t\t\t\t\talpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );\n\n\t\t\t\t\t#else\n\n\t\t\t\t\t\tif ( norm > 0.5 ) {\n\n\t\t\t\t\t\t\tdiscard;\n\n\t\t\t\t\t\t}\n\n\t\t\t\t\t#endif\n\n\t\t\t\t#endif\n\n\t\t\t#else\n\n\t\t\t\t#ifdef USE_ALPHA_TO_COVERAGE\n\n\t\t\t\t\t// artifacts appear on some hardware if a derivative is taken within a conditional\n\t\t\t\t\tfloat a = vUv.x;\n\t\t\t\t\tfloat b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;\n\t\t\t\t\tfloat len2 = a * a + b * b;\n\t\t\t\t\tfloat dlen = fwidth( len2 );\n\n\t\t\t\t\tif ( abs( vUv.y ) > 1.0 ) {\n\n\t\t\t\t\t\talpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );\n\n\t\t\t\t\t}\n\n\t\t\t\t#else\n\n\t\t\t\t\tif ( abs( vUv.y ) > 1.0 ) {\n\n\t\t\t\t\t\tfloat a = vUv.x;\n\t\t\t\t\t\tfloat b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;\n\t\t\t\t\t\tfloat len2 = a * a + b * b;\n\n\t\t\t\t\t\tif ( len2 > 1.0 ) discard;\n\n\t\t\t\t\t}\n\n\t\t\t\t#endif\n\n\t\t\t#endif\n\n\t\t\t#include <logdepthbuf_fragment>\n\t\t\t#include <color_fragment>\n\n\t\t\tgl_FragColor = vec4( diffuseColor.rgb, alpha );\n\n\t\t\t#include <tonemapping_fragment>\n\t\t\t#include <colorspace_fragment>\n\t\t\t#include <fog_fragment>\n\t\t\t#include <premultiplied_alpha_fragment>\n\n\t\t}\n\t\t',
  }));
class bi extends a {
  constructor(t) {
    (super({
      type: 'LineMaterial',
      uniforms: c.clone(h.line.uniforms),
      vertexShader: h.line.vertexShader,
      fragmentShader: h.line.fragmentShader,
      clipping: !0,
    }),
      (this.isLineMaterial = !0),
      this.setValues(t));
  }
  get color() {
    return this.uniforms.diffuse.value;
  }
  set color(t) {
    this.uniforms.diffuse.value = t;
  }
  get worldUnits() {
    return 'WORLD_UNITS' in this.defines;
  }
  set worldUnits(t) {
    !0 === t ? (this.defines.WORLD_UNITS = '') : delete this.defines.WORLD_UNITS;
  }
  get linewidth() {
    return this.uniforms.linewidth.value;
  }
  set linewidth(t) {
    this.uniforms.linewidth && (this.uniforms.linewidth.value = t);
  }
  get dashed() {
    return 'USE_DASH' in this.defines;
  }
  set dashed(t) {
    ((!0 === t) !== this.dashed && (this.needsUpdate = !0),
      !0 === t ? (this.defines.USE_DASH = '') : delete this.defines.USE_DASH);
  }
  get dashScale() {
    return this.uniforms.dashScale.value;
  }
  set dashScale(t) {
    this.uniforms.dashScale.value = t;
  }
  get dashSize() {
    return this.uniforms.dashSize.value;
  }
  set dashSize(t) {
    this.uniforms.dashSize.value = t;
  }
  get dashOffset() {
    return this.uniforms.dashOffset.value;
  }
  set dashOffset(t) {
    this.uniforms.dashOffset.value = t;
  }
  get gapSize() {
    return this.uniforms.gapSize.value;
  }
  set gapSize(t) {
    this.uniforms.gapSize.value = t;
  }
  get opacity() {
    return this.uniforms.opacity.value;
  }
  set opacity(t) {
    this.uniforms && (this.uniforms.opacity.value = t);
  }
  get resolution() {
    return this.uniforms.resolution.value;
  }
  set resolution(t) {
    this.uniforms.resolution.value.copy(t);
  }
  get alphaToCoverage() {
    return 'USE_ALPHA_TO_COVERAGE' in this.defines;
  }
  set alphaToCoverage(t) {
    this.defines &&
      ((!0 === t) !== this.alphaToCoverage && (this.needsUpdate = !0),
      !0 === t ? (this.defines.USE_ALPHA_TO_COVERAGE = '') : delete this.defines.USE_ALPHA_TO_COVERAGE);
  }
}
class yi extends He {
  isLineMaterial = !0;
  get isLineBasicMaterial() {
    return (this.updateTransparency(), !1);
  }
  _parameters;
  constructor(t, e) {
    (super(
      {
        uniforms: c.merge([
          U.common,
          {
            diffuse: { value: new d(t.color) },
            opacity: { value: t.opacity ?? 1 },
            transparent: { value: t.transparent ?? !1 },
            linewidth: { value: 1 },
            resolution: { value: new p(1, 1) },
            dashes: { value: void 0 },
            totalDashLength: { value: void 0 },
          },
        ]),
        defines: {
          OUT_NORMAL_EDGE_BUFFER: !!t.outputNormalEdgeBuffer,
          NUM_DASHES: 0,
          DASH_WORLD_UNITS: !0,
          WIDTH_WORLD_UNITS: !1,
        },
        transparent: t.transparent ?? !1,
        vertexShader:
          "\n\t\t#include <common>\n\t\t#include <color_pars_vertex>\n\t\t#include <clipping_planes_pars_vertex>\n\t\tuniform float linewidth;\n\t\tuniform vec2 resolution;\n\t\tattribute vec3 instanceStart;\n\t\tattribute vec3 instanceEnd;\n        #ifdef USE_COLOR\n\t\t    attribute vec3 instanceColorStart;\n\t\t    attribute vec3 instanceColorEnd;\n        #endif\n        #ifdef VISIBILITY_ATTRIBUTE\n            attribute float visibilityMask;\n        #endif\n\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\tvarying vec4 worldPos;\n\t\t\tvarying vec3 worldStart;\n\t\t\tvarying vec3 worldEnd;\n            #if NUM_DASHES > 1\n\t\t\t\tvarying vec2 vUv;\n                attribute float instanceDistanceStart;\n                attribute float instanceDistanceEnd;\n                varying float vLineDistance;\n\t\t\t#endif\n\t\t#else\n            varying vec2 vUv;\n            #if NUM_DASHES > 1\n                #ifndef DASH_WORLD_UNITS\n                    out vec4 segStartPos;\n                    out vec4 vertexPos;\n                #else\n                    attribute float instanceDistanceStart;\n                    attribute float instanceDistanceEnd;\n                    varying float vLineDistance;\n                #endif\n            #endif\n\t\t#endif\n\t\tvoid trimSegment( const in vec4 start, inout vec4 end ) {\n\t\t\t// trim end segment so it terminates between the camera plane and the near plane\n\t\t\t// conservative estimate of the near plane\n\t\t\tfloat a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column\n\t\t\tfloat b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column\n\t\t\tfloat nearEstimate = - 0.5 * b / a;\n\t\t\tfloat alpha = ( nearEstimate - start.z ) / ( end.z - start.z );\n\t\t\tend.xyz = mix( start.xyz, end.xyz, alpha );\n\t\t}\n\t\tvoid main() {\n            #ifdef VISIBILITY_ATTRIBUTE\n                if (visibilityMask == 0.0) {\n                    gl_Position = vec4(0,0,1,1); // Cull segment\n                    return;\n                }\n            #endif\n            #ifdef USE_COLOR\n\t\t\t\tvColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;\n\t\t\t#endif\n            #if NUM_DASHES > 1\n                vUv = uv;\n                #ifdef WIDTH_WORLD_UNITS \n\t\t\t\t    vLineDistance = ( position.y < 0.5 ) ? instanceDistanceStart : instanceDistanceEnd;\n                #else\n                     #ifdef DASH_WORLD_UNITS\n                         vLineDistance = ( position.y < 0.5 ) ? instanceDistanceStart : instanceDistanceEnd;\n                     #endif\n                #endif\n            #endif\n\t\t\tfloat aspect = resolution.x / resolution.y;\n\t\t\t// camera space\n\t\t\tvec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );\n\t\t\tvec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );\n\t\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\t\tworldStart = start.xyz;\n\t\t\t\tworldEnd = end.xyz;\n\t\t\t#else\n\t\t\t\tvUv = uv;\n\t\t\t#endif\n\t\t\t// special case for perspective projection, and segments that terminate either in, or behind, the camera plane\n\t\t\t// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space\n\t\t\t// but we need to perform ndc-space calculations in the shader, so we must address this issue directly\n\t\t\t// perhaps there is a more elegant solution -- WestLangley\n\t\t\tbool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column\n\t\t\tif ( perspective ) {\n\t\t\t\tif ( start.z < 0.0 && end.z >= 0.0 ) {\n\t\t\t\t\ttrimSegment( start, end );\n\t\t\t\t} else if ( end.z < 0.0 && start.z >= 0.0 ) {\n\t\t\t\t\ttrimSegment( end, start );\n\t\t\t\t}\n\t\t\t}\n\t\t\t// clip space\n\t\t\tvec4 clipStart = projectionMatrix * start;\n\t\t\tvec4 clipEnd = projectionMatrix * end;\n\n            #if !defined(DASH_WORLD_UNITS) && !defined(WIDTH_WORLD_UNITS)\n               clipStart = projectionMatrix * end;\n               clipEnd = projectionMatrix * start;\n            #endif\n\t\t\t// ndc space\n\t\t\tvec3 ndcStart = clipStart.xyz / clipStart.w;\n\t\t\tvec3 ndcEnd = clipEnd.xyz / clipEnd.w;\n\t\t\t// direction\n\t\t\tvec2 dir = ndcEnd.xy - ndcStart.xy;\n\t\t\t// account for clip-space aspect ratio\n\t\t\tdir.x *= aspect;\n\t\t\tdir = normalize( dir );\n\t\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\t\t// get the offset direction as perpendicular to the view vector\n\t\t\t\tvec3 worldDir = normalize( end.xyz - start.xyz );\n\t\t\t\tvec3 offset;\n\t\t\t\tif ( position.y < 0.5 ) {\n\t\t\t\t\toffset = normalize( cross( start.xyz, worldDir ) );\n\t\t\t\t} else {\n\t\t\t\t\toffset = normalize( cross( end.xyz, worldDir ) );\n\t\t\t\t}\n\t\t\t\t// sign flip\n\t\t\t\tif ( position.x < 0.0 ) offset *= - 1.0;\n\t\t\t\tfloat forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );\n\t\t\t\t// don't extend the line if we're rendering dashes because we\n\t\t\t\t// won't be rendering the endcaps\n\t\t\t\t#if NUM_DASHES < 2\n\t\t\t\t\t// extend the line bounds to encompass  endcaps\n\t\t\t\t\tstart.xyz += - worldDir * linewidth * 0.5;\n\t\t\t\t\tend.xyz += worldDir * linewidth * 0.5;\n\t\t\t\t\t// shift the position of the quad so it hugs the forward edge of the line\n\t\t\t\t\toffset.xy -= dir * forwardOffset;\n\t\t\t\t\toffset.z += 0.5;\n\t\t\t\t#endif\n\t\t\t\t// endcaps\n\t\t\t\tif ( position.y > 1.0 || position.y < 0.0 ) {\n\t\t\t\t\toffset.xy += dir * 2.0 * forwardOffset;\n\t\t\t\t}\n\t\t\t\t// adjust for linewidth\n\t\t\t\toffset *= linewidth * 0.5;\n\t\t\t\t// set the world position\n\t\t\t\tworldPos = ( position.y < 0.5 ) ? start : end;\n\t\t\t\tworldPos.xyz += offset;\n\t\t\t\t// project the worldpos\n\t\t\t\tvec4 clip = projectionMatrix * worldPos;\n\t\t\t\t// shift the depth of the projected points so the line\n\t\t\t\t// segements overlap neatly\n\t\t\t\tvec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;\n\t\t\t\tclip.z = clipPose.z * clip.w;\n\t\t\t#else\n\t\t\t\tvec2 offset = vec2( dir.y, - dir.x );\n\t\t\t\t// undo aspect ratio adjustment\n\t\t\t\tdir.x /= aspect;\n\t\t\t\toffset.x /= aspect;\n\t\t\t\t// sign flip\n\t\t\t\tif ( position.x < 0.0 ) offset *= - 1.0;\n\t\t\t\t// endcaps\n\t\t\t\tif ( position.y < 0.0 ) {\n\t\t\t\t\toffset.xy += - dir;\n\t\t\t\t} else if ( position.y > 1.0 ) {\n\t\t\t\t\toffset.xy += dir;\n\t\t\t\t}\n\t\t\t\t// adjust for linewidth\n\t\t\t\toffset *= linewidth;\n\t\t\t\t// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...\n\t\t\t\toffset /= resolution.y;\n\t\t\t\t// select end\n\t\t\t\tvec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;\n\t\t\t\t// back to clip space\n\t\t\t\toffset *= clip.w;\n\t\t\t\tclip.xy += offset.xy;\n\n                #ifndef DASH_WORLD_UNITS\n                    vec4 clip_screen_units = ( position.y < 0.5 ) ? clipStart : clipEnd;\n                    offset /= 3.0;\n                    clip_screen_units.xy += offset.xy;\n                #endif\n                #if NUM_DASHES > 1 && !defined(DASH_WORLD_UNITS)\n                    segStartPos = clipEnd;\n                    vertexPos = clip_screen_units;\n                #endif\n\t\t\t#endif\n\t\t\tgl_Position = clip;\n\t\t\tvec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation\n\t\t\t#include <clipping_planes_vertex>\n\t\t}\n",
        fragmentShader:
          '\n\t\tuniform vec3 diffuse;\n\t\tuniform float opacity;\n\t\tuniform float linewidth;\n        uniform vec2 resolution;\n        varying float vLineDistance;\n\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\tvarying vec4 worldPos;\n\t\t\tvarying vec3 worldStart;\n\t\t\tvarying vec3 worldEnd;\n            #if NUM_DASHES > 1\n\t\t\t\tvarying vec2 vUv;\n\t\t\t#endif\n\t\t#else\n\t\t\tvarying vec2 vUv;\n            #if NUM_DASHES > 1 && !defined(DASH_WORLD_UNITS)\n                in vec4 segStartPos;\n                in vec4 vertexPos;\n            #endif\n\t\t#endif\n\t\t#include <common>\n\t\t#include <color_pars_fragment>\n\t\t#include <clipping_planes_pars_fragment>\n        \n\t\tvec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {\n\t\t\tfloat mua;\n\t\t\tfloat mub;\n\t\t\tvec3 p13 = p1 - p3;\n\t\t\tvec3 p43 = p4 - p3;\n\t\t\tvec3 p21 = p2 - p1;\n\t\t\tfloat d1343 = dot( p13, p43 );\n\t\t\tfloat d4321 = dot( p43, p21 );\n\t\t\tfloat d1321 = dot( p13, p21 );\n\t\t\tfloat d4343 = dot( p43, p43 );\n\t\t\tfloat d2121 = dot( p21, p21 );\n\t\t\tfloat denom = d2121 * d4343 - d4321 * d4321;\n\t\t\tfloat numer = d1343 * d4321 - d1321 * d4343;\n\t\t\tmua = numer / denom;\n\t\t\tmua = clamp( mua, 0.0, 1.0 );\n\t\t\tmub = ( d1343 + d4321 * ( mua ) ) / d4343;\n\t\t\tmub = clamp( mub, 0.0, 1.0 );\n\t\t\treturn vec2( mua, mub );\n\t\t}\n\n        #if NUM_DASHES > 1\n            uniform float dashes[NUM_DASHES];\n            uniform float totalDashLength;\n            \n            void discardPixelsOfDashedLines(float distance) {\n                float modDash = mod(distance, totalDashLength);\n                float gapEnd = 0.0;\n                for (int j = 0; j < NUM_DASHES; j++) {\n                    float gapStart = gapEnd;\n                    gapEnd += dashes[j];\n                    if (j % 2 == 1 && modDash > gapStart && modDash < gapEnd)\n                        discard;\n                }\n            }\n        #endif\n\t\t\n\t\t#ifdef OUT_NORMAL_EDGE_BUFFER       \n\t\t    layout(location = 1) out vec4 gNormal;\n            layout(location = 2) out vec4 gFlagsAndCuts;\n        #endif\n\t\t\n\t\tvoid main() {\n\t\t\t#include <clipping_planes_fragment>\n\t\t\t#if NUM_DASHES > 1\n\t\t\t\tif ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps\n            #endif\n\t\t\tfloat alpha = opacity;\n\t\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\t\t// Find the closest points on the view ray and the line segment\n\t\t\t\tvec3 rayEnd = normalize( worldPos.xyz ) * 1e5;\n\t\t\t\tvec3 lineDir = worldEnd - worldStart;\n\t\t\t\tvec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );\n\t\t\t\tvec3 p1 = worldStart + lineDir * params.x;\n\t\t\t\tvec3 p2 = rayEnd * params.y;\n\t\t\t\tvec3 delta = p1 - p2;\n\t\t\t\tfloat len = length( delta );\n\t\t\t\tfloat norm = len / linewidth;\n\n                #if NUM_DASHES > 1\n                    discardPixelsOfDashedLines( vLineDistance );\n                #else\n\t\t\t\t\t#ifdef USE_ALPHA_TO_COVERAGE\n\t\t\t\t\t\tfloat dnorm = fwidth( norm );\n\t\t\t\t\t\talpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );\n\t\t\t\t\t#else\n\t\t\t\t\t\tif ( norm > 0.5 ) {\n\t\t\t\t\t\t\tdiscard;\n\t\t\t\t\t\t}\n\t\t\t\t\t#endif\n\t\t\t\t#endif\n\t\t\t#else\n                #if NUM_DASHES > 1\n                    #ifndef DASH_WORLD_UNITS\n                        vec2  dir  = (vertexPos.xy / vertexPos.w - segStartPos.xy / segStartPos.w) * resolution * 0.5;\n                        float dist = length(dir);\n                        discardPixelsOfDashedLines(dist);\n                    #else\n                        discardPixelsOfDashedLines(vLineDistance);\n                    #endif            \n                #endif\n\t\t\t\t#ifdef USE_ALPHA_TO_COVERAGE\n\t\t\t\t\t// artifacts appear on some hardware if a derivative is taken within a conditional\n\t\t\t\t\tfloat a = vUv.x;\n\t\t\t\t\tfloat b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;\n\t\t\t\t\tfloat len2 = a * a + b * b;\n\t\t\t\t\tfloat dlen = fwidth( len2 );\n\t\t\t\t\tif ( abs( vUv.y ) > 1.0 ) {\n\t\t\t\t\t\talpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );\n\t\t\t\t\t}\n\t\t\t\t#else\n\t\t\t\t\tif ( abs( vUv.y ) > 1.0 ) {\n\t\t\t\t\t\tfloat a = vUv.x;\n\t\t\t\t\t\tfloat b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;\n\t\t\t\t\t\tfloat len2 = a * a + b * b;\n\t\t\t\t\t\tif ( len2 > 1.0 ) discard;\n\t\t\t\t\t}\n\t\t\t\t#endif\n\t\t\t#endif\n\t\t\tvec4 diffuseColor = vec4( diffuse, alpha );\n\t\t\t#include <color_fragment>\n\t\t\tgl_FragColor = vec4( diffuseColor.rgb, alpha );\n\t\t\t#include <tonemapping_fragment>\n\t\t\t#include <colorspace_fragment>\n            \n            #ifdef OUT_NORMAL_EDGE_BUFFER   \n                gNormal = vec4(0.0);      \n                gFlagsAndCuts = vec4(0.0);\n\t\t\t    #if NUM_CLIPPING_PLANES > 0\n                    gFlagsAndCuts.r = 1.0 - clamp(planeDistance / length(vClipPosition) * 200.0, 0.0, 1.0); \n                #endif\n            #endif\n\t\t}\n',
      },
      e
    ),
      (this._parameters = t));
    const i = Object.assign({}, t);
    (delete i.color, delete i.transparent, this.setValues(i));
  }
  get hasVisibilityAttribute() {
    return !!this.defines.VISIBILITY_ATTRIBUTE;
  }
  set hasVisibilityAttribute(t) {
    this.hasVisibilityAttribute !== t && ((this.defines.VISIBILITY_ATTRIBUTE = t), (this.needsUpdate = !0));
  }
  set outputNormalEdgeBuffer(t) {
    ((this.defines.OUT_NORMAL_EDGE_BUFFER = t), (this.needsUpdate = !0));
  }
  get outputNormalEdgeBuffer() {
    return !!this.defines.OUT_NORMAL_EDGE_BUFFER;
  }
  get widthWorldUnits() {
    return !!this.defines.WIDTH_WORLD_UNITS;
  }
  set widthWorldUnits(t) {
    ((this.defines.WIDTH_WORLD_UNITS = t), (this.needsUpdate = !0));
  }
  get dashWorldUnits() {
    return !!this.defines.DASH_WORLD_UNITS;
  }
  set dashWorldUnits(t) {
    ((this.defines.DASH_WORLD_UNITS = t), (this.needsUpdate = !0));
  }
  get linewidth() {
    return this.uniforms.linewidth.value;
  }
  set linewidth(t) {
    this.uniforms && this.uniforms.linewidth && (this.uniforms.linewidth.value = t);
  }
  get dashed() {
    return this.dashes && this.dashes.length > 1;
  }
  get dashes() {
    return this.uniforms.dashes.value;
  }
  set dashes(t) {
    ((this.uniforms.dashes.value = t),
      t && t.length ? (this.defines.NUM_DASHES = t.length) : (this.defines.NUM_DASHES = 1),
      (this.uniforms.totalDashLength.value = t.reduce((t, e) => t + e, 0)),
      (this.needsUpdate = !0));
  }
  get opacity() {
    return this.uniforms.opacity.value;
  }
  set opacity(t) {
    this.uniforms && (this.uniforms.opacity.value = t);
  }
  get resolution() {
    return this.uniforms.resolution.value;
  }
  set resolution(t) {
    this.uniforms.resolution.value.copy(t);
  }
  get alphaToCoverage() {
    return Boolean('USE_ALPHA_TO_COVERAGE' in this.defines);
  }
  set alphaToCoverage(t) {
    this.defines &&
      (Boolean(t) !== Boolean('USE_ALPHA_TO_COVERAGE' in this.defines) && (this.needsUpdate = !0),
      !0 === t ? (this.defines.USE_ALPHA_TO_COVERAGE = '') : delete this.defines.USE_ALPHA_TO_COVERAGE);
  }
  clone() {
    return new yi(this._parameters, this._globalUniforms);
  }
}
class vi extends f {
  _inverseMatrix = new n();
  _ray = new D();
  _frustum = new s();
  _box = new i();
  vStart = new t();
  vEnd = new t();
  interPoint = new t();
  segmentPoint = new t();
  constructor(t, e) {
    (super(t, e),
      (this.material = e),
      (this.onBeforeRender = (e) => {
        !(function (t, e) {
          if (Array.isArray(t)) for (let i = 0; i < t.length; i++) e(t[i], i);
          else e(t, 0);
        })(this.material, (i) => {
          (i.resolution && e.getSize(i.resolution),
            t && t.hasVisibilityMask && i instanceof yi && (i.hasVisibilityAttribute = !0));
        });
      }));
  }
  update(t) {
    (this.geometry.setLinePoints(t),
      this.material.dashed && this.computeLineDistances(),
      this.material.dashed && this.material.dashWorldUnits && this.computeLineDistances(),
      this.geometry.boundingBox && this.geometry.computeBoundingBox(),
      this.geometry.boundingSphere && this.geometry.computeBoundingSphere());
  }
  computeLineDistances() {
    this.geometry.computeLineDistances();
  }
  raycast(t, e) {
    if (!this.geometry.boundingBox) return;
    const i = this.geometry;
    if (!i.attributes.instanceEnd) return;
    const n = this.matrixWorld;
    if ((this._box.copy(i.boundingBox), this._box.applyMatrix4(n), !t.frustum.intersectsBox(this._box))) return;
    (this._inverseMatrix.copy(n).invert(),
      this._ray.copy(t.ray).applyMatrix4(this._inverseMatrix),
      this._frustum.copy(t.frustum));
    for (const t of this._frustum.planes) t.applyMatrix4(this._inverseMatrix);
    const s = this && this instanceof F ? 2 : 1,
      r = i.attributes.instanceEnd.data.array;
    for (let i = 0, n = r.length / 3 - 1; i < n; i += s) {
      if (
        (this.vStart.fromArray(r, 3 * i),
        this.vEnd.fromArray(r, 3 * i + 3),
        !this.intersect(this._ray, this._frustum, this.vStart, this.vEnd, this.interPoint))
      )
        continue;
      this.interPoint.applyMatrix4(this.matrixWorld);
      const n = t.ray.origin.distanceTo(this.interPoint);
      n < t.near ||
        n > t.far ||
        (this.segmentPoint.applyMatrix4(this.matrixWorld),
        e.push({ distance: n, point: this.segmentPoint.clone(), index: i, object: this }));
    }
  }
  intersect(t, e, i, n, s) {
    return (t.distanceSqToSegment(i, n, s, this.segmentPoint), e.containsPoint(this.segmentPoint));
  }
}
const wi = new v([-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0], 3),
  xi = new v([-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2], 2),
  Pi = new I([0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5], 1),
  _i = new t(),
  Si = new i();
class Li extends w {
  isMeshLineGeometry = !0;
  constructor() {
    (super(), this.init());
  }
  init() {
    (this.setIndex(Pi), this.setAttribute('position', wi), this.setAttribute('uv', xi));
  }
  get instanceStartAttribute() {
    return this.getAttribute('instanceStart');
  }
  get instanceEndAttribute() {
    return this.getAttribute('instanceEnd');
  }
  get instanceDistanceStartAttribute() {
    return this.getAttribute('instanceDistanceStart');
  }
  get instanceDistanceEndAttribute() {
    return this.getAttribute('instanceDistanceEnd');
  }
  get instanceColorStartAttribute() {
    return this.getAttribute('instanceColorStart');
  }
  get instanceColorEndAttribute() {
    return this.getAttribute('instanceColorEnd');
  }
  get visibilityMaskAttribute() {
    return this.getAttribute('visibilityMask');
  }
  setPositions(t, e) {
    let i,
      n = this.instanceStartAttribute,
      s = this.instanceEndAttribute;
    (n &&
      (n.data.array.length === t.length
        ? ((i = n.data), (i.array = t), (i.needsUpdate = !0))
        : ((n = void 0),
          (s = void 0),
          (this.index = null),
          delete this.attributes.position,
          delete this.attributes.uv,
          delete this.attributes.visibilityMask,
          this.dispose(),
          this.init())),
      n || ((i = new B(t, 6, 1)), (n = new j(i, 3, 0)), (s = new j(i, 3, 3))),
      e && (i.onUploadCallback = e),
      this.setAttribute('instanceStart', n),
      this.setAttribute('instanceEnd', s));
  }
  setColors(t, e) {
    let i,
      n = this.instanceColorStartAttribute,
      s = this.instanceColorEndAttribute;
    if (n) {
      if (n.data.array.length !== t.length) throw new Error('Colors buffer length changed');
      ((i = n.data), (i.array = t), (i.needsUpdate = !0));
    }
    (n || ((i = new B(t, 6, 1)), (n = new j(i, 3, 0, !0)), (s = new j(i, 3, 3, !0))),
      e && (i.onUploadCallback = e),
      this.setAttribute('instanceColorStart', n),
      this.setAttribute('instanceColorEnd', s));
  }
  setLinePoints(t) {
    const e = new Float32Array(3 * (t.length - 1) * 2);
    for (let i = 0; i < t.length - 1; i++) {
      const n = 3 * i * 2;
      ((e[n] = t[i].x),
        (e[n + 1] = t[i].y),
        (e[n + 2] = t[i].z || 0),
        (e[n + 3] = t[i + 1].x),
        (e[n + 4] = t[i + 1].y),
        (e[n + 5] = t[i + 1].z || 0));
    }
    this.setPositions(e);
  }
  setLinePositions(t) {
    const e = t.length - 3,
      i = new Float32Array(2 * e);
    for (let n = 0; n < e; n += 3)
      ((i[2 * n] = t[n]),
        (i[2 * n + 1] = t[n + 1]),
        (i[2 * n + 2] = t[n + 2]),
        (i[2 * n + 3] = t[n + 3]),
        (i[2 * n + 4] = t[n + 4]),
        (i[2 * n + 5] = t[n + 5]));
    this.setPositions(i);
  }
  setVisibilityMask(t) {
    const e = this.instanceStartAttribute;
    if (!e) throw new Error('Geometry was not built');
    const i = e.count;
    let n = this.visibilityMaskAttribute;
    (n ? n.array.fill(0) : ((n = new x(new Uint8Array(i), 1)), this.setAttribute('visibilityMask', n)),
      !0 === t ? n.array.fill(1) : t && this.addVisibilityMask(t),
      (n.needsUpdate = !0));
  }
  addVisibilityMask(t) {
    if (!this.hasVisibilityMask) throw new Error('Visibility attribute was not initialised');
    const e = this.visibilityMaskAttribute,
      i = e.array;
    for (let e = 0; e < t.starts.length; ++e) {
      const n = t.starts[e] / 2,
        s = t.counts[e] / 2;
      4294967295 === s ? i.fill(1, n) : i.fill(1, n, n + s);
    }
    e.needsUpdate = !0;
  }
  get hasVisibilityMask() {
    return !!this.visibilityMaskAttribute;
  }
  addGroup(t, e, i) {
    this.groups.push({ start: 0, count: 1 / 0, instanceOffset: t / 2, instanceCount: e / 2, materialIndex: i });
  }
  getNonInstancedGroups() {
    return this.groups.map((t) => ({
      start: 2 * t.instanceOffset,
      count: 2 * t.instanceCount,
      materialIndex: t.materialIndex,
    }));
  }
  applyMatrix4(t) {
    return (
      this.instanceStartAttribute.applyMatrix4(t),
      this.instanceEndAttribute.applyMatrix4(t),
      this.boundingBox && this.computeBoundingBox(),
      this.boundingSphere && this.computeBoundingSphere(),
      this
    );
  }
  computeBoundingBox() {
    this.boundingBox || (this.boundingBox = new i());
    const t = this.instanceStartAttribute;
    t ? this.boundingBox.setFromArray(t.data.array) : this.boundingBox.makeEmpty();
  }
  computeBoundingSphere() {
    this.boundingSphere || (this.boundingSphere = new P());
    const t = this.instanceStartAttribute;
    if (t) {
      const e = this.boundingSphere.center;
      (Si.setFromArray(t.data.array), Si.getCenter(e));
      let i = 0;
      for (let n = 0, s = t.data.array.length; n < s; n += 3)
        (_i.fromArray(t.data.array, n), (i = Math.max(i, e.distanceToSquared(_i))));
      this.boundingSphere.radius = Math.sqrt(i);
    }
  }
  computeLineDistances() {
    const e = new t(),
      i = new t(),
      n = this.instanceStartAttribute,
      s = this.instanceEndAttribute,
      r =
        this.instanceDistanceStartAttribute && this.instanceDistanceStartAttribute.count === n.count
          ? this.instanceDistanceStartAttribute.array
          : new Float32Array(2 * n.count);
    for (let t = 0, a = 0, o = n.count; t < o; t++, a += 2)
      (e.fromBufferAttribute(n, t),
        i.fromBufferAttribute(s, t),
        (r[a] = 0 === a ? 0 : r[a - 1]),
        (r[a + 1] = r[a] + e.distanceTo(i)));
    const a = new B(r, 2, 1);
    (this.setAttribute('instanceDistanceStart', new j(a, 1, 0)),
      this.setAttribute('instanceDistanceEnd', new j(a, 1, 1)));
  }
  setFromPoints(t) {
    throw new Error('Not implemented');
  }
  computeVertexNormals() {
    throw new Error('Not implemented');
  }
  computeTangents() {
    throw new Error('Not implemented');
  }
  toNonIndexed() {
    throw new Error('Not implemented');
  }
  normalizeNormals() {
    throw new Error('Not implemented');
  }
}
class Mi extends Ee {
  _api;
  _startGeometry;
  _endGeometry;
  startHandle;
  endHandle;
  _line;
  _handleMaterial;
  _lineMaterial;
  startPick;
  endPick;
  constructor(t, e, i, n = new R(0.3), s = n, r) {
    (super(t, i, r),
      (this._api = i),
      (this._startGeometry = n),
      (this._endGeometry = s),
      (this._handleMaterial = new V({
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        clippingPlanes: this._api.renderingManager.clippingPlanes,
      })),
      (this._lineMaterial = new bi({
        linewidth: 2,
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        clippingPlanes: this._api.renderingManager.clippingPlanes,
      })),
      this.coloredMaterials.push(this._handleMaterial, this._lineMaterial),
      this.createLine(),
      (this.color = e));
  }
  pickSnapped(t, e, i) {
    if (e.includes(1)) {
      const e = i.length;
      if ((this._line.raycast(t, i), i[e])) {
        const n = i[e];
        ((n.snapType = 1),
          (n.object = this),
          (n.model = this.parent),
          (n.snapLineStart = this.startPick.point),
          (n.snapLineEnd = this.endPick.point),
          (n.caster = t),
          (n.pickPriority = 1));
      }
    }
    e.includes(2) &&
      (this.pickPointSnapped(t, this.startPick.point, i), this.pickPointSnapped(t, this.endPick.point, i));
  }
  makeMovable() {
    (gi(this._api, this.startHandle, this), gi(this._api, this.endHandle, this));
  }
  init(t) {
    (this.position.copy(t),
      this.updateMatrixWorld(!1),
      (this.startHandle = Re(this._startGeometry, this._handleMaterial, this._api)),
      (this.endHandle = Re(this._endGeometry, this._handleMaterial, this._api)),
      this.makeMovable(),
      this.add(this.startHandle),
      this.add(this.endHandle),
      this.updateLine(this.startHandle.position, this.endHandle.position));
  }
  start(t) {
    ((this.startPick = t), this.init(t.point), (this.isEditing = !0));
  }
  update(t) {
    this.endPick = t;
    const e = this.worldToLocal(t.point.clone());
    (this.endHandle.position.copy(e),
      this.updateLine(this.startHandle.position, this.endHandle.position),
      (this.endHandle.visible = !1),
      this._api.renderingManager.redraw(!1));
  }
  end() {
    (this.showHandles(this.selected), this.updateBoundingBox(), this.dispatchModifiedEvent());
  }
  createLine() {
    ((this._line = new vi(new Li(), this._lineMaterial)), (this._line.renderOrder = 1), this.add(this._line));
  }
  updateLine(t, e) {
    this._line.update([t, e]);
  }
  dragStart(t) {
    (this._api.cursor && this._api.cursor.subscribe(),
      t.origin === this.startHandle ? (this.startHandle.visible = !1) : (this.endHandle.visible = !1),
      (this.isEditing = !0));
  }
  dragging(t) {
    if (this.selected && this._api.cursor.intersection) {
      const e = this.worldToLocal(this._api.cursor.intersection.point.clone());
      (t.origin === this.startHandle
        ? ((this.startPick = this._api.cursor.intersection), this.startHandle.position.copy(e))
        : ((this.endPick = this._api.cursor.intersection), this.endHandle.position.copy(e)),
        this.updateLine(this.startHandle.position, this.endHandle.position),
        this.updateBoundingBox(),
        this._api.renderingManager.redraw(!1));
    }
  }
  dragEnd(t) {
    (this.updateBoundingBox(),
      t.origin === this.startHandle ? (this.startHandle.visible = !0) : (this.endHandle.visible = !0),
      this._api.cursor.unsubscribe(),
      this.dispatchModifiedEvent());
  }
  select() {
    (super.select(), this.activeCallback());
  }
  deselect() {
    (super.deselect(), this.activeCallback());
  }
  showHandles(t) {
    ((this.startHandle.visible = t), this.endHandle && (this.endHandle.visible = t));
  }
  activeCallback() {
    this.showHandles(this.selected);
  }
  cancel() {
    (this.parent && this.parent.remove(this), this.dispose());
  }
}
class ki {
  set inputsEnabled(t) {
    this.enabled = t;
  }
  get inputsEnabled() {
    return this.enabled;
  }
  onCancelled;
  cancel() {
    this.onCancelled && this.onCancelled();
  }
  restart() {
    ((this.enabled = !1), (this.enabled = !0));
  }
}
class Ti extends ki {
  name;
  api;
  cursor;
  inputHandler;
  constructor(t) {
    (super(), (this.api = t), (this.cursor = t.cursor), (this.inputHandler = t.inputHandler));
  }
  get allowedSnapTypes() {
    return [2, 1, 0, 4, 3];
  }
  _snapTypes = this.allowedSnapTypes;
  get snapTypes() {
    return this._snapTypes;
  }
  set snapTypes(t) {
    ((this._snapTypes = t), this.enabled && (this.cursor.snapTypes = t));
  }
  onEnabled() {
    this.cursor.snapTypes = this.snapTypes;
  }
  onEnd() {
    this.enabled && ((this.cursor.snapTypes = [4, 3, 2, 1, 0]), this.restart());
  }
  cancel() {
    this.enabled && ((this.cursor.snapTypes = [4, 3, 2, 1, 0]), super.cancel());
  }
}
class Ai extends Ti {
  object;
  finished = !0;
  onStart(t) {
    ((this.finished = !1), (this.object = this._createMarkup(this)), this.object.start(t));
  }
  onMove(t) {
    this.object && t && this.object.update(t);
  }
  onEnd() {
    ((this.finished = !0), this.object && (this.object.end(), (this.object = void 0)), super.onEnd());
  }
  cancel() {
    (super.cancel(), (this.finished = !0), this.object && this.object.cancel(), (this.object = void 0));
  }
}
class Ei extends Ai {
  markupSettings;
  subscription;
  observable;
  xrSubscription;
  xrObservable;
  constructor(t, e, i) {
    (super(e), (this.markupSettings = i), (this.name = t), (this.cursor = e.cursor));
    ((this.observable = e.inputHandler.createTapObservable({ button: 0, touchCount: 1 })),
      (this.xrObservable = e.inputHandler.xrController$.pipe(xe((t) => 'pressed' === t.type))));
  }
  set enabled(t) {
    (this.subscription &&
      (this.subscription.unsubscribe(),
      (this.subscription = null),
      this.xrSubscription.unsubscribe(),
      (this.xrSubscription = null),
      this.cursor.unsubscribe(),
      !this.finished && this.object && (this.object.cancel(), (this.object = null))),
      t &&
        ((this.subscription = this.observable.subscribe(async (t) => {
          this.object && this.object.parent
            ? (t.isTouch && (await this.cursor.calculateIntersection(t)),
              this.cursor.intersection && (this.onMove(this.cursor.intersection), this.onEnd()))
            : (t.isTouch && (await this.cursor.calculateIntersection(t)),
              this.cursor.intersection && this.onStart(this.cursor.intersection));
        })),
        this.cursor.subscribe(() => this.onMove(this.cursor.intersection)),
        (this.xrSubscription = this.xrObservable.subscribe((t) => {
          this.object && this.object.parent
            ? t.intersection && (this.onMove(t.intersection), this.onEnd())
            : t.intersection && this.onStart(t.intersection);
        })),
        this.onEnabled()));
  }
  get enabled() {
    return !!this.subscription;
  }
  add(t, e, i, n) {
    const s = this._createMarkup(n);
    return (void 0 !== i && (s.color = i), s.start(t), s.update(e), s.end(), s);
  }
}
class Ci extends Ei {
  model;
  static get Name() {
    return 'lineMarkup';
  }
  constructor(t, e, i) {
    (super(Ci.Name, t, i), (this.model = e));
  }
  _createMarkup(t) {
    const e = new Mi(this.name, this.markupSettings.color, this.api, void 0, void 0, t);
    return (this.model.add(e), e);
  }
}
class Di extends Ai {
  model;
  markupSettings;
  tapSubscription;
  moveSubscription;
  tap$;
  move$;
  plane = new O();
  options = { button: 0, touchCount: 1 };
  constructor(t, e, i, n) {
    (super(e),
      (this.model = i),
      (this.markupSettings = n),
      (this.name = t),
      (this.cursor = e.cursor),
      (this.move$ = e.inputHandler.pointerMove$),
      (this.tap$ = e.inputHandler.createTapObservable(this.options)));
  }
  set enabled(t) {
    (this.moveSubscription && (this.moveSubscription.unsubscribe(), (this.moveSubscription = null)),
      this.tapSubscription &&
        (this.tapSubscription.unsubscribe(),
        (this.tapSubscription = null),
        this.cursor.unsubscribe(),
        !this.finished && this.object && (this.object.cancel(), (this.object = null))),
      t &&
        ((this.tapSubscription = this.tap$.subscribe(async (t) => {
          if (this.object) {
            (this.moveSubscription.unsubscribe(), (this.moveSubscription = null));
            const e = this.intersectPlane(t);
            (this.onMove(e), this.onEnd());
          } else
            (t.isTouch && (await this.cursor.calculateIntersection(t)),
              this.cursor.intersection &&
                (this.plane.setFromNormalAndCoplanarPoint(
                  this.cursor.intersection.caster.ray.direction.clone().negate(),
                  this.cursor.intersection.point
                ),
                this.onStart(this.cursor.intersection),
                this.cursor.unsubscribe(),
                (this.moveSubscription = this.move$.subscribe((t) => {
                  const e = this.intersectPlane(t);
                  this.onMove(e);
                }))));
        })),
        this.cursor.subscribe(),
        this.onEnabled()));
  }
  intersectPlane = (() => {
    const e = new D(),
      i = new t();
    return (t) => (
      ii(t, this.api.inputHandler.container, this.api.camera, e),
      e.intersectPlane(this.plane, i),
      { id: null, object: null, model: null, point: i.clone(), caster: null }
    );
  })();
  get enabled() {
    return !!this.tapSubscription;
  }
  add(t, e, i, n) {
    const s = this._createMarkup(n);
    return (void 0 !== i && (s.color = i), s.start(t), s.update(e), s.end(), s);
  }
}
class zi extends Mi {
  _tmp = new t();
  constructor(t, e, i, n) {
    super(t, e, i, We(1.2), new R(0.3), n);
  }
  makeMovable() {
    (gi(this._api, this.startHandle, this), fi(this._api, this.endHandle, this));
  }
  updateLine(t, e) {
    (super.updateLine(t, e), this.startHandle.lookAt(this.endHandle.getWorldPosition(this._tmp)));
  }
  showHandles(t) {
    (super.showHandles(t), (this.startHandle.visible = !0), (this.endHandle.visible = t));
  }
  dragStart(t) {
    t.origin === this.startHandle
      ? ((this.startHandle.visible = !1), this._api.cursor && this._api.cursor.subscribe())
      : (this.endHandle.visible = !1);
  }
  dragging(t) {
    if (this.selected && t.origin) {
      if (t.origin === this.startHandle) {
        if (!this._api.cursor.intersection) return;
        {
          const t = this.worldToLocal(this._api.cursor.intersection.point.clone());
          ((this.startPick = this._api.cursor.intersection), this.startHandle.position.copy(t));
        }
      } else {
        if (!t.intersection) return;
        {
          const e = this.worldToLocal(t.intersection.point);
          ((this.endPick = t.intersection), this.endHandle.position.copy(e));
        }
      }
      (this.updateLine(this.startHandle.position, this.endHandle.position),
        this.updateBoundingBox(),
        this._api.renderingManager.redraw(!1));
    }
  }
  dragEnd(t) {
    (this.updateBoundingBox(),
      t.origin === this.startHandle ? (this.startHandle.visible = !0) : (this.endHandle.visible = !0),
      this._api.cursor.unsubscribe(),
      this.dispatchModifiedEvent());
  }
}
class Hi extends Di {
  static get Name() {
    return 'arrowMarkup';
  }
  constructor(t, e, i) {
    super(Hi.Name, t, e, i);
  }
  _createMarkup(t) {
    const e = new zi(this.name, this.markupSettings.color, this.api, t);
    return (this.model.add(e), e);
  }
}
class Oi extends Ti {
  handle;
  tap$;
  xrSubscription;
  xrObservable;
  plane = new O();
  options = { button: 0, touchCount: 1 };
  constructor(t, e, i) {
    (super(e),
      (this.inputHandler = e.inputHandler),
      (this.name = t),
      (this.cursor = i),
      (this.tap$ = this.inputHandler.createSnappedTapObservable(i, this.options)),
      (this.xrObservable = e.inputHandler.xrController$.pipe(xe((t) => 'pressed' === t.type))));
  }
  tap(t) {
    (this._createMarkup(this).insert(t), this.onEnd());
  }
  set enabled(t) {
    (this.handle &&
      (this.handle.unsubscribe(),
      (this.handle = null),
      this.xrSubscription.unsubscribe(),
      (this.xrSubscription = null),
      this.cursor.unsubscribe()),
      t &&
        ((this.handle = this.tap$.pipe(Se((t) => this.tap(t.intersection))).subscribe()),
        this.cursor.subscribe(),
        (this.xrSubscription = this.xrObservable.subscribe((t) => {
          t.intersection && this.tap(t.intersection);
        })),
        this.onEnabled()));
  }
  get enabled() {
    return !!this.handle;
  }
}
class Ui extends Ee {
  normal;
  width;
  height;
  _edgeHandlesMap = new Map();
  _cloudShape;
  static cloudGeometry;
  static centerGeometry;
  static handleGeometry;
  _handleMaterial = new V({
    depthTest: !0,
    depthWrite: !0,
    depthFunc: N,
    clippingPlanes: this._api.renderingManager.clippingPlanes,
  });
  _cloudMaterial;
  constructor(t, e, i, n) {
    (super(t, i, n),
      Ui.cloudGeometry ||
        ((Ui.cloudGeometry = new Li()),
        Ui.cloudGeometry.setLinePositions(Fi),
        (Ui.centerGeometry = new R(i.renderingManager.isMobile() ? 2 : 0.5)),
        (Ui.handleGeometry = new R(i.renderingManager.isMobile() ? 1.2 : 0.3))),
      (this._cloudMaterial = new bi({
        linewidth: 2,
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        clippingPlanes: this._api.renderingManager.clippingPlanes,
      })),
      this.coloredMaterials.push(this._handleMaterial, this._cloudMaterial),
      (this.color = e));
  }
  pickSnapped(t, e, i) {}
  init(t, i, n, s) {
    (this.position.copy(t),
      (this.normal = i),
      (this.width = n),
      (this.height = s),
      this.createEdgeHandles(this.width, this.height),
      (this._cloudShape = new e()),
      this._cloudShape.add(new vi(Ui.cloudGeometry, this._cloudMaterial)),
      (this._cloudShape.renderOrder = 1),
      this.add(this._cloudShape),
      this.updateCloud(),
      this.showHandles(!1),
      this.lookAt(this.position.clone().add(this.normal)),
      this.updateBoundingBox(),
      this._api.renderingManager.redraw(!1));
  }
  insert(t) {
    const e = t.point,
      i = this._api,
      n = i.camera.getProjectionCompensatingScale(e.distanceTo(i.camera.position)),
      s = 4 * n,
      r = 3 * n;
    this.init(e, t.normal, s, r);
  }
  createEdgeHandles(e, i) {
    for (let n = -1; n <= 1; n++)
      for (let s = -1; s <= 1; s++) {
        const r = new t(n * e, s * i),
          a = Re(Ui.handleGeometry, this._handleMaterial, this._api);
        (a.position.copy(r),
          this._edgeHandlesMap.set(a, { i: n, j: s }),
          this.add(a),
          fi(this._api, a, this),
          0 === n && 0 === s && (a.geometry = Ui.centerGeometry));
      }
  }
  updateHandlePositions() {
    for (const e of this._edgeHandlesMap.entries()) {
      const i = e[0],
        n = e[1];
      i.position.copy(new t(n.i * this.width, n.j * this.height));
    }
  }
  updateCloud() {
    (this._cloudShape.children[0].scale.set(this.width / 240, this.height / 190, 1),
      this._cloudShape.children[0].position.set((-354.40918 * this.width) / 240, (-298.338865 * this.height) / 190, 0),
      this.updateHandlePositions(),
      this.updateBoundingBox());
  }
  dragStart(t) {}
  dragging(e) {
    e.origin.visible &&
      e.origin.geometry === Ui.centerGeometry &&
      ((e.origin.visible = !1), (this._api.cursor.snapTypes = [0]), this._api.cursor.subscribe());
    const i = this._edgeHandlesMap.get(e.origin),
      n = this.worldToLocal(e.intersection.point.clone()),
      s = new t(Math.abs(i.i * n.x), Math.abs(i.j * n.y));
    (0 !== s.x && (this.width = s.x),
      0 !== s.y && (this.height = s.y),
      0 === s.x && 0 === s.y
        ? this._api.cursor.intersection &&
          (this.position.copy(this._api.cursor.intersection.point),
          this.normal.copy(this._api.cursor.intersection.normal),
          this.lookAt(this.position.clone().add(this.normal)))
        : this.updateCloud(),
      this._api.renderingManager.redraw(!1));
  }
  dragEnd(t) {
    (this._api.cursor.unsubscribe(), this.updateBoundingBox(), (t.origin.visible = !0), this.dispatchModifiedEvent());
  }
  select() {
    (super.select(), this.activeCallback());
  }
  deselect() {
    (super.deselect(), (this.selected = !1), this.activeCallback());
  }
  showHandles(t) {
    for (const e of this._edgeHandlesMap.keys()) e.visible = t;
  }
  activeCallback() {
    (this.showHandles(this.selected), this.selected && this._api.renderingManager.redraw(!1));
  }
}
const Fi = new Float32Array([
  360.11914, 112.91992, 0, 324.158923467, 118.111793265, 0, 292.252606325, 132.707124564, 0, 266.46070852,
  155.375163582, 0, 248.84375, 184.78516, 0, 225.573005953, 187.564686143, 0, 203.992424299, 194.006147247, 0,
  184.536777636, 203.718833168, 0, 167.640838557, 216.312033763, 0, 153.739379659, 231.395038887, 0, 143.267173536,
  248.577138397, 0, 136.658992785, 267.467622149, 0, 134.34961, 287.67578, 0, 137.262200495, 310.264888292, 0,
  145.703333349, 331.510628581, 0, 159.268874528, 350.670977081, 0, 177.55469, 367.00391, 0, 166.560848824,
  386.416049052, 0, 162.75977, 407.378910004, 0, 164.830013084, 423.131271689, 0, 170.767586993, 437.803077714, 0,
  180.162727123, 451.08002049, 0, 192.605668873, 462.647792427, 0, 207.686647638, 472.192085937, 0, 224.995898816,
  479.398593429, 0, 244.123657805, 483.953007313, 0, 264.66016, 485.54102, 0, 302.10156875, 480.039840271, 0, 334.28711,
  464.36914, 0, 368.304774234, 480.911489076, 0, 406.58594, 486.67773, 0, 429.454321646, 484.679781835, 0,
  451.235395655, 478.834773416, 0, 471.317092719, 469.366596533, 0, 489.08734353, 456.499142976, 0, 503.657759454,
  440.805874426, 0, 514.37898362, 423.071344558, 0, 520.997494357, 403.836083155, 0, 523.25977, 383.64062, 0, 522.3125,
  371.59961, 0, 545.653344192, 356.642784942, 0, 563.452733046, 336.239434903, 0, 574.808470377, 311.777889913, 0,
  578.81836, 284.64648, 0, 576.928049429, 265.837169463, 0, 571.398187577, 247.922181565, 0, 562.440589575,
  231.404935693, 0, 550.267070557, 216.788851232, 0, 535.420156425, 204.80461725, 0, 518.642075641, 195.986323635, 0,
  500.444197176, 190.54249101, 0, 481.33789, 188.68164, 0, 473.00781, 189.09375, 0, 465.757398952, 172.807193423, 0,
  455.985311066, 158.074572097, 0, 429.999074056, 134.028880594, 0, 397.295037518, 118.472166294, 0, 360.11914,
  112.91992, 0,
]);
class Ii extends Oi {
  model;
  markupSettings;
  static get Name() {
    return 'cloudMarkup';
  }
  get allowedSnapTypes() {
    return [0];
  }
  constructor(t, e, i) {
    (super(Ii.Name, t, t.cursor), (this.model = e), (this.markupSettings = i), (this.snapTypes = [0]));
  }
  _createMarkup(t) {
    const e = new Ui(this.name, this.markupSettings.color, this.api, t);
    return (this.model.add(e), e);
  }
  add(t, e, i, n, s) {
    const r = this._createMarkup(s);
    return (void 0 !== n && (r.color = n), r.init(t.point, t.normal, e, i), r);
  }
}
class Bi extends oi {
  _position = new t();
  constructor(t, e) {
    (super(t, e),
      this.alignment.set(0.5, 0),
      this.offset.set(15, 0),
      t.color && this.applyColor(t.color),
      (this.visible = !1));
  }
  positionFormatter = (t) => `X ${this._formatter(t.x)} | Y ${this._formatter(t.y)} | Z ${this._formatter(t.z)}`;
  applyColor(t, e) {
    ((this.color = e ? '#' + e.getHexString() : Ge(t) < 0.5 ? '#ffffff' : '#000000'),
      (this.backgroundColor = '#' + t.getHexString()));
  }
  update(t) {
    (this._position.copy(t), (this.text = this.positionFormatter(t)), this.updateTexture(), (this.visible = !0));
  }
  updateText(t) {
    ('custom' === t.lengthUnit
      ? (this._formatter = t.customLengthFormatter)
      : (this._formatter = je(t.lengthUnit, t.decimals)),
      (this.text = this.positionFormatter(this._position)),
      t.color && this.applyColor(t.color));
  }
}
var ji;
!(function (t) {
  ((t.Top = 'top'), (t.Center = 'center'), (t.Bottom = 'bottom'));
})(ji || (ji = {}));
class Vi extends Ee {
  _handleMaterial = new V({
    depthTest: !0,
    depthWrite: !0,
    depthFunc: N,
    clippingPlanes: this._api.renderingManager.clippingPlanes,
  });
  handle;
  label;
  labelOptions;
  selectionBackgroundColor = new d('#363545');
  _centerGeometry = new R(0.5);
  pick;
  _showLabelOnSelect = !1;
  _imageUrl;
  _imagePosition = ji.Center;
  constructor(e, n, s, r) {
    (super(e, s, r),
      (this.boundingBox = new i(new t(-0.05, -0.05, -0.05), new t(0.05, 0.05, 0.05))),
      this.coloredMaterials.push(this._handleMaterial),
      (this.color = n),
      this.updateAllPositionText(),
      this.settingSubscriptions.set('lengthUnit', () => this.updateAllPositionText()),
      this.settingSubscriptions.set('decimals', () => this.updateAllPositionText()),
      this.settingSubscriptions.set('customLengthFormatter', () => this.updateAllPositionText()),
      this.subscribeToSettings());
  }
  set imageUrl(t) {
    ((this._imageUrl = t),
      t ? this.replaceHandleWithImage() : this.replaceHandleWithSphere(),
      this.updatePositionText(this.position));
  }
  get imageUrl() {
    return this._imageUrl;
  }
  get showLabelOnSelect() {
    return this._showLabelOnSelect;
  }
  set showLabelOnSelect(t) {
    this._showLabelOnSelect = t;
  }
  get imagePosition() {
    return this._imagePosition;
  }
  set imagePosition(t) {
    ((this._imagePosition = t || ji.Center),
      this.handle && this.handle instanceof W && this.setSpritePosition(this.handle),
      this.label && this.updateLabelAlignment(),
      this._api.renderingManager.redraw(!1));
  }
  set positionFormatter(t) {
    ((this.label.positionFormatter = t), this.updateAllPositionText());
  }
  pickSnapped(t, e, i) {
    e.includes(2) && this.pickPointSnapped(t, this.position, i);
  }
  makeMovable() {
    gi(this._api, this.handle, this);
  }
  init(t) {
    (this.position.copy(t.point),
      (this.pick = t),
      (this.handle = Re(this._centerGeometry, this._handleMaterial, this._api)),
      this.makeMovable(),
      this.add(this.handle),
      this.updatePositionText(this.position),
      this.updateBoundingBox(),
      this.dispatchModifiedEvent(),
      this._api.renderingManager.redraw(!1));
  }
  replaceHandleWithImage() {
    this._api &&
      this._imageUrl &&
      this.position &&
      (this.handle &&
        (this.remove(this.handle),
        this.handle instanceof f && this.handle.geometry.dispose(),
        this.handle.material && this.handle.material.dispose?.()),
      this.createImageHandle(this._imageUrl));
  }
  replaceHandleWithSphere() {
    this._api &&
      this.position &&
      (this.handle &&
        (this.remove(this.handle),
        this.handle instanceof f && this.handle.geometry.dispose(),
        this.handle.material && this.handle.material.dispose?.()),
      (this.handle = Re(this._centerGeometry, this._handleMaterial, this._api)),
      this.makeMovable(),
      this.add(this.handle),
      this.updateBoundingBox(),
      this._api.renderingManager.redraw(!1));
  }
  setSpritePosition(t) {
    switch (this._imagePosition) {
      case ji.Top:
        t.center.set(0.5, 0);
        break;
      case ji.Bottom:
        t.center.set(0.5, 1);
        break;
      case ji.Center:
      default:
        t.center.set(0.5, 0.5);
    }
  }
  updateLabelAlignment() {
    if (!this.label) return;
    const t = this._imagePosition === ji.Top ? -0.5 : this._imagePosition === ji.Bottom ? 0.5 : 0;
    (this.label.alignment.set(0.5, this._imageUrl ? t : 0), this.label.updateAttributes());
  }
  createImageHandle(e) {
    new G().load(e, (e) => {
      const i = new $({
          map: e,
          color: this.color,
          depthTest: !0,
          depthWrite: !0,
          depthFunc: N,
          clippingPlanes: this._api.renderingManager.clippingPlanes,
          transparent: !0,
        }),
        n = new W(i);
      this.setSpritePosition(n);
      const s = new t(),
        r = new t();
      ((n.onBeforeRender = () => {
        const t = this._api.camera.getProjectionCompensatingScale(
            n.getWorldPosition(s).distanceTo(this._api.camera.getWorldPosition(r))
          ),
          { width: i, height: a } = e.image,
          o = t * (i / 64) * 2,
          l = t * (a / 64) * 2;
        (n.scale.set(o, l, 1), n.updateMatrixWorld(!0));
      }),
        (this.handle = n),
        this.makeMovable(),
        this.add(this.handle),
        this.updatePositionText(this.position),
        this.updateSpriteAppearance(),
        this.updateBoundingBox(),
        this._api.renderingManager.redraw(!1));
    });
  }
  insert(t) {
    this.init(t);
  }
  dragStart(t) {
    t.origin === this.handle && this._api.cursor && this._api.cursor.subscribe();
  }
  dragging(t) {
    if (this.selected && t.origin === this.handle && this._api.cursor.intersection) {
      const t = this._api.cursor.intersection.point.clone();
      (this.position.copy(t),
        this.handle.position.set(0, 0, 0),
        this.updatePositionText(this.position),
        this.updateBoundingBox(),
        this._api.renderingManager.redraw(!1));
    }
  }
  dragEnd(t) {
    (this.updateBoundingBox(), this._api.cursor.unsubscribe(), this.dispatchModifiedEvent());
  }
  select() {
    (super.select(), this.activeCallback(), this._showLabelOnSelect && (this.label.visible = !0));
  }
  deselect() {
    (super.deselect(), this.activeCallback(), this._showLabelOnSelect && (this.label.visible = !1));
  }
  dispose() {
    (this.label && this.label.dispose(), super.dispose());
  }
  getLabelText() {
    return this.label ? this.label.text : '';
  }
  activeCallback() {
    (this.updateLabelAppearance(),
      this.updateSpriteAppearance(),
      this.label.updateTexture(),
      this._api.renderingManager.redraw(!1));
  }
  updateLabelAppearance() {
    this.label &&
      (this.selected
        ? this.label.applyColor(this.selectionBackgroundColor, this._api.settingsDispatcher.settings.selectionColor)
        : this.label.applyColor(this.color));
  }
  updateSpriteAppearance() {
    if (this.handle && this.handle instanceof W) {
      const t = this.handle.material;
      this.selected ? t.color.set(this._api.settingsDispatcher.settings.selectionColor) : t.color.set(this.color);
    }
  }
  applyColor(t) {
    (super.applyColor(t), this.updateSpriteAppearance(), this.updateLabelAppearance(), this.label?.updateTexture());
  }
  updatePositionOptions() {
    this.labelOptions = {
      color: this.color,
      lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
      customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
      decimals: this._api.settingsDispatcher.settings.decimals,
      modelId: 'markup',
      objectId: this.id,
    };
  }
  updatePositionText(t) {
    (this.updatePositionOptions(),
      this.label || ((this.label = new Bi(this.labelOptions, this._api)), this.add(this.label)),
      this.updateLabelAlignment(),
      this.label.update(t));
  }
  updateAllPositionText() {
    (this.updatePositionOptions(),
      this.label && (this.label.updateText(this.labelOptions), this.label.updateTexture()),
      this._api.renderingManager.redraw(!1));
  }
}
class Ni extends Oi {
  markupSettings;
  model;
  static get Name() {
    return 'pointMarkup';
  }
  constructor(t, e, i, n) {
    (super(Ni.Name, t, n), (this.markupSettings = e), (this.model = i), (this.cursor = n));
  }
  _createMarkup(t) {
    const e = new Vi(this.name, this.markupSettings.color, this.api, t);
    return (this.model.add(e), e);
  }
  add(t, e, i, n) {
    const s = this._createMarkup(i);
    return (void 0 !== e && (s.color = e), void 0 !== n && (s.showLabelOnSelect = n), s.init(t), s);
  }
}
class Ri extends Ai {
  model;
  pointerSubscription;
  options = { filter: () => !0, button: 0, touchCount: 1 };
  plane = new O();
  rayCaster = new r();
  ray = new D();
  defaultSnapDistance;
  constructor(t, e, i) {
    (super(e), (this.model = i), (this.name = t), (this.cursor = e.cursor));
  }
  set enabled(t) {
    if (
      (this.pointerSubscription &&
        (this.pointerSubscription.unsubscribe(),
        (this.pointerSubscription = null),
        !this.finished && this.object && (this.object.cancel(), (this.object = null))),
      this.defaultSnapDistance && (this.api.settingsDispatcher.settings.snapDistance = this.defaultSnapDistance),
      !t)
    )
      return;
    ((this.defaultSnapDistance = this.api.settingsDispatcher.settings.snapDistance),
      (this.api.settingsDispatcher.settings.snapDistance = 100));
    const e = [];
    for (const t of this.api.models.getModels()) t !== this.model && e.push(t);
    ((this.pointerSubscription = this.api.inputHandler.pointerDown$
      .pipe(
        xe(ci(this.options)),
        ve(this.addIntersection(this.api.inputHandler.picker, e)),
        Se((t) => {
          (this.api.eventDispatcher.dragStart(this),
            this.onStart(t.intersection),
            this.object.dragStart(t.intersection),
            this.updatePlane(t.intersection));
        }),
        Pe(() => this.api.inputHandler.pointerMove$.pipe(_e(hi(this.api.inputHandler, this.options)))),
        ve(this.addPlaneIntersection()),
        xe(di),
        Se((t) => this.object.dragging(t.intersection)),
        _e(
          this.api.inputHandler.pointerUp$.pipe(
            Se(() => {
              (this.object && this.object.dragEnd(void 0), this.onEnd(), this.api.eventDispatcher.dragEnd(this));
            })
          )
        )
      )
      .subscribe()),
      this.onEnabled());
  }
  get enabled() {
    return !!this.pointerSubscription;
  }
  updatePlane = (() => {
    const e = new t(),
      i = new t(),
      n = new t();
    return (t) => {
      (t
        ? t && 1 === t.snapType && t.point
          ? (this.api.camera.getWorldDirection(e), n.copy(e).negate(), i.copy(t.point))
          : t && t.point && t.normal && (n.copy(t.normal), i.copy(t.point))
        : (this.api.camera.getWorldDirection(e),
          n.copy(e).negate(),
          i.addVectors(this.api.camera.position, e.multiplyScalar(100))),
        this.plane.setFromNormalAndCoplanarPoint(n, i));
    };
  })();
  addPlaneIntersection = () => async (t) => ((t.intersection = await this.calculatePlaneIntersection(t)), t);
  calculatePlaneIntersection = (() => {
    const e = new t();
    return async (t) => {
      let i;
      return (
        t &&
          (this.updateRaycaster(t),
          this.rayCaster.ray.intersectsPlane(this.plane) &&
            (this.rayCaster.ray.intersectPlane(this.plane, e),
            (i = { point: e.clone(), normal: this.plane.normal.clone() }))),
        Promise.resolve(i)
      );
    };
  })();
  updateRaycaster = (() => {
    const t = new p();
    return (e) => {
      (t.copy(ni({ x: e.x, y: e.y }, this.api.container, t)), this.rayCaster.setFromCamera(t, this.api.camera));
    };
  })();
  addIntersection = (t, e) => async (i) => {
    const n = await t.pick(new p(i.x, i.y), e);
    return n ? ((i.intersection = n), i) : ((i.intersection = await t.pickSnapped(new p(i.x, i.y), [1])), i);
  };
}
class Wi extends e {
  geometry;
  normal;
  _constant;
  plane;
  constructor(e, n, s) {
    (super(),
      (this.plane = new O().setFromNormalAndCoplanarPoint(n, s)),
      (this.normal = this.plane.normal),
      (this._constant = this.plane.constant),
      (this.visible = !0));
    const r = new t(),
      a = new t(),
      o = new t();
    this.geometry = {
      boundingBox: null,
      computeBoundingBox() {
        ((this.boundingBox = new i()),
          r.set(-1, -1, 1).unproject(e),
          a.set(1, 1, 1).unproject(e),
          o.copy(e.position),
          this.boundingBox.makeEmpty(),
          this.boundingBox.setFromPoints([r, a, o]));
      },
      getAttribute() {},
      dispose() {},
    };
  }
  get constant() {
    return this._constant;
  }
  set constant(t) {
    ((this.plane.constant = t), (this._constant = t));
  }
  raycast(e, i) {
    e.ray.intersectsPlane && i.push({ object: this, point: e.ray.intersectPlane(this.plane, new t()) });
  }
}
class Gi extends Ee {
  _camera;
  _pickablePlane;
  _meshLineMaterial;
  _currentMeshLine;
  points;
  constructor(t, e, i, n) {
    (super(t, i, n),
      (this._camera = i.camera),
      (this._meshLineMaterial = new bi({
        linewidth: 3,
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        clippingPlanes: this._api.renderingManager.clippingPlanes,
      })),
      this.coloredMaterials.push(this._meshLineMaterial),
      (this.color = e));
  }
  pickSnapped(t, e, i) {}
  from(t) {
    ((this.points = t), this.createMeshLine(), this.updateMeshLine(), this.updateBoundingBox());
  }
  createMeshLine() {
    ((this._currentMeshLine = new vi(new Li(), this._meshLineMaterial)),
      (this._currentMeshLine.renderOrder = 1),
      this.add(this._currentMeshLine));
  }
  updateMeshLine() {
    this.points.length > 1 && this._currentMeshLine.update(this.points);
  }
  start() {
    const e = this._camera,
      i = e.getWorldDirection(new t()),
      n = new t().addVectors(e.position, i.multiplyScalar(100));
    (this.position.copy(n),
      (this._pickablePlane = new Wi(e, i.negate(), n)),
      this.add(this._pickablePlane),
      this.updateBoundingBox());
  }
  adjustPickablePlane(t) {
    t &&
      t.caster.ray &&
      t.point &&
      (this.position.copy(t.point),
      this.remove(this._pickablePlane),
      (this._pickablePlane = new Wi(this._camera, t.caster.ray.direction.clone().negate(), t.point)),
      this.add(this._pickablePlane),
      this.updateBoundingBox());
  }
  dragStart(t) {
    (this.adjustPickablePlane(t), (this.points = []), this.createMeshLine());
  }
  dragging(t) {
    const e = this.worldToLocal(t.point.clone());
    (this.points.push(e), this.updateMeshLine(), this._api.renderingManager.redraw(!1));
  }
  dragEnd() {
    this.points.length < 2 ? this.cancel() : (this.updateBoundingBox(), this.dispatchModifiedEvent());
  }
  end() {
    this.remove(this._pickablePlane);
  }
  cancel() {
    (this.parent.remove(this), this.dispose());
  }
}
class $i extends Ri {
  markupSettings;
  static get Name() {
    return 'freelineMarkup';
  }
  get allowedSnapTypes() {
    return [];
  }
  constructor(t, e, i) {
    (super($i.Name, t, i), (this.markupSettings = e));
  }
  _createMarkup(t) {
    const e = new Gi(this.name, this.markupSettings.color, this.api, t);
    return (this.model.add(e), e);
  }
  add(t, e, i) {
    const n = this._createMarkup(i);
    return (void 0 !== e && (n.color = e), n.from(t), n);
  }
}
class Ki extends oi {
  prefix = '';
  constructor(t, e) {
    (super(t, e),
      this.alignment.set(0.5, 0),
      'custom' === t.lengthUnit
        ? (this._formatter = t.customLengthFormatter)
        : (this._formatter = je(t.lengthUnit, t.decimals)));
  }
  update(t, e) {
    this._unformattedValue = t.distanceTo(e);
    const i = e
        .clone()
        .sub(t)
        .normalize()
        .multiplyScalar(this._unformattedValue / 2),
      n = t.clone().add(i);
    ((this.text = this.prefix + this._formatter(this._unformattedValue)),
      this.updateTexture(),
      this.position.copy(n),
      (this.visible = !0));
  }
}
class Zi extends e {
  api;
  markupSettings;
  label;
  _labelOptions;
  startHandle;
  endHandle;
  minimumLineLength = 1e-5;
  startHandlePositionGeometry = new R(0.15);
  endHandlePositionGeometry = this.startHandlePositionGeometry;
  startHandlePositionMarkerMaterial;
  endHandlePositionMarkerMaterial;
  baseMaterialParameters;
  dashedLineMaterialParameters;
  createMaterials() {
    ((this.startHandlePositionMarkerMaterial = new V({
      color: 0,
      depthTest: !0,
      depthWrite: !0,
      depthFunc: N,
      clippingPlanes: this.api.renderingManager.clippingPlanes,
    })),
      (this.endHandlePositionMarkerMaterial = new V({
        color: 0,
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        clippingPlanes: this.api.renderingManager.clippingPlanes,
      })),
      (this.baseMaterialParameters = {
        color: 0,
        opacity: 0.5,
        linewidth: 1.5,
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        transparent: !0,
        clippingPlanes: this.api.renderingManager.clippingPlanes,
      }),
      (this.dashedLineMaterialParameters = {
        dashed: !0,
        dashSize: 0.5,
        gapSize: 0.2,
        clippingPlanes: this.api.renderingManager.clippingPlanes,
      }));
  }
  globalXStyle = { color: '#fe2929', backgroundColor: '#ffffff', borderColor: '#fe2929' };
  globalYStyle = { color: '#28ce13', backgroundColor: '#ffffff', borderColor: '#28ce13' };
  globalZStyle = { color: '#0000ff', backgroundColor: '#ffffff', borderColor: '#0000ff' };
  blackOnWhiteStyle = { color: '#000000', backgroundColor: '#ffffff', borderColor: '#000000' };
  active = !1;
  endsFlippedByDrag = !1;
  startIntersection;
  endIntersection;
  startSnapType;
  measurementNormal = new t();
  measurementPlane = new O();
  startEdgeLine = new K();
  startEdgePerpendicularPoint = new t();
  endEdgeLine = new K();
  endEdgePerpendicularPoint = new t();
  planeHorizontalDirection = new t();
  endPlaneHorizontalLine = new K();
  snapToLineOrPoint = !1;
  startHandlePosition = new t();
  endHandlePosition = new t();
  startPointEndPlaneProjectionPosition = new t();
  endPlaneIntersectionPoint = new t();
  _vertical = !1;
  axisIndex = 0;
  directionIndex = 0;
  axisLines = new Array(3);
  axisLine3Lines = new Array(3);
  axisLineDirections = new Array(3);
  nonZeroLines = new Array(3);
  textLabels = new Array(3);
  labels = new Array(3);
  showMarkers = !1;
  startHandlePositionMarker;
  endHandlePositionMarker;
  settingSubscriptions = new Map();
  constructor(t, e, i, n, s, r) {
    (super(),
      (this.api = t),
      (this.markupSettings = e),
      (this.label = i),
      (this._labelOptions = n),
      (this.startHandle = s),
      (this.endHandle = r),
      this.createMaterials(),
      this.createLabels(),
      this.createLines(),
      this.updateAllMeasurementText(),
      this.settingSubscriptions.set('lengthUnit', () => this.updateAllMeasurementText()),
      this.settingSubscriptions.set('decimals', () => this.updateAllMeasurementText()),
      this.settingSubscriptions.set('customLengthFormatter', () => this.updateAllMeasurementText()));
    for (const [t, e] of this.settingSubscriptions) this.api.settingsDispatcher.subscribe(t, e);
  }
  setAxisLinesColor(t) {
    for (const e of this.axisLines) e.material.color = t;
    ((this.startHandlePositionMarkerMaterial.color = t), (this.endHandlePositionMarkerMaterial.color = t));
  }
  createLines() {
    ((this.axisLines[0] = this.createLine(this.blackOnWhiteStyle.color, !0)),
      (this.axisLines[1] = this.createLine(this.blackOnWhiteStyle.color, !0)),
      (this.axisLines[2] = this.createLine(this.blackOnWhiteStyle.color, !0)));
    for (let e = 0; e < 3; e++) ((this.axisLine3Lines[e] = new K()), (this.axisLineDirections[e] = new t()));
  }
  createLine(t, e) {
    const i = this.baseMaterialParameters;
    ((i.color = t), e && Object.assign(i, this.dashedLineMaterialParameters));
    const n = new bi(i),
      s = new vi(new Li(), n);
    return ((s.renderOrder = 1), s);
  }
  updateLabelVisibility(t, e) {
    this.textLabels[t].visible = e;
  }
  createLabels() {
    for (let t = 0; t < 3; t++)
      ((this.textLabels[t] = new Ki(this._labelOptions, this.api)),
        (this.textLabels[t].borderMask = Ye.All),
        this.add(this.textLabels[t]));
  }
  start(t) {
    ((this.startIntersection = t),
      this.updateAppearance(),
      this.startHandlePosition.copy(t.point),
      this.endHandlePosition.copy(t.point),
      (this.startSnapType = t.snapType));
  }
  updateAppearance() {
    this.updateLabelColors();
  }
  updateLabelColors() {
    for (let t = 0; t < 3; t++) {
      const e = this.getParallelGlobalAxis(this.axisLineDirections[t]);
      0 === e
        ? this.updateLabelStyle(t, this.globalXStyle, 'X: ')
        : 1 === e
          ? this.updateLabelStyle(t, this.globalYStyle, 'Y: ')
          : 2 === e
            ? this.updateLabelStyle(t, this.globalZStyle, 'Z: ')
            : this.updateLabelStyle(t, this.blackOnWhiteStyle);
    }
  }
  getParallelGlobalAxis(t) {
    return Math.abs(t.x) > 0.999 ? 0 : Math.abs(t.y) > 0.999 ? 1 : Math.abs(t.z) > 0.999 ? 2 : -1;
  }
  updateLabelStyle(t, e, i) {
    switch ((Object.assign(this.textLabels[t], e), t)) {
      case 0:
        this.textLabels[0].prefix = i || 'x*: ';
        break;
      case 1:
        this.textLabels[1].prefix = i || 'y*: ';
        break;
      case 2:
        this.textLabels[2].prefix = i || 'z*: ';
    }
  }
  updateAllMeasurementText() {
    this.updateMeasurementOptions();
    for (const t of this.textLabels) t && (t.updateText(this._labelOptions), t.updateTexture());
  }
  updateMeasurementOptions() {
    this._labelOptions = {
      lengthUnit: this.api.settingsDispatcher.settings.lengthUnit,
      customLengthFormatter: this.api.settingsDispatcher.settings.customLengthFormatter,
      decimals: this.api.settingsDispatcher.settings.decimals,
      modelId: 'markup',
      objectId: this.id,
    };
  }
  update(t) {
    ((this.endIntersection = t),
      (this.snapToLineOrPoint = !1),
      this._vertical && ((this.endIntersection.snapType = 0), (this.endIntersection.normal = Le.up)));
    const e = t.snapType,
      i = t.point,
      n = t.normal,
      s = this.startIntersection.snapType,
      r = this.startIntersection.point,
      a = this.startIntersection.normal,
      o = this.startIntersection.snapLineStart
        ? this.startIntersection.snapLineStart.clone().sub(this.startIntersection.snapLineEnd).normalize()
        : a
          ? a.clone()
          : void 0,
      l = t.snapLineStart ? t.snapLineStart.clone().sub(t.snapLineEnd).normalize() : n ? n.clone() : void 0;
    function c(t) {
      return 1 === t || 3 === t;
    }
    function h(t) {
      return 2 === t || 4 === t;
    }
    (h(s) && h(e)
      ? this.updateForTwoPoints(r, i)
      : c(s) && h(e)
        ? this.updateForLineAndPoint(r, a, o, i)
        : h(s) && c(e)
          ? this.updateForLineAndPoint(i, n, l, r)
          : 0 === s && 0 === e
            ? this.updateForTwoFaces(a, r, n, i)
            : 0 === s && c(e)
              ? this.updateForFaceAndLine(a, r, i, n, l)
              : c(s) && 0 === e
                ? this.updateForFaceAndLine(n, i, r, a, o)
                : c(s) && c(e)
                  ? this.updateForTwoLines(r, a, o, i, n, l)
                  : 0 === s && h(e)
                    ? this.updateForFaceAndPoint(a, r, i)
                    : h(s) && 0 === e && this.updateForFaceAndPoint(n, i, r),
      this.measurementPlane.setFromNormalAndCoplanarPoint(this.measurementNormal, i),
      this.measurementPlane.projectPoint(this.startHandlePosition, this.startPointEndPlaneProjectionPosition),
      this.endPlaneHorizontalLine.set(
        this.startPointEndPlaneProjectionPosition,
        this.startPointEndPlaneProjectionPosition.clone().add(this.planeHorizontalDirection)
      ),
      this.snapToLineOrPoint
        ? this.endPlaneIntersectionPoint.copy(i)
        : this.endPlaneHorizontalLine.closestPointToPoint(i, !1, this.endPlaneIntersectionPoint),
      this.endHandlePosition.copy(i),
      this.startHandlePosition.distanceTo(this.endHandlePosition) < this.minimumLineLength &&
        (this.startPointEndPlaneProjectionPosition.copy(this.startHandlePosition),
        this.endPlaneIntersectionPoint.copy(this.startHandlePosition)),
      this.updateAppearance(),
      this.updatePositions());
  }
  calculatePlaneHorizontalDirection() {
    Math.abs(this.measurementNormal.z) < 0.999999
      ? this.planeHorizontalDirection.crossVectors(Le.up, this.measurementNormal).normalize()
      : (this.planeHorizontalDirection.copy(Le.forward),
        this.startIntersection.model &&
          this.startIntersection.model.root &&
          this.planeHorizontalDirection.applyMatrix4(this.startIntersection.model.root.matrixWorld));
  }
  updateForTwoPoints(t, e) {
    (this.measurementNormal.copy(t).sub(e).normalize(), (this.snapToLineOrPoint = !0));
  }
  updateForLineAndPoint(t, e, i, n) {
    if (this.areDirectionsParallel(i, t.clone().sub(n).normalize()))
      return (this.measurementNormal.copy(i), void this.calculatePlaneHorizontalDirection());
    (this.directionIndex % 2 == 1
      ? (this.startEdgeLine.set(t, t.clone().add(e)), this.measurementNormal.copy(e))
      : (this.startEdgeLine.set(t, t.clone().add(i)),
        this.startEdgeLine.closestPointToPoint(n, !1, this.startEdgePerpendicularPoint),
        this.measurementNormal.copy(n).sub(this.startEdgePerpendicularPoint).normalize()),
      this.calculatePlaneHorizontalDirection());
  }
  updateForTwoLines(t, e, i, n, s, r) {
    const a = this.directionIndex % 3;
    if (a > 0) {
      const t = 1 === a ? s : e;
      (this.measurementNormal.copy(t), this.calculatePlaneHorizontalDirection());
    } else
      this.areDirectionsParallel(i, r)
        ? (this.endEdgeLine.set(n, n.clone().add(r)),
          this.endEdgeLine.closestPointToPoint(this.startHandlePosition, !1, this.endEdgePerpendicularPoint),
          this.measurementNormal.copy(this.endEdgePerpendicularPoint.clone().sub(t).normalize()),
          (this.snapToLineOrPoint = !0))
        : (this.measurementNormal.crossVectors(i, r).normalize(), this.calculatePlaneHorizontalDirection());
  }
  updateForFaceAndPoint(t, e, i) {
    (this.arePointOnTheSamePlane(t, e, i)
      ? this.measurementNormal.copy(e).sub(i).normalize()
      : this.measurementNormal.copy(t),
      (this.snapToLineOrPoint = !0));
  }
  updateForTwoFaces(t, e, i, n) {
    (this.areDirectionsParallel(t, i)
      ? this.arePointOnTheSamePlane(t, e, n)
        ? this.measurementNormal.copy(e).sub(n).normalize()
        : this.measurementNormal.copy(t)
      : this.measurementNormal.copy(e).sub(n).normalize(),
      (this.snapToLineOrPoint = !0));
  }
  arePointOnTheSamePlane(t, e, i) {
    return Math.abs(this.measurementPlane.setFromNormalAndCoplanarPoint(t, e).distanceToPoint(i)) < 0.001;
  }
  areDirectionsParallel(t, e) {
    return Math.abs(t.dot(e)) > 0.999;
  }
  updateForFaceAndLine(t, e, i, n, s) {
    (this.arePointOnTheSamePlane(t, e, i)
      ? !n || this.areDirectionsParallel(n, t)
        ? this.measurementNormal.crossVectors(s, t).normalize()
        : this.measurementNormal.copy(n)
      : this.areDirectionsOrthogonal(t, s)
        ? this.measurementNormal.copy(t)
        : this.measurementNormal.copy(e).sub(i).normalize(),
      this.planeHorizontalDirection.crossVectors(s, this.measurementNormal).normalize(),
      this.planeHorizontalDirection.equals(Le.zero) && this.planeHorizontalDirection.copy(n));
  }
  areDirectionsOrthogonal(t, e) {
    return Math.abs(t.dot(e)) < 0.01;
  }
  updatePositions() {
    (this.updateAxisLinePositions(), this.clearMainLinePosition(this.axisIndex));
  }
  updateAxisLinePositions() {
    (this.updateAxisLinePosition(0, this.startHandlePosition, this.startPointEndPlaneProjectionPosition),
      this.updateAxisLinePosition(1, this.startPointEndPlaneProjectionPosition, this.endPlaneIntersectionPoint),
      this.updateAxisLinePosition(2, this.endPlaneIntersectionPoint, this.endHandlePosition));
  }
  updateAxisLinePosition(t, e, i) {
    this.updateLineCalculations(t, e, i);
    const n = this.worldToLocal(e.clone()),
      s = this.worldToLocal(i.clone());
    e.distanceTo(i) < this.minimumLineLength
      ? (this.axisLines[t].parent && this.removeFromMarkup(t),
        (this.nonZeroLines[t] = !1),
        this.updateLabelVisibility(t, !1))
      : ((this.nonZeroLines[t] = !0),
        this.updateLabelPosition(t, n, s),
        this.active ? this.updateLabelVisibility(t, !0) : this.updateLabelVisibility(t, !1),
        this.addToMarkup(t),
        this.axisLines[t].update([n, s]));
  }
  updateLineCalculations(t, e, i) {
    (this.axisLine3Lines[t].set(e, i),
      this.axisLine3Lines[t].delta(this.axisLineDirections[t]),
      this.axisLineDirections[t].normalize());
  }
  addToMarkup(t) {
    this.add(this.axisLines[t]);
  }
  removeFromMarkup(t) {
    this.remove(this.axisLines[t]);
  }
  updateLabelPosition(t, e, i) {
    (this.textLabels[t].update(e, i), (this.labels[t] = this.textLabels[t].text));
  }
  clearMainLinePosition(t) {
    (this.removeFromMarkup(t),
      this.label && this.label.update(this.axisLine3Lines[t].start, this.axisLine3Lines[t].end),
      this.updateLabelVisibility(t, !1),
      this.api.renderingManager.redraw(!1));
  }
  getMainLine() {
    return this.axisLine3Lines[this.axisIndex];
  }
  end() {
    (this.updateAppearance(),
      this.updatePositions(),
      this.createPointMarkerGeometry(),
      this.updateMarkerPositions(),
      (this.showMarkers = !0),
      this.addLocalMarkers());
  }
  createPointMarkerGeometry() {
    ((this.startHandlePositionMarker = Re(
      this.startHandlePositionGeometry,
      this.startHandlePositionMarkerMaterial,
      this.api
    )),
      (this.endHandlePositionMarker = Re(
        this.endHandlePositionGeometry,
        this.endHandlePositionMarkerMaterial,
        this.api
      )));
  }
  updateMarkerPositions() {
    (this.worldToLocal(this.startHandlePositionMarker.position.copy(this.startHandlePosition)),
      this.worldToLocal(this.endHandlePositionMarker.position.copy(this.endHandlePosition)));
  }
  addLocalMarkers() {
    (this.removeAllMarkers(),
      this.showMarkers &&
        (1 === this.axisIndex
          ? (this.nonZeroLines[2] && this.add(this.startHandlePositionMarker),
            this.nonZeroLines[1] && this.add(this.endHandlePositionMarker))
          : 2 === this.axisIndex
            ? this.nonZeroLines[2] && this.add(this.startHandlePositionMarker)
            : 0 === this.axisIndex && this.nonZeroLines[1] && this.add(this.endHandlePositionMarker)));
  }
  removeAllMarkers() {
    (this.remove(this.startHandlePositionMarker), this.remove(this.endHandlePositionMarker));
  }
  updateStartHandle(t) {
    this.startHandle = t;
  }
  updateEndHandle(t) {
    this.endHandle = t;
  }
  dragStart(e) {
    if (
      (e.origin === this.startHandle && !1 === this.endsFlippedByDrag) ||
      (e.origin === this.endHandle && !0 === this.endsFlippedByDrag)
    ) {
      const e = this.startIntersection;
      ((this.startIntersection = this.endIntersection), (this.endIntersection = e));
      const i = new t();
      (i.copy(this.startHandlePosition),
        this.startHandlePosition.copy(this.endHandlePosition),
        this.endHandlePosition.copy(i),
        (this.endsFlippedByDrag = !this.endsFlippedByDrag));
    }
    ((this.showMarkers = !1), this.removeAllMarkers(), this.api.renderingManager.redraw(!1));
  }
  dragging(t) {
    t && t.intersection ? this.update(t.intersection) : this.update(this.endIntersection);
  }
  dragEnd() {
    (this.updateMarkerPositions(), (this.showMarkers = !0), this.addLocalMarkers());
  }
  onSelectionUpdate() {
    ((this.active = !0),
      this.updateAppearance(),
      this.updatePositions(),
      (this.showMarkers = !0),
      this.updateMarkerVisibility());
  }
  updateMarkerVisibility() {
    (this.removeAllMarkers(), !0 === this.showMarkers && this.addLocalMarkers());
  }
  onDeselectionUpdate() {
    this.active &&
      ((this.active = !1),
      this.updateAppearance(),
      this.updatePositions(),
      (this.showMarkers = !0),
      this.updateMarkerVisibility());
  }
  switchAxis() {
    (this.nonZeroLines[(this.axisIndex + 1) % 3]
      ? (this.axisIndex = (this.axisIndex + 1) % 3)
      : this.nonZeroLines[(this.axisIndex + 2) % 3]
        ? (this.axisIndex = (this.axisIndex + 2) % 3)
        : this.nonZeroLines[(this.axisIndex + 3) % 3] && (this.axisIndex = (this.axisIndex + 3) % 3),
      this.addAllLocalLines(),
      this.updatePositions());
  }
  switchDirection() {
    (this.directionIndex++, this.update(this.endIntersection));
  }
  set vertical(t) {
    ((this._vertical = t), this.update(this.endIntersection));
  }
  addAllLocalLines() {
    this.axisLines[0].parent && this.removeFromMarkup(0);
    for (let t = 1; t < 3; t++) !this.axisLines[t].parent && this.nonZeroLines[t] && this.addToMarkup(t);
  }
  dispose() {
    for (const t of this.textLabels) t && t.dispose();
    (this.startHandlePositionGeometry.dispose(),
      this.endHandlePositionGeometry.dispose(),
      this.startHandlePositionMarkerMaterial.dispose(),
      this.endHandlePositionMarkerMaterial.dispose());
    for (const t of this.axisLines) (t.material && t.material.dispose(), t.geometry && t.geometry.dispose());
    this.clear();
    for (const [t, e] of this.settingSubscriptions) this.api.settingsDispatcher.unsubscribe(t, e);
  }
}
var qi,
  Yi = {};
var Xi,
  Ji,
  Qi =
    (qi ||
      ((qi = 1),
      (Xi = Yi),
      Object.defineProperty(Xi, '__esModule', { value: !0 }),
      ((Ji = Xi.Key || (Xi.Key = {})).Unidentified = 'Unidentified'),
      (Ji.Alt = 'Alt'),
      (Ji.AltGraph = 'AltGraph'),
      (Ji.CapsLock = 'CapsLock'),
      (Ji.Control = 'Control'),
      (Ji.Fn = 'Fn'),
      (Ji.FnLock = 'FnLock'),
      (Ji.Hyper = 'Hyper'),
      (Ji.Meta = 'Meta'),
      (Ji.NumLock = 'NumLock'),
      (Ji.ScrollLock = 'ScrollLock'),
      (Ji.Shift = 'Shift'),
      (Ji.Super = 'Super'),
      (Ji.Symbol = 'Symbol'),
      (Ji.SymbolLock = 'SymbolLock'),
      (Ji.Enter = 'Enter'),
      (Ji.Tab = 'Tab'),
      (Ji.ArrowDown = 'ArrowDown'),
      (Ji.ArrowLeft = 'ArrowLeft'),
      (Ji.ArrowRight = 'ArrowRight'),
      (Ji.ArrowUp = 'ArrowUp'),
      (Ji.End = 'End'),
      (Ji.Home = 'Home'),
      (Ji.PageDown = 'PageDown'),
      (Ji.PageUp = 'PageUp'),
      (Ji.Backspace = 'Backspace'),
      (Ji.Clear = 'Clear'),
      (Ji.Copy = 'Copy'),
      (Ji.CrSel = 'CrSel'),
      (Ji.Cut = 'Cut'),
      (Ji.Delete = 'Delete'),
      (Ji.EraseEof = 'EraseEof'),
      (Ji.ExSel = 'ExSel'),
      (Ji.Insert = 'Insert'),
      (Ji.Paste = 'Paste'),
      (Ji.Redo = 'Redo'),
      (Ji.Undo = 'Undo'),
      (Ji.Accept = 'Accept'),
      (Ji.Again = 'Again'),
      (Ji.Attn = 'Attn'),
      (Ji.Cancel = 'Cancel'),
      (Ji.ContextMenu = 'ContextMenu'),
      (Ji.Escape = 'Escape'),
      (Ji.Execute = 'Execute'),
      (Ji.Find = 'Find'),
      (Ji.Finish = 'Finish'),
      (Ji.Help = 'Help'),
      (Ji.Pause = 'Pause'),
      (Ji.Play = 'Play'),
      (Ji.Props = 'Props'),
      (Ji.Select = 'Select'),
      (Ji.ZoomIn = 'ZoomIn'),
      (Ji.ZoomOut = 'ZoomOut'),
      (Ji.BrightnessDown = 'BrightnessDown'),
      (Ji.BrightnessUp = 'BrightnessUp'),
      (Ji.Eject = 'Eject'),
      (Ji.LogOff = 'LogOff'),
      (Ji.Power = 'Power'),
      (Ji.PowerOff = 'PowerOff'),
      (Ji.PrintScreen = 'PrintScreen'),
      (Ji.Hibernate = 'Hibernate'),
      (Ji.Standby = 'Standby'),
      (Ji.WakeUp = 'WakeUp'),
      (Ji.AllCandidates = 'AllCandidates'),
      (Ji.Alphanumeric = 'Alphanumeric'),
      (Ji.CodeInput = 'CodeInput'),
      (Ji.Compose = 'Compose'),
      (Ji.Convert = 'Convert'),
      (Ji.Dead = 'Dead'),
      (Ji.FinalMode = 'FinalMode'),
      (Ji.GroupFirst = 'GroupFirst'),
      (Ji.GroupLast = 'GroupLast'),
      (Ji.GroupNext = 'GroupNext'),
      (Ji.GroupPrevious = 'GroupPrevious'),
      (Ji.ModeChange = 'ModeChange'),
      (Ji.NextCandidate = 'NextCandidate'),
      (Ji.NonConvert = 'NonConvert'),
      (Ji.PreviousCandidate = 'PreviousCandidate'),
      (Ji.Process = 'Process'),
      (Ji.SingleCandidate = 'SingleCandidate'),
      (Ji.HangulMode = 'HangulMode'),
      (Ji.HanjaMode = 'HanjaMode'),
      (Ji.JunjaMode = 'JunjaMode'),
      (Ji.Eisu = 'Eisu'),
      (Ji.Hankaku = 'Hankaku'),
      (Ji.Hiragana = 'Hiragana'),
      (Ji.HiraganaKatakana = 'HiraganaKatakana'),
      (Ji.KanaMode = 'KanaMode'),
      (Ji.KanjiMode = 'KanjiMode'),
      (Ji.Katakana = 'Katakana'),
      (Ji.Romaji = 'Romaji'),
      (Ji.Zenkaku = 'Zenkaku'),
      (Ji.ZenkakuHanaku = 'ZenkakuHanaku'),
      (Ji.F1 = 'F1'),
      (Ji.F2 = 'F2'),
      (Ji.F3 = 'F3'),
      (Ji.F4 = 'F4'),
      (Ji.F5 = 'F5'),
      (Ji.F6 = 'F6'),
      (Ji.F7 = 'F7'),
      (Ji.F8 = 'F8'),
      (Ji.F9 = 'F9'),
      (Ji.F10 = 'F10'),
      (Ji.F11 = 'F11'),
      (Ji.F12 = 'F12'),
      (Ji.F13 = 'F13'),
      (Ji.F14 = 'F14'),
      (Ji.F15 = 'F15'),
      (Ji.F16 = 'F16'),
      (Ji.F17 = 'F17'),
      (Ji.F18 = 'F18'),
      (Ji.F19 = 'F19'),
      (Ji.F20 = 'F20'),
      (Ji.Soft1 = 'Soft1'),
      (Ji.Soft2 = 'Soft2'),
      (Ji.Soft3 = 'Soft3'),
      (Ji.Soft4 = 'Soft4'),
      (Ji.AppSwitch = 'AppSwitch'),
      (Ji.Call = 'Call'),
      (Ji.Camera = 'Camera'),
      (Ji.CameraFocus = 'CameraFocus'),
      (Ji.EndCall = 'EndCall'),
      (Ji.GoBack = 'GoBack'),
      (Ji.GoHome = 'GoHome'),
      (Ji.HeadsetHook = 'HeadsetHook'),
      (Ji.LastNumberRedial = 'LastNumberRedial'),
      (Ji.Notification = 'Notification'),
      (Ji.MannerMode = 'MannerMode'),
      (Ji.VoiceDial = 'VoiceDial'),
      (Ji.ChannelDown = 'ChannelDown'),
      (Ji.ChannelUp = 'ChannelUp'),
      (Ji.MediaFastForward = 'MediaFastForward'),
      (Ji.MediaPause = 'MediaPause'),
      (Ji.MediaPlay = 'MediaPlay'),
      (Ji.MediaPlayPause = 'MediaPlayPause'),
      (Ji.MediaRecord = 'MediaRecord'),
      (Ji.MediaRewind = 'MediaRewind'),
      (Ji.MediaStop = 'MediaStop'),
      (Ji.MediaTrackNext = 'MediaTrackNext'),
      (Ji.MediaTrackPrevious = 'MediaTrackPrevious'),
      (Ji.AudioBalanceLeft = 'AudioBalanceLeft'),
      (Ji.AudioBalanceRight = 'AudioBalanceRight'),
      (Ji.AudioBassDown = 'AudioBassDown'),
      (Ji.AudioBassBoostDown = 'AudioBassBoostDown'),
      (Ji.AudioBassBoostToggle = 'AudioBassBoostToggle'),
      (Ji.AudioBassBoostUp = 'AudioBassBoostUp'),
      (Ji.AudioBassUp = 'AudioBassUp'),
      (Ji.AudioFaderFront = 'AudioFaderFront'),
      (Ji.AudioFaderRear = 'AudioFaderRear'),
      (Ji.AudioSurroundModeNext = 'AudioSurroundModeNext'),
      (Ji.AudioTrebleDown = 'AudioTrebleDown'),
      (Ji.AudioTrebleUp = 'AudioTrebleUp'),
      (Ji.AudioVolumeDown = 'AudioVolumeDown'),
      (Ji.AudioVolumeMute = 'AudioVolumeMute'),
      (Ji.AudioVolumeUp = 'AudioVolumeUp'),
      (Ji.MicrophoneToggle = 'MicrophoneToggle'),
      (Ji.MicrophoneVolumeDown = 'MicrophoneVolumeDown'),
      (Ji.MicrophoneVolumeMute = 'MicrophoneVolumeMute'),
      (Ji.MicrophoneVolumeUp = 'MicrophoneVolumeUp'),
      (Ji.TV = 'TV'),
      (Ji.TV3DMode = 'TV3DMode'),
      (Ji.TVAntennaCable = 'TVAntennaCable'),
      (Ji.TVAudioDescription = 'TVAudioDescription'),
      (Ji.TVAudioDescriptionMixDown = 'TVAudioDescriptionMixDown'),
      (Ji.TVAudioDescriptionMixUp = 'TVAudioDescriptionMixUp'),
      (Ji.TVContentsMenu = 'TVContentsMenu'),
      (Ji.TVDataService = 'TVDataService'),
      (Ji.TVInput = 'TVInput'),
      (Ji.TVInputComponent1 = 'TVInputComponent1'),
      (Ji.TVInputComponent2 = 'TVInputComponent2'),
      (Ji.TVInputComposite1 = 'TVInputComposite1'),
      (Ji.TVInputComposite2 = 'TVInputComposite2'),
      (Ji.TVInputHDMI1 = 'TVInputHDMI1'),
      (Ji.TVInputHDMI2 = 'TVInputHDMI2'),
      (Ji.TVInputHDMI3 = 'TVInputHDMI3'),
      (Ji.TVInputHDMI4 = 'TVInputHDMI4'),
      (Ji.TVInputVGA1 = 'TVInputVGA1'),
      (Ji.TVMediaContext = 'TVMediaContext'),
      (Ji.TVNetwork = 'TVNetwork'),
      (Ji.TVNumberEntry = 'TVNumberEntry'),
      (Ji.TVPower = 'TVPower'),
      (Ji.TVRadioService = 'TVRadioService'),
      (Ji.TVSatellite = 'TVSatellite'),
      (Ji.TVSatelliteBS = 'TVSatelliteBS'),
      (Ji.TVSatelliteCS = 'TVSatelliteCS'),
      (Ji.TVSatelliteToggle = 'TVSatelliteToggle'),
      (Ji.TVTerrestrialAnalog = 'TVTerrestrialAnalog'),
      (Ji.TVTerrestrialDigital = 'TVTerrestrialDigital'),
      (Ji.TVTimer = 'TVTimer'),
      (Ji.AVRInput = 'AVRInput'),
      (Ji.AVRPower = 'AVRPower'),
      (Ji.ColorF0Red = 'ColorF0Red'),
      (Ji.ColorF1Green = 'ColorF1Green'),
      (Ji.ColorF2Yellow = 'ColorF2Yellow'),
      (Ji.ColorF3Blue = 'ColorF3Blue'),
      (Ji.ColorF4Grey = 'ColorF4Grey'),
      (Ji.ColorF5Brown = 'ColorF5Brown'),
      (Ji.ClosedCaptionToggle = 'ClosedCaptionToggle'),
      (Ji.Dimmer = 'Dimmer'),
      (Ji.DisplaySwap = 'DisplaySwap'),
      (Ji.DVR = 'DVR'),
      (Ji.Exit = 'Exit'),
      (Ji.FavoriteClear0 = 'FavoriteClear0'),
      (Ji.FavoriteClear1 = 'FavoriteClear1'),
      (Ji.FavoriteClear2 = 'FavoriteClear2'),
      (Ji.FavoriteClear3 = 'FavoriteClear3'),
      (Ji.FavoriteRecall0 = 'FavoriteRecall0'),
      (Ji.FavoriteRecall1 = 'FavoriteRecall1'),
      (Ji.FavoriteRecall2 = 'FavoriteRecall2'),
      (Ji.FavoriteRecall3 = 'FavoriteRecall3'),
      (Ji.FavoriteStore0 = 'FavoriteStore0'),
      (Ji.FavoriteStore1 = 'FavoriteStore1'),
      (Ji.FavoriteStore2 = 'FavoriteStore2'),
      (Ji.FavoriteStore3 = 'FavoriteStore3'),
      (Ji.Guide = 'Guide'),
      (Ji.GuideNextDay = 'GuideNextDay'),
      (Ji.GuidePreviousDay = 'GuidePreviousDay'),
      (Ji.Info = 'Info'),
      (Ji.InstantReplay = 'InstantReplay'),
      (Ji.Link = 'Link'),
      (Ji.ListProgram = 'ListProgram'),
      (Ji.LiveContent = 'LiveContent'),
      (Ji.Lock = 'Lock'),
      (Ji.MediaApps = 'MediaApps'),
      (Ji.MediaAudioTrack = 'MediaAudioTrack'),
      (Ji.MediaLast = 'MediaLast'),
      (Ji.MediaSkipBackward = 'MediaSkipBackward'),
      (Ji.MediaSkipForward = 'MediaSkipForward'),
      (Ji.MediaStepBackward = 'MediaStepBackward'),
      (Ji.MediaStepForward = 'MediaStepForward'),
      (Ji.MediaTopMenu = 'MediaTopMenu'),
      (Ji.NavigateIn = 'NavigateIn'),
      (Ji.NavigateNext = 'NavigateNext'),
      (Ji.NavigateOut = 'NavigateOut'),
      (Ji.NavigatePrevious = 'NavigatePrevious'),
      (Ji.NextFavoriteChannel = 'NextFavoriteChannel'),
      (Ji.NextUserProfile = 'NextUserProfile'),
      (Ji.OnDemand = 'OnDemand'),
      (Ji.Pairing = 'Pairing'),
      (Ji.PinPDown = 'PinPDown'),
      (Ji.PinPMove = 'PinPMove'),
      (Ji.PinPToggle = 'PinPToggle'),
      (Ji.PinPUp = 'PinPUp'),
      (Ji.PlaySpeedDown = 'PlaySpeedDown'),
      (Ji.PlaySpeedReset = 'PlaySpeedReset'),
      (Ji.PlaySpeedUp = 'PlaySpeedUp'),
      (Ji.RandomToggle = 'RandomToggle'),
      (Ji.RcLowBattery = 'RcLowBattery'),
      (Ji.RecordSpeedNext = 'RecordSpeedNext'),
      (Ji.RfBypass = 'RfBypass'),
      (Ji.ScanChannelsToggle = 'ScanChannelsToggle'),
      (Ji.ScreenModeNext = 'ScreenModeNext'),
      (Ji.Settings = 'Settings'),
      (Ji.SplitScreenToggle = 'SplitScreenToggle'),
      (Ji.STBInput = 'STBInput'),
      (Ji.STBPower = 'STBPower'),
      (Ji.Subtitle = 'Subtitle'),
      (Ji.Teletext = 'Teletext'),
      (Ji.VideoModeNext = 'VideoModeNext'),
      (Ji.Wink = 'Wink'),
      (Ji.ZoomToggle = 'ZoomToggle'),
      (Ji.SpeechCorrectionList = 'SpeechCorrectionList'),
      (Ji.SpeechInputToggle = 'SpeechInputToggle'),
      (Ji.Close = 'Close'),
      (Ji.New = 'New'),
      (Ji.Open = 'Open'),
      (Ji.Print = 'Print'),
      (Ji.Save = 'Save'),
      (Ji.SpellCheck = 'SpellCheck'),
      (Ji.MailForward = 'MailForward'),
      (Ji.MailReply = 'MailReply'),
      (Ji.MailSend = 'MailSend'),
      (Ji.LaunchCalculator = 'LaunchCalculator'),
      (Ji.LaunchCalendar = 'LaunchCalendar'),
      (Ji.LaunchContacts = 'LaunchContacts'),
      (Ji.LaunchMail = 'LaunchMail'),
      (Ji.LaunchMediaPlayer = 'LaunchMediaPlayer'),
      (Ji.LaunchMusicPlayer = 'LaunchMusicPlayer'),
      (Ji.LaunchMyComputer = 'LaunchMyComputer'),
      (Ji.LaunchPhone = 'LaunchPhone'),
      (Ji.LaunchScreenSaver = 'LaunchScreenSaver'),
      (Ji.LaunchSpreadsheet = 'LaunchSpreadsheet'),
      (Ji.LaunchWebBrowser = 'LaunchWebBrowser'),
      (Ji.LaunchWebCam = 'LaunchWebCam'),
      (Ji.LaunchWordProcessor = 'LaunchWordProcessor'),
      (Ji.LaunchApplication1 = 'LaunchApplication1'),
      (Ji.LaunchApplication2 = 'LaunchApplication2'),
      (Ji.LaunchApplication3 = 'LaunchApplication3'),
      (Ji.LaunchApplication4 = 'LaunchApplication4'),
      (Ji.LaunchApplication5 = 'LaunchApplication5'),
      (Ji.LaunchApplication6 = 'LaunchApplication6'),
      (Ji.LaunchApplication7 = 'LaunchApplication7'),
      (Ji.LaunchApplication8 = 'LaunchApplication8'),
      (Ji.LaunchApplication9 = 'LaunchApplication9'),
      (Ji.LaunchApplication10 = 'LaunchApplication10'),
      (Ji.LaunchApplication11 = 'LaunchApplication11'),
      (Ji.LaunchApplication12 = 'LaunchApplication12'),
      (Ji.LaunchApplication13 = 'LaunchApplication13'),
      (Ji.LaunchApplication14 = 'LaunchApplication14'),
      (Ji.LaunchApplication15 = 'LaunchApplication15'),
      (Ji.LaunchApplication16 = 'LaunchApplication16'),
      (Ji.BrowserBack = 'BrowserBack'),
      (Ji.BrowserFavorites = 'BrowserFavorites'),
      (Ji.BrowserForward = 'BrowserForward'),
      (Ji.BrowserHome = 'BrowserHome'),
      (Ji.BrowserRefresh = 'BrowserRefresh'),
      (Ji.BrowserSearch = 'BrowserSearch'),
      (Ji.BrowserStop = 'BrowserStop'),
      (Ji.Decimal = 'Decimal'),
      (Ji.Key11 = 'Key11'),
      (Ji.Key12 = 'Key12'),
      (Ji.Multiply = 'Multiply'),
      (Ji.Add = 'Add'),
      (Ji.Divide = 'Divide'),
      (Ji.Subtract = 'Subtract'),
      (Ji.Separator = 'Separator')),
    Yi);
class tn extends Mi {
  chosenLineStyle = { color: '#ffffff', backgroundColor: '#000000' };
  activeMainStyle = { color: '#ffcc02', backgroundColor: '#363545' };
  static lastUsedMeasurement;
  arrowMaterial;
  startArrowMarker;
  endArrowMarker;
  startScreenPos = new t();
  endScreenPos = new t();
  markupSettings;
  measurementLines;
  label;
  keySubscription;
  _update = { startPoint: !1, endPoint: !1 };
  _labelOptions;
  onSelected;
  constructor(t, e, i, n, s) {
    (super(t, e, i, new R(0.25), void 0, s),
      (this.markupSettings = n),
      (this.arrowMaterial = new V({
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        transparent: !1,
        clippingPlanes: this._api.renderingManager.clippingPlanes,
      })),
      this.coloredMaterials.push(this.arrowMaterial),
      this.applyColor(e),
      this.createArrows(),
      this.createAxisLines(),
      this.measurementLines.setAxisLinesColor(this._api.settingsDispatcher.settings.color),
      this.updateAllMeasurementText(),
      this.settingSubscriptions.set('lengthUnit', () => this.updateAllMeasurementText()),
      this.settingSubscriptions.set('decimals', () => this.updateAllMeasurementText()),
      this.settingSubscriptions.set('customLengthFormatter', () => this.updateAllMeasurementText()),
      this.settingSubscriptions.set('color', () => {
        this.measurementLines.setAxisLinesColor(this._api.settingsDispatcher.settings.color);
      }),
      this.subscribeToSettings());
  }
  pickSnapped(t, e, i) {
    if (e.includes(1)) {
      const e = i.length;
      if ((this._line.raycast(t, i), i[e])) {
        const n = i[e];
        ((n.snapType = 1),
          (n.object = this),
          (n.model = this.parent),
          (n.snapLineStart = this.getMainLine().start),
          (n.snapLineEnd = this.getMainLine().end),
          (n.caster = t),
          (n.pickPriority = 1));
      }
    }
    e.includes(2) &&
      (this.pickPointSnapped(t, this.startPick.point, i),
      this.pickPointSnapped(t, this.endPick.point, i),
      this.pickPointSnapped(t, this.getMainLine().start, i),
      this.pickPointSnapped(t, this.getMainLine().end, i));
  }
  getLabel() {
    return this.label;
  }
  getAxisLinesLabels() {
    return this.measurementLines.textLabels;
  }
  createAxisLines() {
    (this.updateMeasurementOptions(),
      (this.measurementLines = new Zi(
        this._api,
        this.markupSettings,
        this.label,
        this._labelOptions,
        this.startHandle,
        this.endHandle
      )),
      this.add(this.measurementLines));
  }
  createArrows() {
    this.coloredMaterials.push(this.arrowMaterial);
    const t = We(1.2);
    ((this.startArrowMarker = this.createArrow(t)),
      (this.endArrowMarker = this.createArrow(t)),
      (this.startArrowMarker.visible = !1),
      (this.endArrowMarker.visible = !1));
  }
  createArrow(t) {
    const e = Re(t, this.arrowMaterial, this._api, this.adjustArrowScale);
    return ((e.renderOrder = 1), this.add(e), e);
  }
  adjustArrowScale = (t) => {
    if (this.endArrowMarker.position.equals(Le.zero)) return t;
    (this.startArrowMarker.getWorldPosition(this.startScreenPos).project(this._api.camera),
      this.endArrowMarker.getWorldPosition(this.endScreenPos).project(this._api.camera),
      (this.startScreenPos.z = this.endScreenPos.z = 0));
    const e = this.startScreenPos.distanceTo(this.endScreenPos);
    return t * Z.clamp(5 * e, 0, 1);
  };
  updateLine(t, e) {
    (this._line.update([t, e]), this.updateArrowMarkers(t, e));
  }
  updateArrowMarkers(t, e) {
    (this.startArrowMarker.position.copy(t),
      this.startArrowMarker.lookAt(this.localToWorld(e.clone())),
      this.endArrowMarker.position.copy(e),
      this.endArrowMarker.lookAt(this.localToWorld(t.clone())),
      (this.startArrowMarker.visible = !0),
      (this.endArrowMarker.visible = !0));
  }
  activeCallback() {
    (super.activeCallback(),
      this.selected
        ? ((tn.lastUsedMeasurement = this),
          this.measurementLines.onSelectionUpdate(),
          this.updateLabelAppearance(),
          this.onSelected())
        : (this.measurementLines.onDeselectionUpdate(), this.updateLabelAppearance()),
      this.label.updateTexture());
  }
  applyColor(t) {
    (super.applyColor(t), this.label && this.label.updateTexture());
  }
  set vertical(t) {
    ((this.measurementLines.vertical = t),
      this.updateMeasurement(),
      this.moveMainLineAndText(),
      this.updateLabelAppearance(),
      this._api.renderingManager.redraw(!1));
  }
  get axisIndex() {
    return this.measurementLines.axisIndex;
  }
  get directionIndex() {
    return this.measurementLines.directionIndex;
  }
  switchAxis() {
    (this.measurementLines.switchAxis(), this.moveMainLineAndText());
  }
  switchDirection() {
    (this.measurementLines.switchDirection(), this.moveMainLineAndText());
  }
  getMainLine() {
    return this.measurementLines.getMainLine();
  }
  updateStartPoint(t) {
    (this.startHandle ||
      ((this.startHandle = Re(this._startGeometry, this._handleMaterial, this._api)),
      gi(this._api, this.startHandle, this),
      this.add(this.startHandle),
      this.measurementLines.updateStartHandle(this.startHandle),
      this.startHandle.position.copy(this.worldToLocal(t.point.clone())),
      this.startArrowMarker.position.copy(this.worldToLocal(t.point.clone()))),
      (this.startPick = t),
      (this._update.startPoint = !0));
  }
  updateEndPoint(t) {
    (this.endHandle ||
      ((this.endHandle = Re(this._endGeometry, this._handleMaterial, this._api)),
      gi(this._api, this.endHandle, this),
      this.add(this.endHandle),
      this.measurementLines.updateEndHandle(this.endHandle)),
      (this.endPick = t),
      (this._update.endPoint = !0));
  }
  updateMeasurementOptions() {
    this._labelOptions = {
      lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
      customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
      decimals: this._api.settingsDispatcher.settings.decimals,
      modelId: 'markup',
      objectId: this.id,
    };
  }
  updateMeasurementText(t, e) {
    (this.updateMeasurementOptions(),
      this.label ||
        ((this.label = new Ki(this._labelOptions, this._api)), this.add(this.label), this.updateLabelAppearance()),
      this.label.update(t, e));
  }
  updateAllMeasurementText() {
    (this.updateMeasurementOptions(),
      this.label && (this.label.updateText(this._labelOptions), this.label.updateTexture()),
      this._api.renderingManager.redraw(!1));
  }
  updatePositions({ startPositionWorld: e, endPositionWorld: i }) {
    let n = this.startHandle.position.clone(),
      s = this.endHandle.position.clone();
    return (
      this.position.equals(new t()) && (this.position.copy(e.clone()), this.updateMatrixWorld(!0)),
      this._update.startPoint &&
        ((n = this.worldToLocal(e.clone())), this.startHandle.position.copy(n), (this._update.startPoint = !1)),
      this._update.endPoint &&
        ((s = this.worldToLocal(i.clone())), this.endHandle.position.copy(s), (this._update.endPoint = !1)),
      { startPositionLocal: n, endPositionLocal: s }
    );
  }
  updateMeasurement() {
    const t = this.getMeasurementWorldPositions(this.startPick, this.endPick),
      e = this.updatePositions(t);
    (this.updateMeasurementText(e.startPositionLocal, e.endPositionLocal),
      this.updateLine(e.startPositionLocal, e.endPositionLocal),
      this.updateBoundingBox());
  }
  moveMainLineAndText() {
    const t = this.measurementLines.getMainLine(),
      e = this.worldToLocal(t.start.clone()),
      i = this.worldToLocal(t.end.clone());
    (this.label.update(e, i), this.updateLine(e, i));
  }
  updateLabelAppearance() {
    if (this.label)
      if (this.selected) Object.assign(this.label, this.activeMainStyle);
      else {
        const t = Ge(this.color);
        (Object.assign(this.chosenLineStyle, {
          color: t < 0.5 ? '#ffffff' : '#000000',
          backgroundColor: '#' + this.color.getHexString(),
        }),
          Object.assign(this.label, this.chosenLineStyle));
      }
  }
  dispose() {
    (this.label && this.label.dispose(),
      this.measurementLines.dispose(),
      super.dispose(),
      this.keySubscription && this.keySubscription.unsubscribe());
  }
  getPlanePoint = (e, i) => {
    const n = new t();
    let s = new D(i, e.normal.clone().negate());
    return (s.intersectPlane(e, n) || ((s = new D(i, e.normal.clone())), s.intersectPlane(e, n)), n);
  };
  getRayPoint = (e, i, n) => {
    const s = new t(),
      r = new D(i);
    return (r.lookAt(e), r.closestPointToPoint(n, s), s);
  };
  getTargetPosition(t, e) {
    switch (e.snapType) {
      case 1:
        return this.getRayPoint(e.snapLineStart, e.snapLineEnd, t);
      case 0:
        return this.getPlanePoint(new O().setFromNormalAndCoplanarPoint(e.normal, e.point), t);
      case 2:
        return e.point.clone();
    }
  }
  getMeasurementWorldPositions = (t, e) => ({ startPositionWorld: t.point, endPositionWorld: e.point });
  start(t) {
    ((tn.lastUsedMeasurement = this),
      this.updateStartPoint(t),
      (this.startHandle.visible = !0),
      this.measurementLines.start(t),
      this._api.renderingManager.redraw(!1),
      (this.isEditing = !0));
  }
  update(t) {
    ((this.startHandle.visible = !0),
      this.updateEndPoint(t),
      (this.endHandle.visible = !1),
      this.updateMeasurement(),
      this.measurementLines.update(t),
      this.moveMainLineAndText(),
      this.updateLabelAppearance(),
      this._api.renderingManager.redraw(!1));
  }
  end() {
    ((this.isEditing = !1), this.measurementLines.end(), this.completeIfValidEndPick());
  }
  completeIfValidEndPick() {
    this.endPickObjectNotCreated()
      ? this.cancel()
      : (this.showHandles(this.selected), this.updateBoundingBox(), this.dispatchModifiedEvent());
  }
  endPickObjectNotCreated() {
    return void 0 === this.endPick;
  }
  dragStart(t) {
    (this._api.cursor && (this._api.cursor.unsubscribe(), this._api.cursor.subscribe()),
      t.origin === this.startHandle ? (this.startHandle.visible = !1) : (this.endHandle.visible = !1),
      this.measurementLines.dragStart(t),
      (this.isEditing = !0));
  }
  dragging(t) {
    (t && t.intersection && void 0 === t.intersection.snapType) ||
      (this.selected &&
        this._api.cursor.intersection &&
        (t.origin === this.startHandle
          ? (this.updateStartPoint(this._api.cursor.intersection), this.updateEndPoint(this.endPick))
          : (this.updateEndPoint(this._api.cursor.intersection), this.updateStartPoint(this.startPick)),
        this.updateMeasurement(),
        this.measurementLines.dragging(t),
        this.moveMainLineAndText(),
        this._api.renderingManager.redraw(!1)));
  }
  dragEnd(t) {
    ((this.isEditing = !1),
      this.updateBoundingBox(),
      t.origin === this.startHandle ? (this.startHandle.visible = !0) : (this.endHandle.visible = !0),
      this.measurementLines.dragEnd(),
      this._api.cursor.unsubscribe(),
      this.dispatchModifiedEvent());
  }
  select() {
    (super.select(), (this.keySubscription = this._api.inputHandler.keyDown$.subscribe(this.onKey)));
  }
  deselect() {
    (super.deselect(), this.keySubscription && this.keySubscription.unsubscribe());
  }
  onKey = (t) => {
    this.selected &&
      (t.code === Qi.Key.Tab && (t.preventDefault(), this.switchAxis()),
      'KeyD' === t.code && (t.preventDefault(), this.switchDirection()));
  };
}
class en extends Ei {
  model;
  static get Name() {
    return 'measurement';
  }
  hideableLabels = [];
  unhideableLabels = [];
  constructor(t, e, i) {
    (super(en.Name, t, i),
      (this.model = e),
      this.api.eventDispatcher.subscribe('navigationend', () => this.hideOverlappingMeasurementLabels()),
      we(this.api.inputHandler.keyDown$, this.api.inputHandler.keyUp$).subscribe((t) => {
        this.object && t.key === Qi.Key.Shift && (this.object.vertical = 'keydown' === t.type);
      }));
  }
  _createMarkup(t) {
    const e = new tn(this.name, this.markupSettings.color, this.api, this.markupSettings, t);
    return ((e.onSelected = () => this.hideOverlappingMeasurementLabels()), this.model.add(e), e);
  }
  add(t, e, i, n) {
    const s = super.add(t, e, i, n);
    return (this.hideOverlappingMeasurementLabels(), s);
  }
  hideOverlappingMeasurementLabels() {
    ((this.hideableLabels.length = 0), (this.unhideableLabels.length = 0));
    for (const t of this.model.root.children)
      if ('measurement' === t.name) {
        const e = t,
          i = e.getLabel();
        if (!i) continue;
        ((i.visible = !0),
          e.selected || e === tn.lastUsedMeasurement
            ? (this.unhideableLabels.push(i), this.unhideableLabels.push(...e.getAxisLinesLabels()))
            : this.hideableLabels.push(i));
      }
    const t = { left: 0, top: 0, right: 0, bottom: 0 },
      e = { left: 0, top: 0, right: 0, bottom: 0 };
    for (const i of this.unhideableLabels)
      if (i.getScreenRect(t))
        for (const i of this.hideableLabels)
          i.getScreenRect(e) && this.doBoundingRectsOverlap(t, e) && (i.visible = !1);
    for (let i = 0; i < this.hideableLabels.length - 1; i++)
      if (this.hideableLabels[i].getScreenRect(t))
        for (let n = i + 1; n < this.hideableLabels.length; n++)
          this.hideableLabels[n].getScreenRect(e) &&
            this.doBoundingRectsOverlap(t, e) &&
            ((this.hideableLabels[i].visible = !1), (this.hideableLabels[n].visible = !1));
  }
  doBoundingRectsOverlap(t, e) {
    return !(t.right < e.left || e.right < t.left || t.bottom < e.top || e.bottom < t.top);
  }
}
class nn {
  camera;
  position;
  adjustAlign;
  _originalPosition;
  visible = !0;
  static delta = -0.01;
  _currentAlign = new t();
  _rotation = 0;
  modelId = void 0;
  objectId = void 0;
  isSelectable = !0;
  element;
  constructor(t, e, i) {
    ((this.camera = t),
      (this.position = e),
      (this.adjustAlign = i),
      (this.element = document.createElement('div')),
      (this.element.style.position = 'absolute'),
      (this.element.style.zIndex = '1'),
      (this.element.style.left = this._currentAlign.x + 'px'),
      (this.element.style.top = this._currentAlign.y + 'px'),
      (this.element.style.willChange = 'transform'),
      (this._originalPosition = e.clone()));
  }
  get height() {
    return this.element.clientHeight;
  }
  get width() {
    return this.element.clientWidth;
  }
  get rotation() {
    return this._rotation;
  }
  set rotation(t) {
    this._rotation = t;
  }
  updatePosition(t) {
    this.camera.updateMatrixWorld();
    const e = si(this.position, this.camera, t.width, t.height);
    this.visible && e
      ? (this._currentAlign.copy(e),
        this.adjustAlign && this.adjustAlign(this._currentAlign),
        this._currentAlign.x >= nn.delta &&
        this._currentAlign.x <= t.right - nn.delta &&
        this._currentAlign.y >= nn.delta &&
        this._currentAlign.y <= t.bottom - nn.delta
          ? ('block' !== this.element.style.display && (this.element.style.display = 'block'),
            (this.element.style.transform = `translate3d(${this._currentAlign.x}px,${this._currentAlign.y}px,${this._currentAlign.z}px) rotate(${this._rotation}rad)`))
          : 'none' !== this.element.style.display && (this.element.style.display = 'none'))
      : (this.element.style.display = 'none');
  }
}
class sn extends nn {
  _api;
  _text;
  _textColor;
  constructor(t, e, i, n = new d('rgb(0,0,0)')) {
    (super(t.camera, e, (t) => {
      t.y = t.y - this.height;
    }),
      (this._api = t),
      (this._text = i),
      (this._textColor = n),
      (this.element.spellcheck = !1),
      (this.element.contentEditable = 'true'),
      (this.element.style.margin = '-1px -1px 0px 0px'),
      (this.element.style.padding = '0px 3px 0px 3px'),
      (this.element.style.borderBottom = '2px solid black'),
      (this.element.style.fontFamily = '"Open Sans", sans-serif'),
      (this.element.style.textShadow = '-1px 0 #ffffff,0 1px #ffffff,1px 0 #ffffff,0 -1px #ffffff'),
      (this.element.style.overflow = 'hidden'),
      (this.element.style.fontSize = '1.5rem'),
      (this.element.style.letterSpacing = '1px'),
      (this.element.style.minHeight = '33px'),
      (this.element.style.height = 'auto'),
      (this.element.innerText = 'Insert text'));
  }
  set borderColor(t) {
    this.element.style.borderColor = `#${t.getHexString()}`;
  }
  set textColor(t) {
    ((this._textColor = t), (this.element.style.color = `#${this._textColor.getHexString()}`));
  }
  get textColor() {
    return this._textColor;
  }
  selectText = () => {
    if (
      ((this.element.contentEditable = 'true'),
      (this.isSelectable = !1),
      void 0 !== window.getSelection && void 0 !== document.createRange)
    ) {
      const t = document.createRange();
      t.selectNodeContents(this.element);
      const e = window.getSelection();
      (e.removeAllRanges(), e.addRange(t));
    }
  };
  acceptText() {
    (0 === this.element.innerText.length && (this.element.innerText = 'Insert text'),
      this.element.blur(),
      window.getSelection().removeAllRanges(),
      (this.isSelectable = !0));
  }
  updatePosition(t) {
    (super.updatePosition(t), this.element.hidden && (this.element.style.display = 'none'));
  }
}
class rn extends oi {
  isTextMarkupLabel = !0;
  constructor(t, e) {
    (super(t, e),
      this.alignment.set(0.5, -0.5),
      (this.fontSize = 1.5),
      (this.fontWeight = 'normal'),
      (this.outlineWidth = 2),
      (this.outlineColor = '#ffffff'),
      (this.borderMask = Ye.Bottom),
      (this.margin = 7));
  }
}
class an extends Mi {
  getTextCallback;
  labelIsDragging;
  textElement;
  textLabel;
  _labelOptions;
  _offset = new p();
  width = 0;
  alignmentRight = !0;
  get text() {
    return this.textElement.element.innerText;
  }
  set text(t) {
    ((this.textElement.element.innerText = t), (this.width = this.textElement.width));
  }
  constructor(e, i, n, s, r) {
    (super(e, i, n, void 0, void 0, r),
      (this.getTextCallback = s),
      (this.textElement = new sn(this._api, new t())),
      (this.textElement.modelId = 'markup'),
      (this.textElement.objectId = this.id),
      (this.textElement.element.style.pointerEvents = 'none'),
      this.textElement.element.addEventListener('blur', () => this.dispatchModifiedEvent()),
      this.textElement.element.addEventListener('blur', this.disableEditing),
      this._api.htmlElementPositioner.addElement(this.textElement));
    const a = this.textElement.updatePosition.bind(this.textElement);
    ((this.textElement.updatePosition = (() => {
      const e = new t(),
        i = new t(),
        n = new t();
      return (t) => {
        if ((a(t), this.startHandle && this.endHandle)) {
          (this.startHandle.getWorldPosition(i), this.endHandle.getWorldPosition(n));
          const s = si(n, this._api.camera, t.width, t.height);
          if (s)
            if (
              (i.project(this._api.camera),
              n.project(this._api.camera),
              e.subVectors(i, n),
              (e.x > 0 && s.x > this.width) || (e.x < 0 && s.x + this.width > t.right))
            ) {
              if (!this.alignmentRight) return;
              ((this.alignmentRight = !1),
                (this.textElement.adjustAlign = (t) => {
                  ((t.y = t.y - this.textElement.height), (t.x = t.x - this.width));
                }),
                this.textLabel.alignment.set(-0.5, -0.5),
                this.textLabel.updateAttributes());
            } else {
              if (this.alignmentRight) return;
              ((this.alignmentRight = !0),
                (this.textElement.adjustAlign = (t) => {
                  t.y = t.y - this.textElement.height;
                }),
                this.textLabel.alignment.set(0.5, -0.5),
                this.textLabel.updateAttributes());
            }
        }
      };
    })()),
      this.updateLabelOptions(),
      (this.textLabel = new rn(this._labelOptions, this._api)),
      this.add(this.textLabel),
      this.applyColor(i));
  }
  updateLabelOptions() {
    this._labelOptions = {
      lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
      customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
      decimals: this._api.settingsDispatcher.settings.decimals,
      modelId: 'markup',
      objectId: this.id,
    };
  }
  applyColor(t) {
    (super.applyColor(t),
      this.textElement && ((this.textElement.textColor = t), (this.textElement.borderColor = t)),
      this.textLabel &&
        ((this.textLabel.color = '#' + t.getHexString()),
        (this.textLabel.borderColor = '#' + t.getHexString()),
        this.textLabel.updateTexture()));
  }
  enableEditing = () => {
    ((this.textLabel.visible = !1),
      (this.textElement.element.hidden = !1),
      (this.textElement.element.style.display = 'block'),
      this.textElement.selectText(),
      this._api.renderingManager.redraw());
  };
  disableEditing = () => {
    ((this.textElement.element.contentEditable = 'false'),
      (this.width = this.textElement.width),
      (this.textElement.element.hidden = !0),
      (this.textLabel.text = this.text),
      this.textLabel.updateTexture(),
      this.textLabel.position.copy(this.endHandle.position),
      (this.textLabel.visible = !0),
      this._api.renderingManager.redraw());
  };
  hideLabels(t) {
    this.textElement && (this.textElement.element.hidden = t);
  }
  updateTextElement() {
    this.textElement.position.addVectors(this.position, this.endHandle.position);
  }
  onLabelDragStart = (e) => {
    this.labelIsDragging = !0;
    const i = si(e, this._api.camera, this._api.container.clientWidth, this._api.container.clientHeight).clone(),
      n = this.endHandle.getWorldPosition(new t()),
      s = si(n, this._api.camera, this._api.container.clientWidth, this._api.container.clientHeight);
    this._offset.subVectors(s, i);
  };
  onLabelDrag = (e, i) => {
    if (this.labelIsDragging && this.selected) {
      const n = (function (e, i, n) {
        const s = new t(),
          r = new De();
        (s.set((e / window.innerWidth) * 2 - 1, (-i / window.innerHeight) * 2 + 1, 0.5), s.unproject(n));
        const a = s.sub(n.position).normalize();
        return (r.set(n.position, a), { id: null, object: null, model: null, caster: r });
      })(e + this._offset.x, i + this._offset.y, this._api.camera);
      ((n.point = (function (t, e, i) {
        const n = t.direction,
          s = e.position.distanceTo(i);
        return e.position.clone().add(n.multiplyScalar(s));
      })(n.caster.ray, this._api.camera, this.position)),
        this.update(n));
    }
  };
  onLabelDragEnd = () => {
    this.labelIsDragging && ((this.labelIsDragging = !1), this.updateBoundingBox());
  };
  update(t) {
    (super.update(t), t.point && this.textLabel.position.subVectors(t.point, this.position));
  }
  end() {
    (super.end(), this.updateTextElement());
  }
  getText() {
    this.getTextCallback
      ? (this.text = this.getTextCallback(this))
      : this._api.renderingManager.isMobile()
        ? (this.text = window.prompt())
        : (this.textElement.selectText(), this.textElement.element.focus());
  }
  updateLine(t, e) {
    (super.updateLine(t, e), this.updateTextElement());
  }
  select() {
    (super.select(),
      (this.textElement.borderColor = this.color),
      (this.textLabel.borderColor = '#' + this.color.getHexString()),
      this.textLabel.updateTexture());
  }
  deselect() {
    (super.deselect(), this.textElement.acceptText(), (this.textElement.borderColor = this.color));
  }
  showHandles(t) {
    ((this.startHandle.visible = t), (this.endHandle.visible = !1));
  }
  dispose() {
    (super.dispose(),
      this._api.htmlElementPositioner.removeElement(this.textElement),
      this.textLabel.dispose(),
      this._api.renderingManager.redraw(!1));
  }
}
class on extends Di {
  static get Name() {
    return 'textMarkup';
  }
  markup;
  draggingMarkup;
  getTextCallback;
  constructor(t, e, i) {
    (super(on.Name, t, e, i),
      this.api.eventDispatcher.subscribe('active-tool-changed', () => this.acceptSelectedTextElementContent()),
      t.inputHandler.createDoubleTapObservable({ button: 0, touchCount: 1 }).subscribe((t) => {
        const e = t?.intersection?.object?.parent;
        if (e?.isTextMarkupLabel) {
          const t = e.parent;
          (t.selected && t.deselect(), t.enableEditing());
        }
      }));
    t.inputHandler
      .createDragObservable(
        { button: 0, touchCount: 1 },
        async (t) => await this.onDragStart(t),
        (t) => this.onDragMove(t),
        (t) => this.onDragEnd(t)
      )
      .subscribe();
  }
  async onDragStart(t) {
    await pi(this.api.picker, [this.model])(t);
    const e = t?.intersection?.object?.parent;
    if (e?.isTextMarkupLabel) {
      const i = e.parent;
      i.selected &&
        (this.api.eventDispatcher.dragStart(this), (this.draggingMarkup = i), i.onLabelDragStart(t.intersection.point));
    }
    return t;
  }
  onDragMove(t) {
    this.draggingMarkup && this.draggingMarkup.onLabelDrag(t.x, t.y);
  }
  onDragEnd(t) {
    this.draggingMarkup &&
      (this.api.eventDispatcher.dragEnd(this), this.draggingMarkup.onLabelDragEnd(), (this.draggingMarkup = void 0));
  }
  _createMarkup(t) {
    (this.acceptSelectedTextElementContent(),
      (this.markup = new an(this.name, this.markupSettings.color, this.api, this.getTextCallback, t)),
      this.model.add(this.markup));
    const e = this.markup;
    return (
      e.textElement.element.addEventListener('keydown', (t) => {
        t.code !== Qi.Key.Enter ||
          t.shiftKey ||
          (e.textElement.element.isContentEditable &&
            (e.textElement.acceptText(),
            (e.origin = this),
            this.enabled && ((this.enabled = !1), (this.enabled = !0))));
      }),
      e
    );
  }
  cancel() {
    (this.markup.textElement.element.isContentEditable && this.markup.textElement.acceptText(),
      this.enabled && super.cancel());
  }
  acceptSelectedTextElementContent() {
    const t = window.getSelection();
    if (t && t.focusNode) {
      const e = this.api.htmlElementPositioner.getElement(t.focusNode);
      e && (e.acceptText(), this.api.renderingManager.redraw());
    }
  }
  onEnd() {
    (this.object && this.object.getText(), super.onEnd());
  }
  add(t, e, i, n, s) {
    const r = super.add(t, e, i, s);
    return ((r.text = n), (r.textElement.element.hidden = !1), r.textElement.element.blur(), r);
  }
}
class ln {
  color = new d('#EC00B6');
}
class cn {
  get version() {
    return '4.2.6119';
  }
}
class hn {
  constructor() {
    ((this.isPass = !0), (this.enabled = !0), (this.needsSwap = !0), (this.clear = !1), (this.renderToScreen = !1));
  }
  setSize() {}
  render() {
    console.error('THREE.Pass: .render() must be implemented in derived pass.');
  }
  dispose() {}
}
new M(-1, 1, 1, -1, 0, 1);
new (class extends q {
  constructor() {
    (super(),
      this.setAttribute('position', new v([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)),
      this.setAttribute('uv', new v([0, 2, 0, 0, 2, 0], 2)));
  }
})();
class dn extends hn {
  constructor(t, e, i = null, n = null, s = null) {
    (super(),
      (this.scene = t),
      (this.camera = e),
      (this.overrideMaterial = i),
      (this.clearColor = n),
      (this.clearAlpha = s),
      (this.clear = !0),
      (this.clearDepth = !1),
      (this.needsSwap = !1),
      (this._oldClearColor = new d()));
  }
  render(t, e, i) {
    const n = t.autoClear;
    let s, r;
    ((t.autoClear = !1),
      null !== this.overrideMaterial &&
        ((r = this.scene.overrideMaterial), (this.scene.overrideMaterial = this.overrideMaterial)),
      null !== this.clearColor &&
        (t.getClearColor(this._oldClearColor), t.setClearColor(this.clearColor, t.getClearAlpha())),
      null !== this.clearAlpha && ((s = t.getClearAlpha()), t.setClearAlpha(this.clearAlpha)),
      1 == this.clearDepth && t.clearDepth(),
      t.setRenderTarget(this.renderToScreen ? null : i),
      !0 === this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil),
      t.render(this.scene, this.camera),
      null !== this.clearColor && t.setClearColor(this._oldClearColor),
      null !== this.clearAlpha && t.setClearAlpha(s),
      null !== this.overrideMaterial && (this.scene.overrideMaterial = r),
      (t.autoClear = n));
  }
}
class pn extends Ti {
  markupSettings;
  object;
  finished = !0;
  subscription;
  observable;
  constructor(t, e, i) {
    (super(e), (this.markupSettings = i), (this.name = t), (this.cursor = e.cursor));
    this.observable = e.inputHandler.createTapObservable({ button: 0, touchCount: 1 });
  }
  onDisabled() {}
  set enabled(t) {
    (this.subscription &&
      (this.subscription.unsubscribe(),
      (this.subscription = null),
      this.cursor.unsubscribe(),
      !this.finished && this.object && (this.object.cancel(), (this.object = null))),
      t
        ? ((this.subscription = this.observable.subscribe(async (t) => {
            this.object && this.object.parent
              ? (t.isTouch && (await this.cursor.calculateIntersection(t)),
                this.cursor.intersection && this.onClick(this.cursor.intersection))
              : this.cursor.intersection && this.onStart(this.cursor.intersection);
          })),
          this.cursor.subscribe(() => this.onHover(this.cursor.intersection)),
          this.onEnabled())
        : this.onDisabled());
  }
  get enabled() {
    return !!this.subscription;
  }
  onClick(t) {
    if (t) {
      this.object.click(t) && this.onEnd();
    }
  }
  onHover(t) {
    this.object && t && this.object.hover(t);
  }
  onStart(t) {
    ((this.finished = !1), (this.object = this._createMarkup(this)), this.object.start(t));
  }
  onEnd() {
    ((this.finished = !0), this.object && (this.object.end(), (this.object = void 0)), super.onEnd());
  }
}
class un extends oi {
  constructor(t, e) {
    (super(t, e),
      this.alignment.set(0.5, 0),
      t.customAngleFormatter
        ? (this._formatter = t.customAngleFormatter)
        : (this._formatter = (t) => Math.round(1e3 * t) / 1e3 + ' radians'));
  }
  update(t, e) {
    ((this._unformattedValue = e),
      (this.text = this._formatter(this._unformattedValue)),
      this.updateTexture(),
      this.position.copy(t),
      (this.visible = !0));
  }
  updateText(t) {
    (t.customAngleFormatter && (this._formatter = t.customAngleFormatter),
      (this.text = this._formatter(this._unformattedValue)));
  }
}
function mn(t, e) {
  return Math.abs(t.dot(e)) > 0.99;
}
function gn(t, e) {
  return Math.abs(t.dot(e)) < 0.001;
}
function fn(t) {
  let e = 0;
  if (t.length < 2) return e;
  for (let i = 0; i < t.length - 1; i++) e += t[i].distanceTo(t[i + 1]);
  return e;
}
function bn(t) {
  return 2 === t || 4 === t;
}
function yn(t) {
  return 1 === t || 3 === t;
}
class vn extends Mi {
  _line2;
  secondPick;
  secondHandle;
  centreMarkerGeometry;
  centreMarker;
  centreMarkerMaterial = new V({
    color: this._api.settingsDispatcher.settings.color,
    depthTest: !0,
    depthWrite: !0,
    depthFunc: N,
    clippingPlanes: this._api.renderingManager.clippingPlanes,
  });
  arc;
  arcRadius;
  centrePoint = new t();
  normal = new t(0, 0, 1);
  angle = 0;
  line1Direction = new t(1, 0, 0);
  line2Direction = new t(1, 0, 0);
  label;
  f2Plane = new O();
  dirI = new t(1, 0, 0);
  rayA = new D();
  rayB = new D();
  validPick = !1;
  leg1PickPoint = new t();
  leg2PickPoint = new t();
  textPosition = new t();
  offset = new t();
  labelOptions;
  preDragStartPick;
  preDragSecondPick;
  preDragEndPick;
  textStyle = { color: '#ffffff', backgroundColor: '#000000' };
  activeMainStyle = { color: '#ffcc02', backgroundColor: '#363545' };
  needsMiddlePick;
  boolean;
  constructor(e, i, n, s) {
    (super(e, i, n, new R(0.3), void 0, s),
      this.updateAngleOptions(),
      this.createLine2(),
      this._line.update([new t(), new t()]),
      this.updateLine2(new t(), new t()),
      this.createCentreMarker(),
      this.settingSubscriptions.set('angleUnit', () => this.updateAllAngleText()),
      this.settingSubscriptions.set('customAngleFormatter', () => this.updateAllAngleText()),
      this.subscribeToSettings());
  }
  createLine2() {
    ((this._line2 = new vi(new Li(), this._lineMaterial)), (this._line2.renderOrder = 1), this.add(this._line2));
  }
  updateLine(t, e) {
    this.areInvalidLineEnds(t, e) || this._line.update([t, e]);
  }
  updateLine2(t, e) {
    this.areInvalidLineEnds(t, e) || this._line2.update([t, e]);
  }
  areInvalidLineEnds(t, e) {
    return isNaN(t.distanceToSquared(e));
  }
  createCentreMarker() {
    ((this.centreMarkerGeometry = new R(0.5 * this._startGeometry.parameters.radius)),
      (this.centreMarker = Re(this.centreMarkerGeometry, this.centreMarkerMaterial, this._api)),
      (this.centreMarker.renderOrder = 2));
  }
  updateAllAngleText() {
    (this.updateAngleOptions(),
      this.label && (this.label.updateText(this.labelOptions), this.label.updateTexture()),
      this._api.renderingManager.redraw(!1));
  }
  updateAngleOptions() {
    ((this.labelOptions = {
      decimals: this._api.settingsDispatcher.settings.decimals,
      modelId: 'markup',
      objectId: this.id,
    }),
      this._api.settingsDispatcher.settings.customAngleFormatter &&
        (this.labelOptions.customAngleFormatter = this._api.settingsDispatcher.settings.customAngleFormatter));
  }
  click(t) {
    if (!this.needsMiddlePick) return this.pickEnd(t);
    this.needsMiddlePick = !this.pickSecond(t);
  }
  hover(t) {
    this.needsMiddlePick ? this.updateSecondPick(t) : this.updateEndPick(t);
  }
  updateSecondPick(t) {
    ((this.secondPick = t), this.setFirstLegBySecondPick());
  }
  updateEndPick(e) {
    ((this.endPick = e),
      this.offset.set(0, 0, 0),
      bn(this.startPick.snapType)
        ? this.angleFromThreePicks()
        : yn(this.startPick.snapType) && yn(this.endPick.snapType)
          ? this.angleFromLineAndLinePick(this.startPick, this.endPick)
          : 0 === this.startPick.snapType && 0 === this.endPick.snapType
            ? this.angleFromFaceAndFacePick(this.startPick, this.endPick)
            : yn(this.startPick.snapType) && 0 === this.endPick.snapType
              ? this.angleFromLineAndFacePick(this.startPick, this.endPick)
              : 0 === this.startPick.snapType && yn(this.endPick.snapType)
                ? this.angleFromLineAndFacePick(this.endPick, this.startPick)
                : (this.updateLine2(new t(), new t()), (this.validPick = !1)),
      this._api.renderingManager.redraw(!1));
  }
  angleFromThreePicks() {
    this.leg2PickPoint.copy(this.endPick.point.clone());
    const t = this.worldToLocal(this.endPick.point.clone());
    ((this.endHandle.visible = !1),
      this.endHandle.position.copy(t),
      this.updateLine2(this.startHandle.position, this.endHandle.position),
      this.line2Direction.copy(this.endPick.point.clone().sub(this.centrePoint).normalize()));
  }
  angleFromLineAndLinePick(e, i) {
    if (
      mn(e.snapLineEnd.clone().sub(e.snapLineStart).normalize(), i.snapLineEnd.clone().sub(i.snapLineStart).normalize())
    )
      return void this.updateLine2(new t(), new t());
    if ((this.leg2PickPoint.copy(i.point.clone()), this.pointsAreCoincident(this.leg2PickPoint, this.centrePoint)))
      return;
    const n = (function (t, e, i, n) {
      const s =
        (((t.x - i.x) * (n.x - i.x) + (t.y - i.y) * (n.y - i.y) + (t.z - i.z) * (n.z - i.z)) *
          ((n.x - i.x) * (e.x - t.x) + (n.y - i.y) * (e.y - t.y) + (n.z - i.z) * (e.z - t.z)) -
          ((t.x - i.x) * (e.x - t.x) + (t.y - i.y) * (e.y - t.y) + (t.z - i.z) * (e.z - t.z)) *
            ((n.x - i.x) * (n.x - i.x) + (n.y - i.y) * (n.y - i.y) + (n.z - i.z) * (n.z - i.z))) /
        (((e.x - t.x) * (e.x - t.x) + (e.y - t.y) * (e.y - t.y) + (e.z - t.z) * (e.z - t.z)) *
          ((n.x - i.x) * (n.x - i.x) + (n.y - i.y) * (n.y - i.y) + (n.z - i.z) * (n.z - i.z)) -
          ((n.x - i.x) * (e.x - t.x) + (n.y - i.y) * (e.y - t.y) + (n.z - i.z) * (e.z - t.z)) *
            ((n.x - i.x) * (e.x - t.x) + (n.y - i.y) * (e.y - t.y) + (n.z - i.z) * (e.z - t.z)));
      if (isNaN(s) || s === 1 / 0 || s === -1 / 0) return;
      const r =
        ((t.x - i.x) * (n.x - i.x) +
          (t.y - i.y) * (n.y - i.y) +
          (t.z - i.z) * (n.z - i.z) +
          s * ((n.x - i.x) * (e.x - t.x) + (n.y - i.y) * (e.y - t.y) + (n.z - i.z) * (e.z - t.z))) /
        ((n.x - i.x) * (n.x - i.x) + (n.y - i.y) * (n.y - i.y) + (n.z - i.z) * (n.z - i.z));
      if (isNaN(r) || s === 1 / 0 || s === -1 / 0) return;
      return [t.clone().add(e.clone().sub(t).multiplyScalar(s)), i.clone().add(n.clone().sub(i).multiplyScalar(r))];
    })(e.snapLineStart, e.snapLineEnd, i.snapLineStart, i.snapLineEnd);
    n
      ? ((this.centrePoint = n[0]),
        this.offset.copy(n[0].clone().sub(n[1])),
        this.line1Direction.copy(e.point.clone().sub(this.centrePoint).normalize()),
        this.line2Direction.copy(i.point.clone().add(this.offset).sub(this.centrePoint).normalize()),
        this.updateLine2(
          this.worldToLocal(i.snapLineStart.clone().add(this.offset)),
          this.worldToLocal(i.snapLineEnd.clone().add(this.offset))
        ))
      : ((this.validPick = !1), this.resetLines());
  }
  resetLine2 = (() => {
    const e = new t();
    return () => {
      this.updateLine2(e, e);
    };
  })();
  resetLines = (() => {
    const e = new t();
    return () => {
      (this.updateLine(e, e), this.updateLine2(e, e));
    };
  })();
  angleFromFaceAndFacePick(t, e) {
    if (mn(t.normal, e.normal)) return ((this.validPick = !1), void this.resetLines());
    this.angleFromFaceAndFace();
  }
  angleFromLineAndFacePick(t, e) {
    if (
      (this.line1Direction.copy(t.snapLineEnd.clone().sub(t.snapLineStart).normalize()),
      gn(e.normal, this.line1Direction))
    )
      return ((this.validPick = !1), void this.resetLine2());
    {
      const i = new O().setFromNormalAndCoplanarPoint(e.normal, e.point);
      this.angleFromLineAndFace(t.point, this.line1Direction, i, e.point);
    }
  }
  angleFromFaceAndFace() {
    (this.f2Plane.setFromNormalAndCoplanarPoint(this.endPick.normal, this.endPick.point),
      this.dirI.crossVectors(this.startPick.normal, this.endPick.normal),
      this.line1Direction.crossVectors(this.dirI, this.startPick.normal),
      this.line2Direction.crossVectors(this.dirI, this.endPick.normal),
      this.rayA.set(this.startPick.point.clone(), this.line1Direction));
    (this.rayA.intersectPlane(this.f2Plane, this.centrePoint) ||
      (this.rayA.set(this.startPick.point.clone(), this.line1Direction.negate()),
      this.rayA.intersectPlane(this.f2Plane, this.centrePoint)),
      this.line1Direction.negate());
    const e = new t();
    (this.rayB.set(this.centrePoint, this.line2Direction),
      this.rayB.closestPointToPoint(this.endPick.point, e),
      e.equals(this.centrePoint) &&
        (this.rayB.set(this.centrePoint, this.line2Direction.negate()),
        this.rayB.closestPointToPoint(this.endPick.point, e)),
      this.leg2PickPoint.copy(e),
      this.leg1PickPoint.copy(this.startPick.point.clone()),
      this.updateLine(this.worldToLocal(this.centrePoint.clone()), this.worldToLocal(this.leg1PickPoint.clone())),
      this.updateLine2(this.worldToLocal(this.centrePoint.clone()), this.worldToLocal(this.leg2PickPoint.clone())));
  }
  angleFromLineAndFace(e, i, n, s) {
    this.rayA.set(e, i);
    const r = this.rayA.intersectsPlane(n);
    (this.centrePoint || (this.centrePoint = new t()),
      r || this.rayA.set(e, i.negate()),
      this.rayA.intersectPlane(n, this.centrePoint),
      i.copy(e.clone().sub(this.centrePoint).normalize()));
    const a = new t();
    n.projectPoint(e.clone(), a);
    const o = this.centrePoint.distanceToSquared(a);
    (this.line1Direction.copy(i.clone()),
      this.leg1PickPoint.copy(e.clone()),
      o > 0.001
        ? (this.line2Direction.copy(a.clone().sub(this.centrePoint).normalize()), this.leg2PickPoint.copy(a))
        : (this.line2Direction.copy(s.clone().sub(this.centrePoint).normalize()), this.leg2PickPoint.copy(s.clone())),
      this.updateLine(this.worldToLocal(this.centrePoint.clone()), this.worldToLocal(this.leg1PickPoint.clone())),
      this.updateLine2(this.worldToLocal(this.centrePoint.clone()), this.worldToLocal(this.leg2PickPoint.clone())));
  }
  setFirstLegBySecondPick() {
    const t = this.worldToLocal(this.secondPick.point.clone());
    (this.secondHandle.position.copy(t),
      this.leg1PickPoint.copy(this.secondPick.point.clone()),
      this.updateLine(this.startHandle.position, this.secondHandle.position),
      this.line1Direction.copy(this.secondPick.point.clone().sub(this.centrePoint).normalize()),
      this._api.renderingManager.redraw(!1));
  }
  start(t) {
    this.pickStart(t);
  }
  end() {}
  pickStart(t) {
    ((this.startPick = t),
      this.init(this.startPick.point),
      bn(t.snapType)
        ? ((this.needsMiddlePick = !0), this.setCentrePointFromStartPick())
        : yn(t.snapType) && ((this.needsMiddlePick = !1), this.setFirstLegFromStartPick()),
      this.updateStartHandlePosition(),
      this._api.renderingManager.redraw(!1),
      (this.isEditing = !0));
  }
  setCentrePointFromStartPick() {
    (this.createSecondHandle(), (this.centrePoint = this.startPick.point.clone()), this.add(this.centreMarker));
  }
  createSecondHandle() {
    ((this.secondHandle = Re(this._endGeometry, this._handleMaterial, this._api)),
      this.add(this.secondHandle),
      this.makeSecondHandleMovable());
  }
  makeSecondHandleMovable() {
    gi(this._api, this.secondHandle, this);
  }
  setFirstLegFromStartPick() {
    (this.leg1PickPoint.copy(this.startPick.point.clone()),
      this.line1Direction.copy(this.startPick.snapLineEnd.clone().sub(this.startPick.snapLineStart)),
      this.updateLine(
        this.worldToLocal(this.startPick.snapLineStart.clone()),
        this.worldToLocal(this.startPick.snapLineEnd.clone())
      ));
  }
  updateStartHandlePosition() {
    const t = this.worldToLocal(this.startPick.point.clone());
    (this.startHandle.position.copy(t), (this.startHandle.visible = !0));
  }
  pickSecond(t) {
    this.secondPick = t;
    return this.checkPicksValidity()
      ? ((this.secondHandle.visible = !0), this.updateSecondPick(t), !0)
      : ((this.secondPick = void 0), !1);
  }
  pickEnd(t) {
    if (!this.parent) return !0;
    this.updateEndPick(t);
    let e = this.checkPicksValidity();
    return e
      ? ((e = this.createAngleMeasurement()), this.dispatchModifiedEvent(), e || this.cancel(), !0)
      : ((this.endPick = void 0), !1);
  }
  createAngleMeasurement() {
    return (
      this.normal.crossVectors(this.line1Direction, this.line2Direction).normalize(),
      this.calculateAngle(),
      this.orientMarkup(),
      this.calculateArcRadius(),
      this.createArc(),
      this.calculateTextPosition(),
      this.updateAngleText(this.textPosition, this.angle),
      this.add(this.arc),
      this.showHandles(this.selected),
      this.isBoundingBoxValid() ? (this.updateBoundingBox(), !0) : (this.cancel(), !1)
    );
  }
  isBoundingBoxValid = (() => {
    const t = new i();
    return () => (t.setFromObject(this), this.isValidBoundingBox(t));
  })();
  isValidBoundingBox(t) {
    return t && t.min && this.isValidVector3(t.min) && t.max && this.isValidVector3(t.max);
  }
  isValidVector3(t) {
    return t && !(isNaN(t.x) || isNaN(t.y) || isNaN(t.z));
  }
  calculateAngle() {
    this.angle = Math.acos(
      this.line1Direction.dot(this.line2Direction) /
        Math.sqrt(this.line1Direction.lengthSq() * this.line2Direction.lengthSq())
    );
  }
  calculateArcRadius() {
    this.arcRadius =
      0.5 * Math.min(this.centrePoint.distanceTo(this.leg1PickPoint), this.centrePoint.distanceTo(this.leg2PickPoint));
  }
  calculateTextPosition() {
    (this.line1Direction.clone().normalize().add(this.line2Direction.clone().normalize()).normalize(),
      this.textPosition.copy(
        this.centrePoint.clone().add(
          this.line1Direction
            .clone()
            .normalize()
            .add(this.line2Direction.clone().normalize())
            .normalize()
            .multiplyScalar(0.5 * this.arcRadius)
        )
      ));
  }
  createArc() {
    this.arc = (function (t, e, i) {
      const n = new Y(0, 0, e, e, 0, t, !1, 0).getPoints(50),
        s = new Li();
      return (s.setLinePoints(n), new vi(s, i));
    })(this.angle, this.arcRadius, this._lineMaterial);
  }
  updateAngleText(t, e) {
    if (!this.label) {
      ((this.label = new un(this.labelOptions, this._api)), this.add(this.label));
      const t = Ge(this.color);
      (Object.assign(this.textStyle, {
        color: t < 0.5 ? '#ffffff' : '#000000',
        backgroundColor: '#' + this.color.getHexString(),
      }),
        Object.assign(this.label, this.textStyle));
    }
    this.label.update(this.worldToLocal(t.clone()), e);
  }
  orientMarkup() {
    const e = this.line1Direction,
      i = new t(),
      s = this.normal;
    i.crossVectors(s, e);
    const r = new n();
    (r.makeBasis(e, i, s),
      r.setPosition(this.centrePoint),
      r.decompose(this.position, this.quaternion, this.scale),
      this.updateMatrixWorld(!1),
      this.updateLine(this.worldToLocal(this.centrePoint.clone()), this.worldToLocal(this.leg1PickPoint.clone())),
      this.updateLine2(
        this.worldToLocal(this.centrePoint.clone()),
        this.worldToLocal(this.leg2PickPoint.clone().add(this.offset))
      ),
      this.offset.set(0, 0, 0),
      this.startHandle.position.copy(this.worldToLocal(this.startPick.point.clone())),
      (this.startHandle.visible = !0),
      this.secondHandle &&
        (this.secondHandle.position.copy(this.worldToLocal(this.secondPick.point.clone())),
        (this.secondHandle.visible = !0)),
      this.endHandle.position.copy(this.worldToLocal(this.endPick.point.clone())),
      (this.endHandle.visible = !0),
      this.add(this.centreMarker));
  }
  dispatchError(t) {
    this._api.eventDispatcher.error('markup', t, void 0);
  }
  checkPicksValidity() {
    if (this.secondPick && !this.endPick) {
      if (this.pointsAreCoincident(this.startPick.point, this.secondPick.point)) {
        const t = { code: 5, message: 'second pick was coincident with first' };
        return (this.dispatchError(JSON.stringify(t)), !1);
      }
      return !0;
    }
    if (!this.secondPick && this.endPick) {
      if (this.pointsAreCoincident(this.startPick.point, this.endPick.point)) {
        const t = { code: 5, message: 'second pick was coincident with first' };
        return (this.dispatchError(JSON.stringify(t)), !1);
      }
      if (this.pointsAreCoincident(this.centrePoint, this.endPick.point)) {
        const t = { code: 10, message: 'second pick was on first line' };
        return (this.dispatchError(JSON.stringify(t)), !1);
      }
      if (yn(this.startPick.snapType) && yn(this.endPick.snapType)) {
        if (
          mn(
            this.startPick.snapLineEnd.clone().sub(this.startPick.snapLineStart).normalize(),
            this.endPick.snapLineEnd.clone().sub(this.endPick.snapLineStart).normalize()
          )
        ) {
          const t = { code: 1, message: 'picked lines are parallel' };
          return (this.dispatchError(JSON.stringify(t)), !1);
        }
      } else if (0 === this.startPick.snapType && 0 === this.endPick.snapType) {
        if (mn(this.startPick.normal, this.endPick.normal)) {
          const t = { code: 2, message: 'picked faces are parallel' };
          return (this.dispatchError(JSON.stringify(t)), !1);
        }
      } else if (yn(this.startPick.snapType) && 0 === this.endPick.snapType) {
        if (gn(this.endPick.normal, this.startPick.snapLineEnd.clone().sub(this.startPick.snapLineStart).normalize())) {
          const t = { code: 3, message: 'picked line and face are parallel' };
          return (this.dispatchError(JSON.stringify(t)), !1);
        }
      } else if (
        0 === this.startPick.snapType &&
        yn(this.endPick.snapType) &&
        gn(this.startPick.normal, this.endPick.snapLineEnd.clone().sub(this.endPick.snapLineStart).normalize())
      ) {
        const t = { code: 4, message: 'picked face and line are parallel' };
        return (this.dispatchError(JSON.stringify(t)), !1);
      }
    } else if (this.secondPick && this.endPick) {
      if (this.pointsAreCoincident(this.startPick.point, this.secondPick.point)) {
        const t = { code: 5, message: 'second pick was coincident with first' };
        return (this.dispatchError(JSON.stringify(t)), !1);
      }
      if (this.pointsAreCoincident(this.startPick.point, this.endPick.point)) {
        const t = { code: 6, message: 'third pick was coincident with first' };
        return (this.dispatchError(JSON.stringify(t)), !1);
      }
      if (this.pointsAreCoincident(this.secondPick.point, this.endPick.point)) {
        const t = { code: 7, message: 'third pick was coincident with second' };
        return (this.dispatchError(JSON.stringify(t)), !1);
      }
      if (mn(this.line1Direction, this.line2Direction)) {
        const t = { code: 8, message: 'second and third pick lie on the same line' };
        return (this.dispatchError(JSON.stringify(t)), !1);
      }
    }
    return !0;
  }
  pointsAreCoincident(t, e, i = 1e-6) {
    return t.distanceTo(e) < i;
  }
  dispose() {
    (this.label && this.label.dispose(), super.dispose());
  }
  showHandles(t) {
    (this.startHandle && (this.startHandle.visible = t),
      this.secondHandle && (this.secondHandle.visible = t),
      this.endHandle && (this.endHandle.visible = t));
  }
  dragStart(t) {
    if (
      (this.startPick && (this.preDragStartPick = this.clonePick(this.startPick)),
      this.secondPick && (this.preDragSecondPick = this.clonePick(this.secondPick)),
      this.endPick && (this.preDragEndPick = this.clonePick(this.endPick)),
      !this.secondPick)
    ) {
      const t = { code: 9, message: 'drag is only available for angles created with POINT snap at centre' };
      return void this.dispatchError(JSON.stringify(t));
    }
    (this._api.cursor && this._api.cursor.subscribe(), (this.isEditing = !0));
  }
  dragging(t) {
    this.secondPick &&
      this.selected &&
      this._api.cursor.intersection &&
      (t.origin === this.startHandle && bn(this._api.cursor.intersection.snapType)
        ? ((this.startPick = this._api.cursor.intersection),
          (this.centrePoint = this.startPick.point.clone()),
          this.updateStartHandlePosition(),
          this.updateSecondPick(this.secondPick),
          this.updateEndPick(this.endPick))
        : t.origin === this.secondHandle
          ? ((this.secondPick = this._api.cursor.intersection),
            this.updateSecondPick(this.secondPick),
            this.updateEndPick(this.endPick))
          : t.origin === this.endHandle &&
            ((this.endPick = this._api.cursor.intersection),
            this.updateSecondPick(this.secondPick),
            this.updateEndPick(this.endPick)),
      this.arc && this.remove(this.arc),
      this.label && (this.label.visible = !1),
      this._api.renderingManager.redraw(!1));
  }
  clonePick(t) {
    const e = { snapType: t.snapType, model: t.model, id: t.id };
    return (
      t.point && (e.point = t.point),
      t.normal && (e.normal = t.normal),
      t.snapLineStart && (e.snapLineStart = t.snapLineStart),
      t.snapLineEnd && (e.snapLineEnd = t.snapLineEnd),
      e
    );
  }
  dragEnd(t) {
    if (!this.secondPick) return;
    (this.checkPicksValidity()
      ? this.createAngleMeasurement()
      : (this.updateSecondPick(this.preDragSecondPick), this.updateEndPick(this.preDragEndPick), this.showHandles(!0)),
      this._api.cursor.unsubscribe(),
      this.dispatchModifiedEvent());
  }
  pickSnapped(t, e, i) {}
  activeCallback() {
    (super.activeCallback(), this.updateLabelAppearance(), this.label.updateTexture());
  }
  updateLabelAppearance() {
    if (this.label)
      if (this.selected) Object.assign(this.label, this.activeMainStyle);
      else {
        const t = Ge(this.color);
        (Object.assign(this.textStyle, {
          color: t < 0.5 ? '#ffffff' : '#000000',
          backgroundColor: '#' + this.color.getHexString(),
        }),
          Object.assign(this.label, this.textStyle));
      }
  }
}
class wn extends pn {
  model;
  static get Name() {
    return 'angleMeasurement';
  }
  constructor(t, e, i) {
    (super(wn.Name, t, i), (this.model = e));
  }
  get allowedSnapTypes() {
    return [2, 1, 0, 3, 4];
  }
  _createMarkup(t) {
    const e = new vn(this.name, this.markupSettings.color, this.api, t);
    return (this.model.add(e), e);
  }
  onStart(t) {
    (this.changeAllowedSnaps(t), super.onStart(t));
  }
  changeAllowedSnaps(t) {
    t.snapType && !bn(t.snapType) && this.preventPointSnap();
  }
  preventPointSnap() {
    const t = [];
    for (const e of this.snapTypes) bn(e) || t.push(e);
    this.cursor.snapTypes = t;
  }
  add(t, e, i, n, s) {
    const r = this._createMarkup(s);
    if ((void 0 !== n && (r.color = n), i)) {
      r.pickStart(t);
      if (!r.pickSecond(i)) return void r.cancel();
      if (!r.pickEnd(e)) return void r.cancel();
    } else {
      r.pickStart(t);
      if (!r.pickEnd(e)) return void r.cancel();
    }
    return r;
  }
}
class xn extends oi {
  _unformattedValue2;
  constructor(t, e) {
    (super(t, e),
      this.alignment.set(0.5, 0),
      t.customSlopeAngleFormatter
        ? (this._formatter = t.customSlopeAngleFormatter)
        : (this._formatter = (t, e) => `-${Math.round((1e3 * t) / e) / 10} %`));
  }
  update(t, e) {
    ((this._unformattedValue = t.z - e.z),
      (this._unformattedValue2 = Math.sqrt(Math.pow(t.x - e.x, 2) + Math.pow(t.y - e.y, 2))),
      (this.text = this._formatter(this._unformattedValue, this._unformattedValue2)),
      this.updateTexture(),
      this.position.copy(e.clone().add(t.clone().sub(e).multiplyScalar(0.25))),
      (this.visible = !0));
  }
  updateText(t) {
    (t.customSlopeAngleFormatter && (this._formatter = t.customSlopeAngleFormatter),
      (this.text = this._formatter(this._unformattedValue, this._unformattedValue2)));
  }
}
class Pn extends Mi {
  keySubscription;
  displayMode = 0;
  orthoSnapType = 1;
  orthoLineDirection = 0;
  horizontalColor = '#006600';
  verticalColor = '#0000ff';
  selectionColor = '#ffcc02';
  selectionBackgroundColor = '#363545';
  labelOptions = {
    decimals: this._api.settingsDispatcher.settings.decimals,
    lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
    modelId: 'markup',
    objectId: this.id,
  };
  angleLabelOptions = {
    decimals: this._api.settingsDispatcher.settings.decimals,
    lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
    customSlopeAngleFormatter: this._api.settingsDispatcher.settings.customSlopeAngleFormatter,
    modelId: 'markup',
    objectId: this.id,
  };
  angleLabel;
  activeMainStyle;
  chosenLineStyle;
  slopeLineLabel;
  verticalLineLabel;
  horizontalLineLabel;
  arrow1;
  arrow2;
  arrow3;
  startScreenPos = new t();
  endScreenPos = new t();
  _startPoint = new t();
  _endPoint = new t();
  highPoint = new t();
  localStartPoint = new t();
  localEndPoint = new t();
  localHighPoint = new t();
  lowPoint = new t();
  localLowPoint = new t();
  intersectionPoint = new t();
  localIntersectionPoint = new t();
  orthoPlane = new O();
  calculationHelperLine = new K();
  lineDirection = new t();
  orthoPlaneNormal = new t();
  horizontalLineStyle;
  verticalLineStyle;
  slopeLineMaterial;
  verticalLineMaterial;
  horizontalLineMaterial;
  projectionLineMaterial;
  slopeLine;
  horizontalLine;
  verticalLine;
  projectionLine;
  constructor(t, e, i, n, s) {
    (super(t, e, i, new R(0.25), void 0, s),
      (this.displayMode = n || 0),
      this.createStyles(),
      this.createArrows(),
      this.createOtherLines(),
      this.createLabels(),
      this.setDisplayMode(this.displayMode),
      this.updateAllMeasurementText(),
      this.settingSubscriptions.set('lengthUnit', () => this.updateAllMeasurementText()),
      this.settingSubscriptions.set('decimals', () => this.updateAllMeasurementText()),
      this.settingSubscriptions.set('customLengthFormatter', () => this.updateAllMeasurementText()),
      this.settingSubscriptions.set('customSlopeAngleFormatter', () => this.updateAllMeasurementText()),
      this.subscribeToSettings());
  }
  get endPoint() {
    return this._endPoint;
  }
  get startPoint() {
    return this._startPoint;
  }
  createStyles() {
    (this.createTextStyles(), this.createLineMaterials());
  }
  createTextStyles() {
    ((this.activeMainStyle = this.createTextStyleFromColors(
      this.selectionColor,
      this.selectionBackgroundColor,
      this.selectionBackgroundColor
    )),
      (this.verticalLineStyle = this.createTextStyleFromColors(this.verticalColor, void 0, this.verticalColor)),
      (this.horizontalLineStyle = this.createTextStyleFromColors(this.horizontalColor, void 0, this.horizontalColor)));
    const t = this.createContrastingTextColor(this.color),
      e = '#' + this.color.getHexString();
    this.chosenLineStyle = this.createTextStyleFromColors(t, e, e);
  }
  createContrastingTextColor(t) {
    return Ge(t) < 0.5 ? '#ffffff' : '#000000';
  }
  createTextStyleFromColors(t, e, i) {
    const n = { color: '#000000', backgroundColor: '#ffffff', borderColor: '#ffffff' };
    return ((n.color = t), e && (n.backgroundColor = e), i && (n.borderColor = i), n);
  }
  createDefaultSolidLineMaterialParameters() {
    return {
      color: 0,
      opacity: 0.5,
      linewidth: 1.5,
      depthTest: !0,
      depthWrite: !0,
      depthFunc: N,
      transparent: !0,
      clippingPlanes: this._api.renderingManager.clippingPlanes,
    };
  }
  createDefaultDashedLineMaterialParameters() {
    const t = this.createDefaultSolidLineMaterialParameters();
    return ((t.dashed = !0), (t.dashSize = 0.5), (t.gapSize = 0.2), t);
  }
  createLineMaterials() {
    ((this._line.material = new bi(this.createDefaultDashedLineMaterialParameters())),
      (this._line.material.needsUpdate = !0),
      (this.slopeLineMaterial = this._lineMaterial),
      (this.horizontalLineMaterial = new bi(this.createDefaultDashedLineMaterialParameters())),
      (this.horizontalLineMaterial.color = new d(this.horizontalColor)),
      (this.verticalLineMaterial = new bi(this.createDefaultDashedLineMaterialParameters())),
      (this.verticalLineMaterial.color = new d(this.verticalColor)),
      (this.projectionLineMaterial = new bi(this.createDefaultDashedLineMaterialParameters())));
  }
  createArrows() {
    const t = 1.4,
      e = We(t),
      i = We(t),
      s = We(t);
    (e.applyMatrix4(new n().setPosition(0, 0, -1.4)),
      (this.arrow1 = Re(e, this._handleMaterial, this._api, this.adjustArrowScale)),
      (this.arrow2 = Re(i, this._handleMaterial, this._api, this.adjustArrowScale)),
      (this.arrow3 = Re(s, this._handleMaterial, this._api, this.adjustArrowScale)),
      this.add(this.arrow1),
      this.add(this.arrow2),
      this.add(this.arrow3));
  }
  adjustArrowScale = (t) => {
    if (this.lowPoint && this.highPoint) {
      if (this.arrow2.position.equals(Le.zero)) return t;
      (this.arrow1.getWorldPosition(this.startScreenPos).project(this._api.camera),
        this.arrow2.getWorldPosition(this.endScreenPos).project(this._api.camera),
        (this.startScreenPos.z = this.endScreenPos.z = 0));
      const e = this.startScreenPos.distanceTo(this.endScreenPos);
      return t * Z.clamp(5 * e, 0, 1);
    }
    return t;
  };
  createOtherLines() {
    ((this.slopeLine = new vi(new Li(), this.slopeLineMaterial)),
      this.add(this.slopeLine),
      (this.verticalLine = new vi(new Li(), this.verticalLineMaterial)),
      (this.horizontalLine = new vi(new Li(), this.horizontalLineMaterial)),
      (this.projectionLine = new vi(new Li(), this.projectionLineMaterial)));
  }
  createLabels() {
    ((this.slopeLineLabel = new Ki(this.labelOptions, this._api)),
      (this.verticalLineLabel = new Ki(this.labelOptions, this._api)),
      (this.horizontalLineLabel = new Ki(this.labelOptions, this._api)),
      (this.angleLabel = new xn(this.angleLabelOptions, this._api)),
      (this.slopeLineLabel.borderMask = Ye.All),
      (this.verticalLineLabel.borderMask = Ye.All),
      (this.horizontalLineLabel.borderMask = Ye.All),
      this.updateLabelAppearance(),
      this.add(this.angleLabel));
  }
  start(t) {
    super.start(t);
  }
  update(t) {
    (super.update(t), this.updateSlopeDisplay());
  }
  updateSlopeDisplay() {
    (this.applySnapRules(),
      this.applyHeightRules(),
      this.updateLocalPositions(),
      this.updateLines(),
      this.updateMeasurements());
  }
  applySnapRules() {
    (this._startPoint.copy(this.startPick.point),
      this._endPoint.copy(this.endPick.point),
      0 === this.orthoSnapType ||
        (1 !== this.startPick.snapType && 1 !== this.endPick.snapType) ||
        (1 === this.startPick.snapType && 1 === this.endPick.snapType
          ? 1 === this.orthoSnapType
            ? this.intersectOrthoPlaneWithLine(this.startPick, this.endPick, this._endPoint)
            : 2 === this.orthoSnapType &&
              this.intersectOrthoPlaneWithLine(this.endPick, this.startPick, this._startPoint)
          : 1 === this.startPick.snapType
            ? this.projectPointToLine(this.startPick, this.endPick, this._startPoint)
            : 1 === this.endPick.snapType && this.projectPointToLine(this.endPick, this.startPick, this._endPoint)));
  }
  vectorIsValid(e) {
    return e instanceof t && !(isNaN(e.x) || isNaN(e.y) || isNaN(e.z));
  }
  projectPointToLine(t, e, i) {
    this.vectorIsValid(t.snapLineStart) &&
      this.vectorIsValid(t.snapLineEnd) &&
      (this.calculationHelperLine.set(t.snapLineStart, t.snapLineEnd),
      this.calculationHelperLine.closestPointToPoint(e.point, !1, i));
  }
  intersectOrthoPlaneWithLine(t, e, i) {
    if (!this.vectorIsValid(e.snapLineStart) || !this.vectorIsValid(e.snapLineEnd)) return;
    (this.lineDirection.copy(e.snapLineEnd).sub(e.snapLineStart).normalize(),
      this.orthoPlaneNormal.copy(t.snapLineEnd).sub(t.snapLineStart).normalize(),
      this.orthoPlane.setFromNormalAndCoplanarPoint(this.orthoPlaneNormal, t.point));
    const n = this.orthoPlaneNormal.dot(this.lineDirection);
    if (Math.abs(n) < 1e-6) return null;
    const s = this.orthoPlaneNormal.dot(t.point.clone().sub(e.point)) / n;
    i.copy(e.point.clone().add(this.lineDirection.clone().multiplyScalar(s)));
  }
  applyHeightRules() {
    (this._startPoint.z > this._endPoint.z
      ? (this.highPoint.copy(this._startPoint), this.lowPoint.copy(this._endPoint))
      : (this.highPoint.copy(this._endPoint), this.lowPoint.copy(this._startPoint)),
      this.calculateIntersectionPoint());
  }
  calculateIntersectionPoint() {
    1 === this.orthoLineDirection
      ? this.intersectionPoint.set(this.highPoint.x, this.highPoint.y, this.lowPoint.z)
      : this.intersectionPoint.set(this.lowPoint.x, this.lowPoint.y, this.highPoint.z);
  }
  updateLocalPositions() {
    (this.localHighPoint.copy(this.worldToLocal(this.highPoint.clone())),
      this.localLowPoint.copy(this.worldToLocal(this.lowPoint.clone())),
      this.localIntersectionPoint.copy(this.worldToLocal(this.intersectionPoint.clone())),
      this.localStartPoint.copy(this.worldToLocal(this._startPoint.clone())),
      this.localEndPoint.copy(this.worldToLocal(this._endPoint.clone())));
  }
  updateLines() {
    (this.slopeLine.update([this.localHighPoint, this.localLowPoint]),
      this.horizontalLine.update([this.localLowPoint, this.localIntersectionPoint]),
      this.verticalLine.update([this.localIntersectionPoint, this.localHighPoint]),
      this.updateProjectionLines(),
      this.updateArrows());
  }
  updateProjectionLines() {
    this.startPick.point.equals(this._startPoint)
      ? this.endPick.point.equals(this._endPoint)
        ? (this.projectionLine.parent && this.remove(this.projectionLine), this._line.parent && this.remove(this._line))
        : (this.projectionLine.update([this.endHandle.position, this.localEndPoint]),
          this.projectionLine.parent || this.add(this.projectionLine),
          this._line.parent || this.add(this._line))
      : (this.projectionLine.update([this.startHandle.position, this.localStartPoint]),
        this.projectionLine.parent || this.add(this.projectionLine),
        this._line.parent || this.add(this._line));
  }
  updateArrows() {
    (this.arrow1.position.copy(this.localHighPoint),
      this.arrow2.position.copy(this.localLowPoint),
      this.arrow3.position.copy(
        this.localLowPoint.clone().add(this.localHighPoint.clone().sub(this.localLowPoint).multiplyScalar(0.5))
      ),
      this.arrow1.lookAt(this.lowPoint),
      this.arrow1.rotateX(Math.PI),
      this.arrow2.lookAt(this.highPoint),
      this.arrow3.lookAt(this.highPoint));
  }
  updateMeasurements() {
    const t = this.worldToLocal(this.lowPoint.clone()),
      e = this.worldToLocal(this.highPoint.clone()),
      i = this.worldToLocal(this.intersectionPoint.clone());
    (this.updateLabelAppearance(),
      this.updateAngleText(t, e),
      this.slopeLineLabel.update(t, e),
      this.horizontalLineLabel.update(t, i),
      this.verticalLineLabel.update(i, e));
  }
  updateAngleText(t, e) {
    this.angleLabel.update(e, t);
  }
  updateLabelAppearance() {
    this.selected ? this.changeLabelStyleToSelected() : this.changeLabelStyleToUnselected();
  }
  changeLabelStyleToSelected() {
    (Object.assign(this.angleLabel, this.activeMainStyle),
      Object.assign(this.slopeLineLabel, this.activeMainStyle),
      Object.assign(this.verticalLineLabel, this.activeMainStyle),
      Object.assign(this.horizontalLineLabel, this.activeMainStyle));
  }
  changeLabelStyleToUnselected() {
    const t = Ge(this.color);
    (Object.assign(this.chosenLineStyle, {
      color: t < 0.5 ? '#ffffff' : '#000000',
      backgroundColor: '#' + this.color.getHexString(),
      borderColor: void 0,
    }),
      Object.assign(this.angleLabel, this.chosenLineStyle),
      Object.assign(this.slopeLineLabel, this.chosenLineStyle),
      Object.assign(this.horizontalLineLabel, this.horizontalLineStyle),
      Object.assign(this.verticalLineLabel, this.verticalLineStyle));
  }
  updateAllMeasurementText() {
    (this.updateMeasurementOptions(),
      this.angleLabel && this.angleLabel.updateText(this.angleLabelOptions),
      this.slopeLineLabel.updateText(this.labelOptions),
      this.horizontalLineLabel.updateText(this.labelOptions),
      this.verticalLineLabel.updateText(this.labelOptions),
      this.updateLabels(),
      this._api.renderingManager.redraw(!1));
  }
  updateMeasurementOptions() {
    ((this.labelOptions = {
      decimals: this._api.settingsDispatcher.settings.decimals,
      lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
      customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
    }),
      (this.angleLabelOptions = {
        decimals: this._api.settingsDispatcher.settings.decimals,
        lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
        customSlopeAngleFormatter: this._api.settingsDispatcher.settings.customSlopeAngleFormatter,
      }));
  }
  dispose() {
    (this.angleLabel.dispose(),
      this.slopeLineLabel.dispose(),
      this.horizontalLineLabel.dispose(),
      this.verticalLineLabel.dispose(),
      super.dispose(),
      this.removeLengthLabels());
  }
  removeLengthLabels() {
    (this.remove(this.slopeLineLabel), this.remove(this.horizontalLineLabel), this.remove(this.verticalLineLabel));
  }
  addLengthLabels() {
    (this.add(this.slopeLineLabel), this.add(this.horizontalLineLabel), this.add(this.verticalLineLabel));
  }
  activeCallback() {
    (super.activeCallback(), this.updateLabelAppearance(), this.updateLabels());
  }
  updateLabels() {
    (this.angleLabel && this.angleLabel.updateTexture(),
      this.slopeLineLabel && this.slopeLineLabel.updateTexture(),
      this.verticalLineLabel && this.verticalLineLabel.updateTexture(),
      this.horizontalLineLabel && this.horizontalLineLabel.updateTexture());
  }
  pickSnapped(t, e, i) {
    (this.pickLineSnapped(t, e, i, this._line),
      this.pickLineSnapped(t, e, i, this.verticalLine),
      this.pickLineSnapped(t, e, i, this.horizontalLine),
      e.includes(2) &&
        (this.pickPointSnapped(t, this.startPick.point, i),
        this.pickPointSnapped(t, this.endPick.point, i),
        this.pickPointSnapped(t, this.intersectionPoint, i)));
  }
  pickLineSnapped(t, e, i, n) {
    if (e.includes(1)) {
      const e = i.length;
      if ((n.raycast(t, i), i[e])) {
        const n = i[e];
        ((n.snapType = 1),
          (n.object = this),
          (n.model = this.parent),
          (n.snapLineStart = this.startPick.point),
          (n.snapLineEnd = this.endPick.point),
          (n.caster = t),
          (n.pickPriority = 1));
      }
    }
  }
  removeVerticalAndHorizontal() {
    (this.horizontalLine && this.horizontalLine.parent && this.remove(this.horizontalLine),
      this.horizontalLine && this.verticalLine.parent && this.remove(this.verticalLine),
      this.removeLengthLabels(),
      this._api.renderingManager.redraw());
  }
  addVerticalAndHorizontal() {
    (this.horizontalLine && !this.horizontalLine.parent && this.add(this.horizontalLine),
      this.verticalLine && !this.verticalLine.parent && this.add(this.verticalLine),
      this.addLengthLabels(),
      this._api.renderingManager.redraw());
  }
  setDisplayMode(t) {
    ((this.displayMode = t), 0 === t ? this.removeVerticalAndHorizontal() : 1 === t && this.addVerticalAndHorizontal());
  }
  setOrthoSnapType(t) {
    ((this.orthoSnapType = t), this.startPick && this.endPick && this.updateSlopeDisplay());
  }
  setOrthoLineDirection(t) {
    ((this.orthoLineDirection = t), this.startPick && this.endPick && this.updateSlopeDisplay());
  }
  select() {
    (super.select(), (this.keySubscription = this._api.inputHandler.keyDown$.subscribe(this.onKey)));
  }
  deselect() {
    (super.deselect(), this.keySubscription && this.keySubscription.unsubscribe());
  }
  onKey = (t) => {
    this.selected &&
      (t.code === Qi.Key.Tab && (t.preventDefault(), this.switchDisplayMode()),
      'KeyD' === t.code && (t.preventDefault(), this.switchOrthoMode()));
  };
  switchOrthoMode() {
    (1 === this.orthoSnapType
      ? this.setOrthoSnapType(2)
      : 2 === this.orthoSnapType
        ? this.setOrthoSnapType(0)
        : this.setOrthoSnapType(1),
      this._api.renderingManager.redraw());
  }
  switchDisplayMode() {
    0 === this.displayMode ? this.setDisplayMode(1) : this.setDisplayMode(0);
  }
  dragStart(t) {
    super.dragStart(t);
  }
  dragging(t) {
    (super.dragging(t), this.updateSlopeDisplay());
  }
  dragEnd(t) {
    super.dragEnd(t);
  }
}
class _n extends Ei {
  model;
  static get Name() {
    return 'slopeMeasurement';
  }
  displayMode = 0;
  orthoSnapType = 1;
  orthoLineDirection = 0;
  constructor(t, e, i) {
    (super(_n.Name, t, i), (this.model = e));
  }
  _createMarkup(t) {
    const e = new Pn(this.name, this.markupSettings.color, this.api, this.displayMode, t);
    return (e.setOrthoLineDirection(this.orthoLineDirection), this.model.add(e), e);
  }
  add(t, e, i, n) {
    return super.add(t, e, i, n);
  }
  setDisplayMode(t) {
    this.displayMode = t;
    for (const e of this.model.root.children) 'slopeMeasurement' === e.name && e.setDisplayMode(t);
  }
  onStart(t) {
    (super.onStart(t), this.object.setOrthoSnapType(this.orthoSnapType));
  }
  setOrthoSnapType(t) {
    ((this.orthoSnapType = t), this.object && this.object.setOrthoSnapType(t));
  }
  setOrthoLineDirection(t) {
    this.orthoLineDirection = t;
    for (const e of this.model.root.children) 'slopeMeasurement' === e.name && e.setOrthoLineDirection(t);
    this.api.renderingManager.redraw();
  }
}
class Sn extends oi {
  constructor(t, e) {
    (super(t, e),
      this.alignment.set(0.5, 0),
      'custom' === t.lengthUnit
        ? (this._formatter = t.customLengthFormatter)
        : (this._formatter = je(t.lengthUnit, t.decimals)));
  }
  updatePolyMeasureText(e, i) {
    const n = e.linePoints.slice();
    (i && n.push(i),
      n.length < 2 ? (this._unformattedValue = 0) : (this._unformattedValue = fn(n)),
      (this.text = this._formatter(this._unformattedValue)),
      this.updateTexture(),
      this.position.copy(
        (function (e) {
          const i = 0.5 * fn(e);
          let n = 0,
            s = 0,
            r = new t();
          for (; n < i && s < e.length; ) {
            const t = i - n,
              a = e[s + 1].clone().sub(e[s]).normalize();
            ((r = e[s].clone().add(a.multiplyScalar(t))), (s += 1), (n = fn(e.slice(0, s + 1))));
          }
          return r;
        })(n)
      ),
      (this.visible = !0));
  }
}
function Ln(t, e, i) {
  const n = { color: '#000000', backgroundColor: '#ffffff', borderColor: '#ffffff' };
  return ((n.color = t), e && (n.backgroundColor = e), i && (n.borderColor = i), n);
}
class Mn extends Mi {
  label;
  segmentLabels = [];
  activeMainStyle = { color: '#ffcc02', backgroundColor: '#363545' };
  startingNew = !1;
  _linePoints = [];
  _hoverPoint = new t();
  _showSegmentSlopes = !1;
  _showSegmentDistances = !1;
  _showVerticalMeasurements = !1;
  _showHorizontalMeasurements = !1;
  horizontalLineStyle;
  verticalLineStyle;
  distanceLineStyle;
  slopeLineStyle;
  horizontalColor = '#0000ff';
  verticalColor = '#006600';
  distanceColor = '#ff6600';
  slopeColor = '#cc00cc';
  picks = [];
  get linePoints() {
    return this._linePoints;
  }
  set linePoints(t) {
    ((this._linePoints = t), this._line.update(this._linePoints), this.updateSegmentLabels());
  }
  constructor(t, e, i, n) {
    (super(t, e, i, void 0, void 0, n),
      this.createStyles(),
      this.updateText(),
      this.settingSubscriptions.set('lengthUnit', () => this.updateAllPolylineText()),
      this.settingSubscriptions.set('decimals', () => this.updateAllPolylineText()),
      this.settingSubscriptions.set('customLengthFormatter', () => this.updateAllPolylineText()),
      this.settingSubscriptions.set('customSlopeAngleFormatter', () => this.updateAllPolylineText()),
      this.settingSubscriptions.set('color', () => {
        ((this._line.material.color = this._api.settingsDispatcher.settings.color), this.updateSegmentLabels());
      }),
      this.subscribeToSettings());
  }
  createStyles() {
    this.createTextStyles();
  }
  createTextStyles() {
    ((this.verticalLineStyle = Ln(this.verticalColor, '#ffffff', this.verticalColor)),
      (this.horizontalLineStyle = Ln(this.horizontalColor, '#ffffff', this.horizontalColor)),
      (this.distanceLineStyle = Ln(this.distanceColor, '#ffffff', this.distanceColor)),
      (this.slopeLineStyle = Ln(this.slopeColor, '#ffffff', this.slopeColor)));
  }
  updateAllPolylineText() {
    (this.updateText(),
      this.label && this.label.updateTexture(),
      this.updateSegmentLabels(),
      this._api.renderingManager.redraw(!1));
  }
  updateText(t) {
    if (
      (this.label ||
        ((this.label = new Sn(
          {
            lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
            customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
            decimals: this._api.settingsDispatcher.settings.decimals,
            modelId: 'markup',
            objectId: this.id,
          },
          this._api
        )),
        this.add(this.label)),
      this.label)
    ) {
      if (this.selected) Object.assign(this.label, this.activeMainStyle);
      else {
        const t = Ge(this.color);
        Object.assign(this.label, {
          color: t < 0.5 ? '#ffffff' : '#000000',
          backgroundColor: '#' + this.color.getHexString(),
        });
      }
      (this.label.updatePolyMeasureText(this, t),
        this.label.updateText({
          lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
          customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
          decimals: this._api.settingsDispatcher.settings.decimals,
          modelId: 'markup',
          objectId: this.id,
        }));
    }
  }
  updateSegmentLabels() {
    if (
      (this.segmentLabels.forEach((t) => {
        (t.parent && this.remove(t), 'dispose' in t && t.dispose());
      }),
      (this.segmentLabels = []),
      !(this._linePoints.length < 2))
    ) {
      for (let t = 0; t < this._linePoints.length - 1; t++) {
        const e = this._linePoints[t],
          i = this._linePoints[t + 1];
        this.createSegmentLabels(e, i);
      }
      this._api.renderingManager.redraw(!1);
    }
  }
  updateSegmentLabelsWithHover(t) {
    if (
      (this._showSegmentSlopes ||
        this._showSegmentDistances ||
        this._showVerticalMeasurements ||
        this._showHorizontalMeasurements) &&
      (this.segmentLabels.forEach((t) => {
        (t.parent && this.remove(t), 'dispose' in t && t.dispose());
      }),
      (this.segmentLabels = []),
      !(this._linePoints.length < 1))
    ) {
      for (let t = 0; t < this._linePoints.length - 1; t++) {
        const e = this._linePoints[t],
          i = this._linePoints[t + 1];
        this.createSegmentLabels(e, i);
      }
      if (this._linePoints.length >= 1) {
        const e = this._linePoints[this._linePoints.length - 1];
        this.createSegmentLabels(e, t);
      }
    }
  }
  createSegmentLabels(t, e) {
    [
      { condition: this._showSegmentDistances, create: () => this.createDistanceLabel(t, e) },
      { condition: this._showSegmentSlopes, create: () => this.createSlopeLabel(t, e) },
      { condition: this._showHorizontalMeasurements, create: () => this.createHorizontalMeasurement(t, e) },
      { condition: this._showVerticalMeasurements, create: () => this.createVerticalMeasurement(t, e) },
    ].forEach(({ condition: t, create: e }) => {
      t && e();
    });
  }
  createDistanceLabel(t, e) {
    const i = new Ki(this.getLabelOptions(), this._api);
    (i.update(t, e), this.applyLabelStyling(i, 'distance'), this.addLabelToScene(i));
  }
  createSlopeLabel(t, e) {
    const i = new xn(this.getSlopeLabelOptions(), this._api),
      { highPoint: n, lowPoint: s } = this.getHighAndLowPoints(t, e);
    (i.update(n, s), this.applyLabelStyling(i, 'slope'), this.addLabelToScene(i));
  }
  createHorizontalMeasurement(e, i) {
    const n = this.createHorizontalLine(e, i);
    (this.add(n), this.segmentLabels.push(n));
    const s = new Ki(this.getLabelOptions(), this._api),
      r = new t(e.x, e.y, e.z),
      a = new t(i.x, i.y, e.z);
    (s.update(r, a), this.applyLabelStyling(s, 'horizontal'), this.addLabelToScene(s));
  }
  createVerticalMeasurement(e, i) {
    const n = this.createVerticalLine(e, i);
    (this.add(n), this.segmentLabels.push(n));
    const s = new Ki(this.getLabelOptions(), this._api),
      r = new t(i.x, i.y, e.z),
      a = new t(i.x, i.y, i.z);
    (s.update(r, a), this.applyLabelStyling(s, 'vertical'), this.addLabelToScene(s));
  }
  getHighAndLowPoints(t, e) {
    return { highPoint: t.z > e.z ? t : e, lowPoint: t.z > e.z ? e : t };
  }
  applyLabelStyling(t, e) {
    (this.selected ? this.applySelectedStyling(t) : this.applyDefaultStyling(t, e), (t.borderMask = Ye.All));
  }
  applySelectedStyling(t) {
    Object.assign(t, {
      color: this.activeMainStyle.color,
      backgroundColor: this.activeMainStyle.backgroundColor,
      borderColor: this.activeMainStyle.backgroundColor,
    });
  }
  applyDefaultStyling(t, e) {
    switch (e) {
      case 'distance':
        Object.assign(t, this.distanceLineStyle);
        break;
      case 'slope':
        Object.assign(t, this.slopeLineStyle);
        break;
      case 'horizontal':
        Object.assign(t, this.horizontalLineStyle);
        break;
      case 'vertical':
        Object.assign(t, this.verticalLineStyle);
    }
  }
  addLabelToScene(t) {
    (this.add(t), this.segmentLabels.push(t), (t.visible = !0), t.updateTexture());
  }
  createMeasurementLine(t, e, i) {
    console.log('createMeasurementLine');
    const n = new q().setFromPoints([t, e]),
      s = new X({ color: i, linewidth: 2, transparent: !1, clippingPlanes: this._api.renderingManager.clippingPlanes }),
      r = new J(n, s);
    return ((r.visible = !0), r);
  }
  createHorizontalLine(e, i) {
    const n = new t(e.x, e.y, e.z),
      s = new t(i.x, i.y, e.z);
    return this.createMeasurementLine(n, s, this.horizontalColor);
  }
  createVerticalLine(e, i) {
    const n = new t(i.x, i.y, e.z),
      s = new t(i.x, i.y, i.z);
    return this.createMeasurementLine(n, s, this.verticalColor);
  }
  getBaseLabelOptions() {
    return {
      decimals: this._api.settingsDispatcher.settings.decimals,
      lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
      modelId: 'markup',
      objectId: this.id,
    };
  }
  getLabelOptions() {
    return {
      ...this.getBaseLabelOptions(),
      customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
    };
  }
  getSlopeLabelOptions() {
    return {
      ...this.getBaseLabelOptions(),
      customSlopeAngleFormatter: this._api.settingsDispatcher.settings.customSlopeAngleFormatter,
    };
  }
  get showSegmentSlopes() {
    return this._showSegmentSlopes;
  }
  get showSegmentDistances() {
    return this._showSegmentDistances;
  }
  get showVerticalMeasurements() {
    return this._showVerticalMeasurements;
  }
  get showHorizontalMeasurements() {
    return this._showHorizontalMeasurements;
  }
  set showSegmentSlopes(t) {
    ((this._showSegmentSlopes = t), this.updateSegmentLabels());
  }
  set showSegmentDistances(t) {
    ((this._showSegmentDistances = t), this.updateSegmentLabels());
  }
  set showVerticalMeasurements(t) {
    ((this._showVerticalMeasurements = t), this.updateSegmentLabels());
  }
  set showHorizontalMeasurements(t) {
    ((this._showHorizontalMeasurements = t), this.updateSegmentLabels());
  }
  updateSegmentLabelColors() {
    (this.updateSegmentLabels(), this._api.renderingManager.redraw(!1));
  }
  setMeasurementColors(t, e, i, n) {
    (t && (this.horizontalColor = t),
      e && (this.verticalColor = e),
      i && (this.distanceColor = i),
      n && (this.slopeColor = n),
      this.createTextStyles(),
      this.updateSegmentLabels(),
      this._api.renderingManager.redraw(!1));
  }
  getSegmentCount() {
    return Math.max(0, this._linePoints.length - 1);
  }
  getSegmentInfo(t) {
    if (t < 0 || t >= this.getSegmentCount()) return null;
    const e = this._linePoints[t],
      i = this._linePoints[t + 1],
      n = this.localToWorld(e.clone()),
      s = this.localToWorld(i.clone()),
      r = e.distanceTo(i),
      a = Math.sqrt(Math.pow(i.x - e.x, 2) + Math.pow(i.y - e.y, 2)),
      o = i.z - e.z;
    let l = 0;
    a > 0.001 && (l = (o / a) * 100);
    const c = a,
      h = Math.abs(o);
    return {
      startPoint: e.clone(),
      endPoint: i.clone(),
      distance: r,
      slope: l,
      horizontalDistance: c,
      verticalDistance: h,
      startPointWorld: n,
      endPointWorld: s,
    };
  }
  getAllSegmentsInfo() {
    const t = [],
      e = this.getSegmentCount();
    for (let i = 0; i < e; i++) {
      const e = this.getSegmentInfo(i);
      e && t.push({ segmentIndex: i, ...e });
    }
    return t;
  }
  start(t) {
    (super.start(t), (this.linePoints = [this.startHandle.position]), (this.picks = [t]), this.updateText());
  }
  hover(t) {
    const e = this.worldToLocal(t.point.clone());
    ((this._hoverPoint = e),
      (this.endPick = t),
      (this.endHandle.visible = !0),
      this.startingNew
        ? this.updateText()
        : (this._line.update(this.linePoints.concat(e.clone())),
          this.endHandle.position.copy(e),
          this.updateText(e),
          this.updateSegmentLabelsWithHover(e)),
      this._api.renderingManager.redraw(!1));
  }
  click(t) {
    const e = this.worldToLocal(t.point.clone());
    if (this.startingNew) ((this.linePoints = [e]), (this.startingNew = !1), this.startHandle.position.copy(e));
    else {
      if (!(this.linePoints[this.linePoints.length - 1].distanceTo(e) > 0.01)) return !1;
      (this.linePoints.push(e), this.picks.push(t), this.updateSegmentLabels());
    }
    return (this.updateText(), this._api.renderingManager.redraw(!1), !1);
  }
  endCurrentMeasurement() {
    ((this.startingNew = !0),
      this._linePoints.length < 2 && this._linePoints.push(this._hoverPoint),
      this._line.update(this._linePoints),
      this.endHandle.position.copy(this._linePoints[this._linePoints.length - 1]),
      this.updateText(),
      this.updateSegmentLabels(),
      this._api.eventDispatcher.dispatch(new CustomEvent('markupmodified', { detail: this })),
      this._api.renderingManager.redraw(!1));
  }
  value() {
    return fn(this._linePoints);
  }
  activeCallback() {
    (super.activeCallback(),
      this.label.updateTexture(),
      this.updateSegmentLabels(),
      this.segmentLabels.forEach((t) => {
        'updateTexture' in t && t.updateTexture();
      }));
  }
  dispose() {
    (this.label && this.label.dispose(),
      this.segmentLabels.forEach((t) => {
        'dispose' in t && t.dispose();
      }),
      (this.segmentLabels = []),
      super.dispose());
  }
  updateLine(t, e) {
    const i = this.linePoints.slice(),
      n = i[0],
      s = i[i.length - 1];
    n && s && (n.copy(t), s.copy(e), (this.linePoints = i), this.updateText());
  }
  deselect() {
    (super.deselect(), this.updateText(), this.updateSegmentLabels());
  }
  select() {
    (super.select(), this.updateText(), this.updateSegmentLabels());
  }
}
class kn extends pn {
  model;
  static get Name() {
    return 'polylineMeasurement';
  }
  finishedKeySubscription;
  finishedDoubleTapSubscription;
  _showSegmentSlopes = !1;
  _showSegmentDistances = !1;
  _showVerticalMeasurements = !1;
  _showHorizontalMeasurements = !1;
  constructor(t, e, i) {
    (super(kn.Name, t, i), (this.model = e));
  }
  onEnabled() {
    (super.onEnabled(),
      (this.finishedKeySubscription = this.inputHandler.keyDown$.subscribe((t) => {
        ('Space' !== t.code && t.code !== Qi.Key.Enter) ||
          (t.preventDefault(), this.object?.endCurrentMeasurement(), this.onEnd());
      })));
    const t = this.inputHandler.createDoubleTapObservable({ button: 0 });
    this.finishedDoubleTapSubscription = t.subscribe(() => {
      (this.object.endCurrentMeasurement(), this.onEnd());
    });
  }
  onDisabled() {
    (super.onDisabled(), this.finishedKeySubscription.unsubscribe(), this.finishedDoubleTapSubscription.unsubscribe());
  }
  _createMarkup(t) {
    const e = new Mn(this.name, this.markupSettings.color, this.api, t);
    return (
      (e.showSegmentSlopes = this._showSegmentSlopes),
      (e.showSegmentDistances = this._showSegmentDistances),
      (e.showVerticalMeasurements = this._showVerticalMeasurements),
      (e.showHorizontalMeasurements = this._showHorizontalMeasurements),
      this.model.add(e),
      e
    );
  }
  add(t, e, i) {
    (this.onStart(t[0]),
      (this.object.origin = i),
      e && ((this.object.color = e), this.object.updateSegmentLabelColors()));
    for (let e = 1; e < t.length; e++) (this.onHover(t[e]), this.onClick(t[e]));
    this.object.endCurrentMeasurement();
    const n = this.object;
    return (this.onEnd(), n);
  }
  set showSegmentSlopes(t) {
    ((this._showSegmentSlopes = t), this.object && (this.object.showSegmentSlopes = t));
  }
  set showSegmentDistances(t) {
    ((this._showSegmentDistances = t), this.object && (this.object.showSegmentDistances = t));
  }
  set showVerticalMeasurements(t) {
    ((this._showVerticalMeasurements = t), this.object && (this.object.showVerticalMeasurements = t));
  }
  set showHorizontalMeasurements(t) {
    ((this._showHorizontalMeasurements = t), this.object && (this.object.showHorizontalMeasurements = t));
  }
  get showSegmentSlopes() {
    return this._showSegmentSlopes;
  }
  get showSegmentDistances() {
    return this._showSegmentDistances;
  }
  get showVerticalMeasurements() {
    return this._showVerticalMeasurements;
  }
  get showHorizontalMeasurements() {
    return this._showHorizontalMeasurements;
  }
}
class Tn {
  _arrowMaterial;
  _alignmentMeasurement;
  _api;
  _startArrowMarker;
  _endArrowMarker;
  constructor(t, e, i) {
    ((this._arrowMaterial = t), (this._alignmentMeasurement = e), (this._api = i), this.createArrows());
  }
  createArrows() {
    const t = We(1.2);
    ((this._startArrowMarker = this.createArrow(t)),
      (this._endArrowMarker = this.createArrow(t)),
      (this._startArrowMarker.visible = !1),
      (this._endArrowMarker.visible = !1));
  }
  createArrow(t) {
    const e = Re(t, this._arrowMaterial, this._api, this.adjustArrowScale);
    return ((e.renderOrder = 1), this._alignmentMeasurement.add(e), e);
  }
  adjustArrowScale = (e) => {
    if (this._endArrowMarker.position.equals(Le.zero)) return e;
    const i = new t(),
      n = new t();
    (this._startArrowMarker.getWorldPosition(i).project(this._api.camera),
      this._endArrowMarker.getWorldPosition(n).project(this._api.camera),
      (i.z = n.z = 0));
    const s = i.distanceTo(n);
    return e * Z.clamp(5 * s, 0, 1);
  };
  updateArrowMarkers(t, e) {
    (this._startArrowMarker.position.copy(t),
      this._startArrowMarker.lookAt(this._alignmentMeasurement.localToWorld(e.clone())),
      this._endArrowMarker.position.copy(e),
      this._endArrowMarker.lookAt(this._alignmentMeasurement.localToWorld(t.clone())),
      (this._startArrowMarker.visible = !0),
      (this._endArrowMarker.visible = !0));
  }
}
class An {
  _api;
  _alignmentMeasurement;
  _labelOptions;
  _textLabel;
  get text() {
    return this._textLabel.text;
  }
  set text(t) {
    ((this._textLabel.text = t), this._textLabel.updateTexture(), (this._textLabel.visible = !0));
  }
  constructor(t, e, i) {
    ((this._api = e),
      (this._alignmentMeasurement = i),
      (this._labelOptions = {
        lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
        customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
        decimals: this._api.settingsDispatcher.settings.decimals,
        modelId: 'markup',
      }),
      (this._textLabel = new rn(this._labelOptions, this._api)),
      this._textLabel.alignment.set(0.5, -0.5),
      this._textLabel.updateAttributes(),
      (this._textLabel.visible = !1),
      this._alignmentMeasurement.add(this._textLabel),
      this.applyColor(t));
  }
  applyColor(t) {
    this._textLabel &&
      ((this._textLabel.color = '#' + t.getHexString()),
      (this._textLabel.borderColor = '#' + t.getHexString()),
      this._textLabel.updateTexture());
  }
  setPosition(t) {
    this._textLabel.position.copy(t);
  }
  dispose() {
    this._textLabel.dispose();
  }
}
class En extends Ee {
  _chosenLineStyle = { color: '#ffffff', backgroundColor: '#000000' };
  _activeMainStyle = { color: '#ffcc02', backgroundColor: '#363545' };
  _arrowMaterial;
  _arrowMarker1;
  _arrowMarker2;
  _arrowMarker3;
  _lineMaterial;
  _line1;
  _line2;
  _line3;
  _labelOptions;
  _label1;
  _label2;
  _label3;
  _alignmentPick;
  _pointPick;
  _groundPick;
  _mileageLabel;
  constructor(t, e, i, n) {
    (super(t, i, n),
      (this._arrowMaterial = new V({
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        transparent: !1,
        clippingPlanes: this._api.renderingManager.clippingPlanes,
      })),
      (this._lineMaterial = new bi({
        linewidth: 2,
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        clippingPlanes: this._api.renderingManager.clippingPlanes,
      })),
      this.coloredMaterials.push(this._arrowMaterial, this._lineMaterial),
      this.applyColor(e),
      (this._arrowMarker1 = new Tn(this._arrowMaterial, this, this._api)),
      (this._arrowMarker2 = new Tn(this._arrowMaterial, this, this._api)),
      (this._arrowMarker3 = new Tn(this._arrowMaterial, this, this._api)),
      this.createLines(),
      this.updateMeasurementOptions(),
      (this.color = e),
      (this._mileageLabel = new An(e, i, this)));
  }
  get alignmentPick() {
    return this._alignmentPick;
  }
  get pointPick() {
    return this._pointPick;
  }
  get groundPick() {
    return this._groundPick;
  }
  get mileageText() {
    return this._mileageLabel.text;
  }
  addMeasurement(t, e, i, n) {
    ((this._pointPick = e),
      (this._alignmentPick = i),
      (this._groundPick = t),
      this.position.copy(e.point),
      this.updateMatrixWorld(!1));
    const s = this.worldToLocal(e.point.clone()),
      r = this.worldToLocal(i.point.clone()),
      a = this.worldToLocal(t.point.clone());
    (this._line1.update([a, s]),
      this._line2.update([s, r]),
      this._line3.update([r, a]),
      this._arrowMarker1.updateArrowMarkers(a, s),
      this._arrowMarker2.updateArrowMarkers(s, r),
      this._arrowMarker3.updateArrowMarkers(r, a),
      this.updateMeasurementLabels(s, r, a),
      this._mileageLabel.setPosition(this.worldToLocal(i.point.clone())),
      (this._mileageLabel.text = n),
      this.updateBoundingBox(),
      this._api.renderingManager.redraw(!1),
      this.dispatchModifiedEvent());
  }
  pickSnapped(t, e, i) {
    (this.pickLineSnapped(t, e, i, this._line1),
      this.pickLineSnapped(t, e, i, this._line2),
      this.pickLineSnapped(t, e, i, this._line3),
      e.includes(2) &&
        (this.pickPointSnapped(t, this._alignmentPick.point, i),
        this.pickPointSnapped(t, this._pointPick.point, i),
        this.pickPointSnapped(t, this._groundPick.point, i)));
  }
  pickLineSnapped(t, e, i, n) {
    if (e.includes(1)) {
      const e = i.length;
      if ((n.raycast(t, i), i[e])) {
        const n = i[e];
        ((n.snapType = 1),
          (n.object = this),
          (n.model = this.parent),
          (n.snapLineStart = this._alignmentPick.point),
          (n.snapLineEnd = this._pointPick.point),
          (n.caster = t),
          (n.pickPriority = 1));
      }
    }
  }
  applyColor(t) {
    (super.applyColor(t), this._mileageLabel && this._mileageLabel.applyColor(t));
  }
  select() {
    (super.select(), this.updateSelection());
  }
  deselect() {
    (super.deselect(), this.updateSelection());
  }
  updateSelection() {
    (this.updateLabelAppearance(this._label1),
      this.updateLabelAppearance(this._label2),
      this.updateLabelAppearance(this._label3),
      this._label1.updateTexture(),
      this._label2.updateTexture(),
      this._label3.updateTexture());
  }
  dispose() {
    (this._label1 && this._label1.dispose(),
      this._label2 && this._label2.dispose(),
      this._label3 && this._label3.dispose(),
      this._mileageLabel && this._mileageLabel.dispose(),
      this._api.renderingManager.redraw(!1),
      super.dispose());
  }
  updateMeasurementOptions() {
    this._labelOptions = {
      lengthUnit: this._api.settingsDispatcher.settings.lengthUnit,
      customLengthFormatter: this._api.settingsDispatcher.settings.customLengthFormatter,
      decimals: this._api.settingsDispatcher.settings.decimals,
      modelId: 'markup',
      objectId: this.id,
    };
  }
  createLines() {
    ((this._line1 = new vi(new Li(), this._lineMaterial)),
      (this._line1.renderOrder = 1),
      this.add(this._line1),
      (this._line2 = new vi(new Li(), this._lineMaterial)),
      (this._line2.renderOrder = 1),
      this.add(this._line2),
      (this._line3 = new vi(new Li(), this._lineMaterial)),
      (this._line3.renderOrder = 1),
      this.add(this._line3));
  }
  updateMeasurementLabels(t, e, i) {
    (this._label1 || (this._label1 = this.createLabel(i, t)),
      this._label2 || (this._label2 = this.createLabel(t, e)),
      this._label3 || (this._label3 = this.createLabel(e, i)));
  }
  createLabel(t, e) {
    const i = new Ki(this._labelOptions, this._api);
    return (this.add(i), this.updateLabelAppearance(i), i.update(t, e), i);
  }
  updateLabelAppearance(t) {
    if (t)
      if (this.selected) Object.assign(t, this._activeMainStyle);
      else {
        const e = Ge(this.color);
        (Object.assign(this._chosenLineStyle, {
          color: e < 0.5 ? '#ffffff' : '#000000',
          backgroundColor: '#' + this.color.getHexString(),
          clippingPlanes: this._api.renderingManager.clippingPlanes,
        }),
          Object.assign(t, this._chosenLineStyle));
      }
  }
}
class Cn extends Ti {
  markupSettings;
  model;
  static get Name() {
    return 'alignmentMeasurement';
  }
  _isEnabled = !1;
  constructor(t, e, i) {
    (super(t), (this.markupSettings = e), (this.model = i), (this.name = Cn.Name));
  }
  _createMarkup(t) {
    const e = new En(this.name, this.markupSettings.color, this.api, t);
    return (this.model.add(e), e);
  }
  add(t, e, i, n, s, r) {
    const a = this._createMarkup(r);
    return (void 0 !== s && (a.color = s), a.addMeasurement(t, e, i, n), a);
  }
  set enabled(t) {
    ((this._isEnabled = t), t && this.onEnabled());
  }
  get enabled() {
    return this._isEnabled;
  }
}
class Dn extends oi {
  _position = new t();
  _area = 0;
  areaFormatter;
  constructor(t, e) {
    (super(t, e),
      this.alignment.set(0.5, 0),
      this.offset.set(15, 0),
      t.color && this.applyColor(t.color),
      (this.visible = !1),
      (this.areaFormatter = (t, e) => `${e(t)}`),
      this.updateText(t));
  }
  applyColor(t, e) {
    ((this.color = e ? '#' + e.getHexString() : Ge(t) < 0.5 ? '#ffffff' : '#000000'),
      (this.backgroundColor = '#' + t.getHexString()));
  }
  update(t, e) {
    (this._position.copy(t),
      (this._area = e),
      (this.text = this.areaFormatter(this._area, this._formatter)),
      this.updateTexture(),
      (this.visible = !0));
  }
  updateText(t) {
    (t.customAreaFormatter
      ? (this._formatter = t.customAreaFormatter)
      : (this._formatter = (t) => Math.floor(1e3 * t) / 1e3 + ' m²'),
      (this.text = this.areaFormatter(this._area, this._formatter)));
  }
}
class zn extends Ee {
  _handleMaterial = new V({
    depthTest: !0,
    depthWrite: !0,
    depthFunc: N,
    clippingPlanes: this._api.renderingManager.clippingPlanes,
  });
  handle;
  surfaceMesh;
  label;
  labelOptions;
  selectionBackgroundColor = new d('#363545');
  _centerGeometry = new R(0.5);
  pick;
  planeAngleTolerance = 0.5;
  faceAreaCalculation;
  onComplete;
  _line;
  _lineMaterial;
  constructor(e, n, s, r) {
    (super(e, s, r),
      (this._lineMaterial = new bi({
        linewidth: 4,
        depthTest: !0,
        depthWrite: !0,
        depthFunc: N,
        clippingPlanes: this._api.renderingManager.clippingPlanes,
      })),
      (this.boundingBox = new i(new t(-0.05, -0.05, -0.05), new t(0.05, 0.05, 0.05))),
      this.coloredMaterials.push(this._handleMaterial),
      (this.color = n),
      this.updateAllPositionText(),
      this.settingSubscriptions.set('customAreaFormatter', () => this.updateAllPositionText()),
      this.subscribeToSettings());
  }
  pickSnapped(t, e, i) {
    e.includes(2) ? this.pickPointSnapped(t, this.position, i) : e.includes(0) && this.pickFaceSnapped(t, i);
  }
  pickFaceSnapped(t, e) {
    if (!this.surfaceMesh) return;
    const i = t.intersectObject(this.surfaceMesh);
    if (!i || !i.length) return;
    const n = i[0];
    e.push({
      snapType: 0,
      point: n.point.clone(),
      distance: t.ray.origin.distanceTo(n.point) - 0.001,
      distanceToRay: 0,
      caster: t,
      object: this,
      id: this.id,
      model: this.parent,
      normal: n.face?.normal?.clone()?.transformDirection(this.surfaceMesh.matrix),
    });
  }
  async init(t) {
    return (
      this.position.copy(t.point),
      (this.pick = t),
      (await this.pickFace(t))
        ? (this.updateBoundingBox(), this.dispatchModifiedEvent(), this.onComplete && this.onComplete(!0), !0)
        : (this.removeMarkup(), this.onComplete && this.onComplete(!1), !1)
    );
  }
  insert(t) {
    this.init(t);
  }
  select() {
    (super.select(), this.activeCallback());
  }
  deselect() {
    (super.deselect(), this.activeCallback());
  }
  removeMarkup() {
    const t = this.parent;
    (this.removeFromParent(), this.dispose(), t instanceof li && this._api.selection.subtract(t.modelId, [this.id]));
  }
  dispose() {
    ((this.faceAreaCalculation = void 0), this.label && this.label.dispose(), super.dispose());
  }
  activeCallback() {
    (this.updateLabelAppearance(), this.label.updateTexture(), this._api.renderingManager.redraw(!1));
  }
  getAreaString() {
    return this.label.text;
  }
  updateLabelAppearance() {
    this.label &&
      (this.selected
        ? this.label.applyColor(this.selectionBackgroundColor, this._api.settingsDispatcher.settings.selectionColor)
        : this.label.applyColor(this.color));
  }
  updatePositionOptions() {
    this.labelOptions = {
      color: this.color,
      customAreaFormatter: this._api.settingsDispatcher.settings.customAreaFormatter,
      decimals: this._api.settingsDispatcher.settings.decimals,
      modelId: 'markup',
      objectId: this.id,
    };
  }
  updatePositionText(t, e) {
    (this.updatePositionOptions(),
      this.label || ((this.label = new Dn(this.labelOptions, this._api)), this.add(this.label)),
      this.label.update(t, e));
  }
  updateAllPositionText() {
    (this.updatePositionOptions(),
      this.label && (this.label.updateText(this.labelOptions), this.label.updateTexture()),
      this._api.renderingManager.redraw(!1));
  }
  async pickFace(t) {
    const e = t.object;
    if (e instanceof zn) return (e.removeMarkup(), !1);
    ((this.handle = Re(this._centerGeometry, this._handleMaterial, this._api)), this.add(this.handle));
    const i = await this.doFaceCalculation(t);
    if (!i) return !1;
    this.faceAreaCalculation = i;
    const n = this.faceAreaCalculation.calculatedArea;
    return (
      this.updatePositionText(this.position, n),
      this.updateBoundingBox(),
      this._api.renderingManager.redraw(!1),
      !0
    );
  }
  async doFaceCalculation(e) {
    const i = e.model,
      n = e.id;
    if (!i?.getEntityGeometry) return void console.warn('Model does not support face markups');
    const s = await i.getEntityGeometry(n);
    if (!s || 0 === s.length) return void console.warn('No geometries found');
    const r = i.root.matrixWorld.clone().invert(),
      a = e.point.clone().clone().applyMatrix4(r),
      o = new t();
    for (let t = 0; t < s.length; t++) {
      const e = s[t],
        r = e.transform.clone().invert();
      if ((o.copy(a).applyMatrix4(r), !e.indices)) continue;
      Te(e.positions, e.indices);
      const l = this.extractTriangleIntersectedByPoint(e.positions, e.indices, o);
      if (void 0 === l) continue;
      const { surface: c, boundary: h } = this.detectSurface(e.positions, e.indices, l, this.planeAngleTolerance);
      (this.createSurfaceMesh(e.transform, e.positions, c), this.createBoundaryLine(e.positions, e.transform, h));
      const d = this.calculateArea(e.positions, c);
      return {
        faceId: Math.floor(1e6 * Math.random()),
        boundary: [],
        triangles: [...c],
        calculatedArea: d,
        modelId: i.modelId,
        entityId: n,
        geometryIndex: t,
        meshId: this.surfaceMesh.id,
      };
    }
  }
  getBoundaryPoints(e, i, n) {
    const s = new Float32Array(3 * n.length),
      r = new t();
    let a = 0;
    for (const t of n)
      (r
        .fromArray(e, 3 * t)
        .applyMatrix4(i)
        .toArray(s, 3 * a),
        ++a);
    return s;
  }
  createSurfaceMesh(t, e, i) {
    const n = new q();
    (n.setAttribute('position', new Q(e, 3)), n.setIndex(new Q(i, 1)));
    const s = new V({
      color: this.color,
      side: m,
      clippingPlanes: this._api.renderingManager.clippingPlanes,
      polygonOffset: !0,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    ((this.surfaceMesh = new f(n, s)), this.surfaceMesh.applyMatrix4(t), this.attach(this.surfaceMesh));
  }
  createBoundaryLine(t, e, i) {
    const n = this.getBoundaryPoints(t, e, i),
      s = new Li();
    (s.setPositions(n), (this._line = new vi(s, this._lineMaterial)), this.attach(this._line));
  }
  triangleFromIndices(t, e, i, n) {
    return (n.a.fromArray(t, 3 * e[3 * i]), n.b.fromArray(t, 3 * e[3 * i + 1]), n.c.fromArray(t, 3 * e[3 * i + 2]), n);
  }
  calculateArea(t, e) {
    const i = new tt();
    let n = 0;
    for (let s = 0; s < e.length / 3; ++s) (this.triangleFromIndices(t, e, s, i), (n += i.getArea()));
    return n;
  }
  detectSurface(t, e, i, n) {
    const s = ke(e),
      r = new Set([i]),
      a = new Array(3),
      o = [i];
    for (; o.length; ) {
      const i = o.shift();
      ((a[0] = s[3 * i]), (a[1] = s[3 * i + 1]), (a[2] = s[3 * i + 2]));
      for (const s of a) {
        if (s === i) continue;
        if (r.has(s)) continue;
        this.angleBetweenTriangles(t, e, i, s) <= n && (r.add(s), o.push(s));
      }
    }
    const l = new Uint32Array(3 * r.size),
      c = [];
    let h = 0;
    for (const t of r) {
      ((l[h++] = e[3 * t]),
        (l[h++] = e[3 * t + 1]),
        (l[h++] = e[3 * t + 2]),
        (a[0] = s[3 * t]),
        (a[1] = s[3 * t + 1]),
        (a[2] = s[3 * t + 2]));
      for (let i = 0; i < 3; ++i) {
        const n = a[i];
        (n !== t && r.has(n)) || c.push(e[3 * t + i], e[3 * t + ((i + 1) % 3)]);
      }
    }
    return { surface: l, boundary: c };
  }
  angleBetweenTriangles = (() => {
    const e = new tt(),
      i = new t(),
      n = new t();
    return (t, s, r, a) => (
      this.triangleFromIndices(t, s, r, e).getNormal(i),
      this.triangleFromIndices(t, s, a, e).getNormal(n),
      i.angleTo(n)
    );
  })();
  extractTriangleIntersectedByPoint(t, e, i) {
    const n = new tt(),
      s = new O();
    for (let r = 0; r < e.length / 3; ++r) {
      (this.triangleFromIndices(t, e, r, n), n.getPlane(s));
      if (Math.abs(s.distanceToPoint(i)) < 1e-4 && n.containsPoint(i)) return r;
    }
  }
  applyColor(t) {
    (super.applyColor(t), this.label && (this.label.applyColor(t), this.label.updateTexture()));
    for (const e of this.children) e instanceof f && e.material instanceof V && e.material.color.copy(t);
  }
}
class Hn extends Oi {
  markupSettings;
  model;
  static get Name() {
    return 'surfaceMarkup';
  }
  createAsTextMarkup = !1;
  constructor(t, e, i, n) {
    (super(Hn.Name, t, n), (this.markupSettings = e), (this.model = i), (this.cursor = n), (this.snapTypes = [0]));
  }
  _createMarkup(t) {
    const e = new d(Math.random(), Math.random(), Math.random()),
      i = new zn(this.name, e, this.api, t);
    return (
      this.createAsTextMarkup
        ? (i.onComplete = (e) => {
            if (e) {
              const e = this.createTextMarkup(i, t);
              (e && this.model.add(e), i.dispose());
            }
          })
        : this.model.add(i),
      i
    );
  }
  async add(t, e, i) {
    const n = this._createMarkup(i);
    void 0 !== e && (n.color = e);
    return (await n.init(t)) ? n : void 0;
  }
  getTotalArea() {
    let t = 0;
    for (const e of this.model.root.children) e instanceof zn && (t += e.faceAreaCalculation?.calculatedArea || 0);
    return t;
  }
  createTextMarkup(t, e) {
    const i = t.faceAreaCalculation?.calculatedArea;
    if (void 0 === i) return;
    const n = this.api.toolManager.tools[on.Name];
    return n ? n.add(t.pick, t.pick, t.color, t.getAreaString(), e) : void 0;
  }
}
class On extends cn {
  _model;
  _api;
  settings;
  renderPass;
  labelPass;
  get name() {
    return 'markup';
  }
  constructor(t) {
    (super(), (this.settings = t || new ln()));
  }
  getMarkups() {
    return this._model.root.children;
  }
  set api(t) {
    this._api = t;
    const e = t.cursor;
    ((this._model = new li(this._api)), this._api.models.add(this._model, !1));
    const i = new L();
    (i.add(this._model.root),
      (this.renderPass = new dn(i, this._api.camera)),
      (this.renderPass.clear = !1),
      this._api.renderingManager.composer.addPassAfterSelection(this.renderPass));
    const n = new et();
    ((this.labelPass = new dn(i, n)),
      (this.labelPass.clear = !1),
      this._api.renderingManager.composer.addPassAfterAntialiasing(this.labelPass),
      this._api.renderingManager.addBeforeRenderListener(() => {
        (n.copy(this._api.camera),
          n.layers.set(oi.RenderingLayer),
          this._api.renderingManager.xr.getActiveCameraLayers().forEach((t) => t.enable(oi.RenderingLayer)));
      }),
      this._addTool(new Ci(this._api, this._model, this.settings)),
      this._addTool(new Hi(this._api, this._model, this.settings)),
      this._addTool(new Ii(this._api, this._model, this.settings)),
      this._addTool(new Ni(this._api, this.settings, this._model, e)),
      this._addTool(new $i(this._api, this.settings, this._model)),
      this._addTool(new en(this._api, this._model, this.settings)),
      this._addTool(new on(this._api, this._model, this.settings)),
      this._addTool(new wn(this._api, this._model, this.settings)),
      this._addTool(new _n(this._api, this._model, this.settings)),
      this._addTool(new kn(this._api, this._model, this.settings)),
      this._addTool(new Cn(this._api, this.settings, this._model)),
      this._addTool(new Hn(this._api, this.settings, this._model, e)),
      this.startKeyListener());
  }
  startKeyListener() {
    this._api.inputHandler.keyDown$.subscribe((t) => {
      (t.code !== Qi.Key.Delete && t.code !== Qi.Key.Backspace) || this.removeSelected(this);
    });
  }
  _addTool(t) {
    this._api.toolManager.addTool(t);
  }
  removeById(t, e) {
    ((t instanceof Array ? t : [t]).forEach((t) => {
      const i = this._model.root.children.find((e) => e.id === t);
      this.removeMarkup(i, e);
    }),
      this._model.updateBoundingBox(),
      this._api.renderingManager.redraw(!1));
  }
  removeMarkup(t, e) {
    ((t.origin = e),
      t.dispose(),
      this._model.root.remove(t),
      this._api.selection.subtract(this._model.modelId, [t.id], this));
  }
  removeSelected(t) {
    for (const e of this._model.root.children.slice()) {
      const i = e;
      i.selected && this.removeMarkup(i, t);
    }
    this._api.renderingManager.redraw(!1);
  }
  clear(t) {
    for (const e of this._model.root.children.slice()) this.removeMarkup(e, t);
    (this._model.updateBoundingBox(), this._api.renderingManager.redraw(!1));
  }
  colorSelectedMarkups(t, e) {
    if (this._api.selection.has(this.name))
      for (const i of this._api.selection.get(this.name)) {
        const n = this._model.root.getObjectById(i);
        ((n.origin = e), (n.color = t));
      }
  }
}
export {
  En as AlignmentMeasurement,
  Cn as AlignmentMeasurementTool,
  vn as AngleMeasurement,
  wn as AngleMeasurementTool,
  zi as ArrowMarkup,
  Hi as ArrowMarkupTool,
  Ui as CloudMarkup,
  Ii as CloudMarkupTool,
  Gi as FreelineMarkup,
  $i as FreelineMarkupTool,
  ji as ImagePosition,
  Mi as LineMarkup,
  Ci as LineMarkupTool,
  Ee as Markup,
  li as MarkupModel,
  On as MarkupPlugin,
  ln as MarkupSettings,
  tn as Measurement,
  en as MeasurementTool,
  Vi as PointMarkup,
  Ni as PointMarkupTool,
  Mn as PolylineMeasurement,
  kn as PolylineMeasurementTool,
  Pn as SlopeMeasurement,
  _n as SlopeMeasurementTool,
  zn as SurfaceMarkup,
  Hn as SurfaceMarkupTool,
  an as TextMarkup,
  on as TextMarkupTool,
  Fi as cloudPoints,
};
//# sourceMappingURL=index.js.map
