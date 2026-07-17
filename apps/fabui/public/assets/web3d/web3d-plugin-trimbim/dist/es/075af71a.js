import {
  Vector3 as e,
  Object3D as t,
  Box3 as r,
  Matrix4 as i,
  Frustum as s,
  Ray as n,
  Plane as o,
  Color as a,
} from '../../../web3d/dist/es/index.js';
import { U as l } from './92ea56b3.js';
import { I as c } from './dbe2b255.js';
function u(e, t) {
  if (Array.isArray(e)) for (let r = 0; r < e.length; r++) t(e[r], r);
  else t(e, 0);
}
function d() {
  (delete this.image, delete this.source.data);
}
class h {
  static zero = Object.freeze(new e(0, 0, 0));
  static one = Object.freeze(new e(1, 1, 1));
  static up = Object.freeze(new e(0, 0, 1));
  static down = Object.freeze(new e(0, 0, -1));
  static forward = Object.freeze(new e(0, 1, 0));
  static back = Object.freeze(new e(0, -1, 0));
  static right = Object.freeze(new e(1, 0, 0));
  static left = Object.freeze(new e(-1, 0, 0));
  static threejsUp = Object.freeze(new e(0, 1, 0));
  static threejsDown = Object.freeze(new e(0, -1, 0));
  static threejsForward = Object.freeze(new e(0, 0, 1));
  static threejsBack = Object.freeze(new e(0, 0, -1));
  static threejsCameraForward = Object.freeze(new e(0, 0, -1));
  static threejsCameraBack = Object.freeze(new e(0, 0, 1));
}
function p(e, t) {
  if (e && 0 !== e.starts.length)
    for (let r = 0; r < e.starts.length; ++r) t(e.starts[r], 4294967295 === e.counts[r] ? 1 / 0 : e.counts[r]);
}
(() => {
  const t = new e(),
    r = new e();
})();
var y = function (e, t) {
  return (
    (y =
      Object.setPrototypeOf ||
      ({ __proto__: [] } instanceof Array &&
        function (e, t) {
          e.__proto__ = t;
        }) ||
      function (e, t) {
        for (var r in t) Object.prototype.hasOwnProperty.call(t, r) && (e[r] = t[r]);
      }),
    y(e, t)
  );
};
function m(e, t) {
  if ('function' != typeof t && null !== t)
    throw new TypeError('Class extends value ' + String(t) + ' is not a constructor or null');
  function r() {
    this.constructor = e;
  }
  (y(e, t), (e.prototype = null === t ? Object.create(t) : ((r.prototype = t.prototype), new r())));
}
function f(e, t, r, i) {
  return new (r || (r = Promise))(function (s, n) {
    function o(e) {
      try {
        l(i.next(e));
      } catch (e) {
        n(e);
      }
    }
    function a(e) {
      try {
        l(i.throw(e));
      } catch (e) {
        n(e);
      }
    }
    function l(e) {
      var t;
      e.done
        ? s(e.value)
        : ((t = e.value),
          t instanceof r
            ? t
            : new r(function (e) {
                e(t);
              })).then(o, a);
    }
    l((i = i.apply(e, t || [])).next());
  });
}
function g(e, t) {
  var r,
    i,
    s,
    n = {
      label: 0,
      sent: function () {
        if (1 & s[0]) throw s[1];
        return s[1];
      },
      trys: [],
      ops: [],
    },
    o = Object.create(('function' == typeof Iterator ? Iterator : Object).prototype);
  return (
    (o.next = a(0)),
    (o.throw = a(1)),
    (o.return = a(2)),
    'function' == typeof Symbol &&
      (o[Symbol.iterator] = function () {
        return this;
      }),
    o
  );
  function a(a) {
    return function (l) {
      return (function (a) {
        if (r) throw new TypeError('Generator is already executing.');
        for (; o && ((o = 0), a[0] && (n = 0)), n; )
          try {
            if (
              ((r = 1),
              i &&
                (s = 2 & a[0] ? i.return : a[0] ? i.throw || ((s = i.return) && s.call(i), 0) : i.next) &&
                !(s = s.call(i, a[1])).done)
            )
              return s;
            switch (((i = 0), s && (a = [2 & a[0], s.value]), a[0])) {
              case 0:
              case 1:
                s = a;
                break;
              case 4:
                return (n.label++, { value: a[1], done: !1 });
              case 5:
                (n.label++, (i = a[1]), (a = [0]));
                continue;
              case 7:
                ((a = n.ops.pop()), n.trys.pop());
                continue;
              default:
                if (!((s = n.trys), (s = s.length > 0 && s[s.length - 1]) || (6 !== a[0] && 2 !== a[0]))) {
                  n = 0;
                  continue;
                }
                if (3 === a[0] && (!s || (a[1] > s[0] && a[1] < s[3]))) {
                  n.label = a[1];
                  break;
                }
                if (6 === a[0] && n.label < s[1]) {
                  ((n.label = s[1]), (s = a));
                  break;
                }
                if (s && n.label < s[2]) {
                  ((n.label = s[2]), n.ops.push(a));
                  break;
                }
                (s[2] && n.ops.pop(), n.trys.pop());
                continue;
            }
            a = t.call(e, n);
          } catch (e) {
            ((a = [6, e]), (i = 0));
          } finally {
            r = s = 0;
          }
        if (5 & a[0]) throw a[1];
        return { value: a[0] ? a[1] : void 0, done: !0 };
      })([a, l]);
    };
  }
}
function b(e) {
  var t = 'function' == typeof Symbol && Symbol.iterator,
    r = t && e[t],
    i = 0;
  if (r) return r.call(e);
  if (e && 'number' == typeof e.length)
    return {
      next: function () {
        return (e && i >= e.length && (e = void 0), { value: e && e[i++], done: !e });
      },
    };
  throw new TypeError(t ? 'Object is not iterable.' : 'Symbol.iterator is not defined.');
}
function v(e, t) {
  var r = 'function' == typeof Symbol && e[Symbol.iterator];
  if (!r) return e;
  var i,
    s,
    n = r.call(e),
    o = [];
  try {
    for (; (void 0 === t || t-- > 0) && !(i = n.next()).done; ) o.push(i.value);
  } catch (e) {
    s = { error: e };
  } finally {
    try {
      i && !i.done && (r = n.return) && r.call(n);
    } finally {
      if (s) throw s.error;
    }
  }
  return o;
}
function w(e, t, r) {
  if (r || 2 === arguments.length)
    for (var i, s = 0, n = t.length; s < n; s++)
      (!i && s in t) || (i || (i = Array.prototype.slice.call(t, 0, s)), (i[s] = t[s]));
  return e.concat(i || Array.prototype.slice.call(t));
}
function x(e) {
  return this instanceof x ? ((this.v = e), this) : new x(e);
}
function I(e, t, r) {
  if (!Symbol.asyncIterator) throw new TypeError('Symbol.asyncIterator is not defined.');
  var i,
    s = r.apply(e, t || []),
    n = [];
  return (
    (i = Object.create(('function' == typeof AsyncIterator ? AsyncIterator : Object).prototype)),
    o('next'),
    o('throw'),
    o('return', function (e) {
      return function (t) {
        return Promise.resolve(t).then(e, c);
      };
    }),
    (i[Symbol.asyncIterator] = function () {
      return this;
    }),
    i
  );
  function o(e, t) {
    s[e] &&
      ((i[e] = function (t) {
        return new Promise(function (r, i) {
          n.push([e, t, r, i]) > 1 || a(e, t);
        });
      }),
      t && (i[e] = t(i[e])));
  }
  function a(e, t) {
    try {
      (r = s[e](t)).value instanceof x ? Promise.resolve(r.value.v).then(l, c) : u(n[0][2], r);
    } catch (e) {
      u(n[0][3], e);
    }
    var r;
  }
  function l(e) {
    a('next', e);
  }
  function c(e) {
    a('throw', e);
  }
  function u(e, t) {
    (e(t), n.shift(), n.length && a(n[0][0], n[0][1]));
  }
}
function S(e) {
  if (!Symbol.asyncIterator) throw new TypeError('Symbol.asyncIterator is not defined.');
  var t,
    r = e[Symbol.asyncIterator];
  return r
    ? r.call(e)
    : ((e = b(e)),
      (t = {}),
      i('next'),
      i('throw'),
      i('return'),
      (t[Symbol.asyncIterator] = function () {
        return this;
      }),
      t);
  function i(r) {
    t[r] =
      e[r] &&
      function (t) {
        return new Promise(function (i, s) {
          (function (e, t, r, i) {
            Promise.resolve(i).then(function (t) {
              e({ value: t, done: r });
            }, t);
          })(i, s, (t = e[r](t)).done, t.value);
        });
      };
  }
}
function B(e) {
  return 'function' == typeof e;
}
function E(e) {
  var t = e(function (e) {
    (Error.call(e), (e.stack = new Error().stack));
  });
  return ((t.prototype = Object.create(Error.prototype)), (t.prototype.constructor = t), t);
}
'function' == typeof SuppressedError && SuppressedError;
var P = E(function (e) {
  return function (t) {
    (e(this),
      (this.message = t
        ? t.length +
          ' errors occurred during unsubscription:\n' +
          t
            .map(function (e, t) {
              return t + 1 + ') ' + e.toString();
            })
            .join('\n  ')
        : ''),
      (this.name = 'UnsubscriptionError'),
      (this.errors = t));
  };
});
function _(e, t) {
  if (e) {
    var r = e.indexOf(t);
    0 <= r && e.splice(r, 1);
  }
}
var M = (function () {
    function e(e) {
      ((this.initialTeardown = e), (this.closed = !1), (this._parentage = null), (this._finalizers = null));
    }
    var t;
    return (
      (e.prototype.unsubscribe = function () {
        var e, t, r, i, s;
        if (!this.closed) {
          this.closed = !0;
          var n = this._parentage;
          if (n)
            if (((this._parentage = null), Array.isArray(n)))
              try {
                for (var o = b(n), a = o.next(); !a.done; a = o.next()) {
                  a.value.remove(this);
                }
              } catch (t) {
                e = { error: t };
              } finally {
                try {
                  a && !a.done && (t = o.return) && t.call(o);
                } finally {
                  if (e) throw e.error;
                }
              }
            else n.remove(this);
          var l = this.initialTeardown;
          if (B(l))
            try {
              l();
            } catch (e) {
              s = e instanceof P ? e.errors : [e];
            }
          var c = this._finalizers;
          if (c) {
            this._finalizers = null;
            try {
              for (var u = b(c), d = u.next(); !d.done; d = u.next()) {
                var h = d.value;
                try {
                  C(h);
                } catch (e) {
                  ((s = null != s ? s : []), e instanceof P ? (s = w(w([], v(s)), v(e.errors))) : s.push(e));
                }
              }
            } catch (e) {
              r = { error: e };
            } finally {
              try {
                d && !d.done && (i = u.return) && i.call(u);
              } finally {
                if (r) throw r.error;
              }
            }
          }
          if (s) throw new P(s);
        }
      }),
      (e.prototype.add = function (t) {
        var r;
        if (t && t !== this)
          if (this.closed) C(t);
          else {
            if (t instanceof e) {
              if (t.closed || t._hasParent(this)) return;
              t._addParent(this);
            }
            (this._finalizers = null !== (r = this._finalizers) && void 0 !== r ? r : []).push(t);
          }
      }),
      (e.prototype._hasParent = function (e) {
        var t = this._parentage;
        return t === e || (Array.isArray(t) && t.includes(e));
      }),
      (e.prototype._addParent = function (e) {
        var t = this._parentage;
        this._parentage = Array.isArray(t) ? (t.push(e), t) : t ? [t, e] : e;
      }),
      (e.prototype._removeParent = function (e) {
        var t = this._parentage;
        t === e ? (this._parentage = null) : Array.isArray(t) && _(t, e);
      }),
      (e.prototype.remove = function (t) {
        var r = this._finalizers;
        (r && _(r, t), t instanceof e && t._removeParent(this));
      }),
      (e.EMPTY = (((t = new e()).closed = !0), t)),
      e
    );
  })(),
  T = M.EMPTY;
function O(e) {
  return e instanceof M || (e && 'closed' in e && B(e.remove) && B(e.add) && B(e.unsubscribe));
}
function C(e) {
  B(e) ? e() : e.unsubscribe();
}
var A = {
    onUnhandledError: null,
    onStoppedNotification: null,
    Promise: void 0,
    useDeprecatedSynchronousErrorHandling: !1,
    useDeprecatedNextContext: !1,
  },
  j = {
    setTimeout: function (e, t) {
      for (var r = [], i = 2; i < arguments.length; i++) r[i - 2] = arguments[i];
      var s = j.delegate;
      return (null == s ? void 0 : s.setTimeout)
        ? s.setTimeout.apply(s, w([e, t], v(r)))
        : setTimeout.apply(void 0, w([e, t], v(r)));
    },
    clearTimeout: function (e) {
      var t = j.delegate;
      return ((null == t ? void 0 : t.clearTimeout) || clearTimeout)(e);
    },
    delegate: void 0,
  };
function k(e) {
  j.setTimeout(function () {
    throw e;
  });
}
function L() {}
function z(e) {
  e();
}
var G = (function (e) {
    function t(t) {
      var r = e.call(this) || this;
      return ((r.isStopped = !1), t ? ((r.destination = t), O(t) && t.add(r)) : (r.destination = D), r);
    }
    return (
      m(t, e),
      (t.create = function (e, t, r) {
        return new q(e, t, r);
      }),
      (t.prototype.next = function (e) {
        this.isStopped || this._next(e);
      }),
      (t.prototype.error = function (e) {
        this.isStopped || ((this.isStopped = !0), this._error(e));
      }),
      (t.prototype.complete = function () {
        this.isStopped || ((this.isStopped = !0), this._complete());
      }),
      (t.prototype.unsubscribe = function () {
        this.closed || ((this.isStopped = !0), e.prototype.unsubscribe.call(this), (this.destination = null));
      }),
      (t.prototype._next = function (e) {
        this.destination.next(e);
      }),
      (t.prototype._error = function (e) {
        try {
          this.destination.error(e);
        } finally {
          this.unsubscribe();
        }
      }),
      (t.prototype._complete = function () {
        try {
          this.destination.complete();
        } finally {
          this.unsubscribe();
        }
      }),
      t
    );
  })(M),
  V = Function.prototype.bind;
function F(e, t) {
  return V.call(e, t);
}
var W = (function () {
    function e(e) {
      this.partialObserver = e;
    }
    return (
      (e.prototype.next = function (e) {
        var t = this.partialObserver;
        if (t.next)
          try {
            t.next(e);
          } catch (e) {
            U(e);
          }
      }),
      (e.prototype.error = function (e) {
        var t = this.partialObserver;
        if (t.error)
          try {
            t.error(e);
          } catch (e) {
            U(e);
          }
        else U(e);
      }),
      (e.prototype.complete = function () {
        var e = this.partialObserver;
        if (e.complete)
          try {
            e.complete();
          } catch (e) {
            U(e);
          }
      }),
      e
    );
  })(),
  q = (function (e) {
    function t(t, r, i) {
      var s,
        n,
        o = e.call(this) || this;
      B(t) || !t
        ? (s = { next: null != t ? t : void 0, error: null != r ? r : void 0, complete: null != i ? i : void 0 })
        : o && A.useDeprecatedNextContext
          ? (((n = Object.create(t)).unsubscribe = function () {
              return o.unsubscribe();
            }),
            (s = {
              next: t.next && F(t.next, n),
              error: t.error && F(t.error, n),
              complete: t.complete && F(t.complete, n),
            }))
          : (s = t);
      return ((o.destination = new W(s)), o);
    }
    return (m(t, e), t);
  })(G);
function U(e) {
  k(e);
}
var D = {
    closed: !0,
    next: L,
    error: function (e) {
      throw e;
    },
    complete: L,
  },
  H = ('function' == typeof Symbol && Symbol.observable) || '@@observable';
function R(e) {
  return e;
}
var N = (function () {
  function e(e) {
    e && (this._subscribe = e);
  }
  return (
    (e.prototype.lift = function (t) {
      var r = new e();
      return ((r.source = this), (r.operator = t), r);
    }),
    (e.prototype.subscribe = function (e, t, r) {
      var i,
        s = this,
        n =
          ((i = e) && i instanceof G) ||
          ((function (e) {
            return e && B(e.next) && B(e.error) && B(e.complete);
          })(i) &&
            O(i))
            ? e
            : new q(e, t, r);
      return (
        z(function () {
          var e = s,
            t = e.operator,
            r = e.source;
          n.add(t ? t.call(n, r) : r ? s._subscribe(n) : s._trySubscribe(n));
        }),
        n
      );
    }),
    (e.prototype._trySubscribe = function (e) {
      try {
        return this._subscribe(e);
      } catch (t) {
        e.error(t);
      }
    }),
    (e.prototype.forEach = function (e, t) {
      var r = this;
      return new (t = Q(t))(function (t, i) {
        var s = new q({
          next: function (t) {
            try {
              e(t);
            } catch (e) {
              (i(e), s.unsubscribe());
            }
          },
          error: i,
          complete: t,
        });
        r.subscribe(s);
      });
    }),
    (e.prototype._subscribe = function (e) {
      var t;
      return null === (t = this.source) || void 0 === t ? void 0 : t.subscribe(e);
    }),
    (e.prototype[H] = function () {
      return this;
    }),
    (e.prototype.pipe = function () {
      for (var e, t = [], r = 0; r < arguments.length; r++) t[r] = arguments[r];
      return (
        0 === (e = t).length
          ? R
          : 1 === e.length
            ? e[0]
            : function (t) {
                return e.reduce(function (e, t) {
                  return t(e);
                }, t);
              }
      )(this);
    }),
    (e.prototype.toPromise = function (e) {
      var t = this;
      return new (e = Q(e))(function (e, r) {
        var i;
        t.subscribe(
          function (e) {
            return (i = e);
          },
          function (e) {
            return r(e);
          },
          function () {
            return e(i);
          }
        );
      });
    }),
    (e.create = function (t) {
      return new e(t);
    }),
    e
  );
})();
function Q(e) {
  var t;
  return null !== (t = null != e ? e : A.Promise) && void 0 !== t ? t : Promise;
}
var X = E(function (e) {
    return function () {
      (e(this), (this.name = 'ObjectUnsubscribedError'), (this.message = 'object unsubscribed'));
    };
  }),
  Y = (function (e) {
    function t() {
      var t = e.call(this) || this;
      return (
        (t.closed = !1),
        (t.currentObservers = null),
        (t.observers = []),
        (t.isStopped = !1),
        (t.hasError = !1),
        (t.thrownError = null),
        t
      );
    }
    return (
      m(t, e),
      (t.prototype.lift = function (e) {
        var t = new J(this, this);
        return ((t.operator = e), t);
      }),
      (t.prototype._throwIfClosed = function () {
        if (this.closed) throw new X();
      }),
      (t.prototype.next = function (e) {
        var t = this;
        z(function () {
          var r, i;
          if ((t._throwIfClosed(), !t.isStopped)) {
            t.currentObservers || (t.currentObservers = Array.from(t.observers));
            try {
              for (var s = b(t.currentObservers), n = s.next(); !n.done; n = s.next()) {
                n.value.next(e);
              }
            } catch (e) {
              r = { error: e };
            } finally {
              try {
                n && !n.done && (i = s.return) && i.call(s);
              } finally {
                if (r) throw r.error;
              }
            }
          }
        });
      }),
      (t.prototype.error = function (e) {
        var t = this;
        z(function () {
          if ((t._throwIfClosed(), !t.isStopped)) {
            ((t.hasError = t.isStopped = !0), (t.thrownError = e));
            for (var r = t.observers; r.length; ) r.shift().error(e);
          }
        });
      }),
      (t.prototype.complete = function () {
        var e = this;
        z(function () {
          if ((e._throwIfClosed(), !e.isStopped)) {
            e.isStopped = !0;
            for (var t = e.observers; t.length; ) t.shift().complete();
          }
        });
      }),
      (t.prototype.unsubscribe = function () {
        ((this.isStopped = this.closed = !0), (this.observers = this.currentObservers = null));
      }),
      Object.defineProperty(t.prototype, 'observed', {
        get: function () {
          var e;
          return (null === (e = this.observers) || void 0 === e ? void 0 : e.length) > 0;
        },
        enumerable: !1,
        configurable: !0,
      }),
      (t.prototype._trySubscribe = function (t) {
        return (this._throwIfClosed(), e.prototype._trySubscribe.call(this, t));
      }),
      (t.prototype._subscribe = function (e) {
        return (this._throwIfClosed(), this._checkFinalizedStatuses(e), this._innerSubscribe(e));
      }),
      (t.prototype._innerSubscribe = function (e) {
        var t = this,
          r = this,
          i = r.hasError,
          s = r.isStopped,
          n = r.observers;
        return i || s
          ? T
          : ((this.currentObservers = null),
            n.push(e),
            new M(function () {
              ((t.currentObservers = null), _(n, e));
            }));
      }),
      (t.prototype._checkFinalizedStatuses = function (e) {
        var t = this,
          r = t.hasError,
          i = t.thrownError,
          s = t.isStopped;
        r ? e.error(i) : s && e.complete();
      }),
      (t.prototype.asObservable = function () {
        var e = new N();
        return ((e.source = this), e);
      }),
      (t.create = function (e, t) {
        return new J(e, t);
      }),
      t
    );
  })(N),
  J = (function (e) {
    function t(t, r) {
      var i = e.call(this) || this;
      return ((i.destination = t), (i.source = r), i);
    }
    return (
      m(t, e),
      (t.prototype.next = function (e) {
        var t, r;
        null === (r = null === (t = this.destination) || void 0 === t ? void 0 : t.next) ||
          void 0 === r ||
          r.call(t, e);
      }),
      (t.prototype.error = function (e) {
        var t, r;
        null === (r = null === (t = this.destination) || void 0 === t ? void 0 : t.error) ||
          void 0 === r ||
          r.call(t, e);
      }),
      (t.prototype.complete = function () {
        var e, t;
        null === (t = null === (e = this.destination) || void 0 === e ? void 0 : e.complete) ||
          void 0 === t ||
          t.call(e);
      }),
      (t.prototype._subscribe = function (e) {
        var t, r;
        return null !== (r = null === (t = this.source) || void 0 === t ? void 0 : t.subscribe(e)) && void 0 !== r
          ? r
          : T;
      }),
      t
    );
  })(Y),
  K = (function (e) {
    function t(t) {
      var r = e.call(this) || this;
      return ((r._value = t), r);
    }
    return (
      m(t, e),
      Object.defineProperty(t.prototype, 'value', {
        get: function () {
          return this.getValue();
        },
        enumerable: !1,
        configurable: !0,
      }),
      (t.prototype._subscribe = function (t) {
        var r = e.prototype._subscribe.call(this, t);
        return (!r.closed && t.next(this._value), r);
      }),
      (t.prototype.getValue = function () {
        var e = this,
          t = e.hasError,
          r = e.thrownError,
          i = e._value;
        if (t) throw r;
        return (this._throwIfClosed(), i);
      }),
      (t.prototype.next = function (t) {
        e.prototype.next.call(this, (this._value = t));
      }),
      t
    );
  })(Y);
class Z {
  get modelId() {
    return this.root.name;
  }
  root = new t();
  boundingBox;
  transformCallback;
  constructor(e) {
    ((this.root.name = e), (this.boundingBox = new K(new r())), this.root.up.copy(h.up));
  }
  getModelBoundingBox() {
    return this.boundingBox.value.clone().applyMatrix4(this.root.matrixWorld);
  }
  async getBoundingBox(e) {
    return this.getModelBoundingBox();
  }
  subscribeToBoundingBox(e) {
    this.boundingBox.subscribe(() => e());
  }
  subscribeToTransform(e) {
    this.transformCallback = e;
  }
  transform(e) {
    (e.decompose || (e = new i().fromArray(e.elements)),
      e.decompose(this.root.position, this.root.quaternion, this.root.scale),
      this.root.updateMatrixWorld(!0),
      this.transformCallback && this.transformCallback());
  }
  isLoading() {
    return !1;
  }
  dispose() {}
}
class $ {
  static transformFrustum(e, t, r = new s()) {
    for (let i = 0; i < r.planes.length; i++) r.planes[i].copy(e.planes[i]).applyMatrix4(t);
    return r;
  }
  static planesIntersectBoxInternal = (() => {
    const t = new e();
    return (e, r, i) => {
      for (let s = 0, n = e.length; s < n; s++) {
        const n = e[s].normal;
        if (
          (t.set(
            n.x >= 0 !== i ? r.max.x : r.min.x,
            n.y >= 0 !== i ? r.max.y : r.min.y,
            n.z >= 0 !== i ? r.max.z : r.min.z
          ),
          e[s].distanceToPoint(t) < 0)
        )
          return !1;
      }
      return !0;
    };
  })();
  static planesIntersectBox(e, t) {
    return $.planesIntersectBoxInternal(e, t, !1);
  }
  static planesContainBox(e, t) {
    return $.planesIntersectBoxInternal(e, t, !0);
  }
  static insideNonIntersectingPlanes(e, t) {
    let r = !0;
    for (const i of t) r = r && i.distanceToPoint(e) >= 0;
    return r;
  }
}
class ee extends Z {
  isSelectable = !0;
  isCollidable = !0;
  #e = new Map();
  #t = new i();
  #r = new n();
  #i = new s();
  #s;
  #n = !1;
  #o;
  #a = !0;
  #l;
  #c;
  #u;
  #d;
  #h;
  #p;
  #y = !1;
  #m;
  get pauseGeometryUpdate() {
    return !!this.#l;
  }
  set pauseGeometryUpdate(e) {
    const t = this.#l;
    ((this.#l = e), t && !e && this.updateCamera());
  }
  constructor(e, t, r, i, s, n) {
    (super(e), (this.#c = t), (this.#u = r), (this.#d = i), (this.#h = s), (this.#p = n));
  }
  async load(e, t) {
    (await this.#f(this.modelId, e, t), (this.#o = !0), (this.#n = !0));
  }
  isLoading() {
    return !this.#o || this.#n || this.#u.isProcessingQueue();
  }
  set clipping(e) {
    ((this.#a = e), this.#u.setModelClipping(this.modelId, e), this.#c.camera.callListeners());
  }
  async getLayers() {
    return (this.#s || (this.#s = await this.#h.call(this.modelId, 'getLayers', arguments)), this.#s);
  }
  async findEntityLayers(e) {
    return await this.#h.call(this.modelId, 'findEntityLayers', arguments);
  }
  async setLayerVisibilities(e, t) {
    await this.#h.call(this.modelId, 'setLayerVisibilities', arguments);
  }
  async getLayerVisibilities(e) {
    return await this.#h.call(this.modelId, 'getLayerVisibilities', arguments);
  }
  async findLayersByEntities(e) {
    return await this.#h.call(this.modelId, 'findLayersByEntities', arguments);
  }
  async setLayerVisibility(e, t) {
    await this.#h.call(this.modelId, 'setLayerVisibility', arguments);
  }
  async getLayerVisibility(e) {
    return await this.#h.call(this.modelId, 'getLayerVisibility', arguments);
  }
  transform(e) {
    (super.transform(e), this.#c.renderingManager.redraw(), this.updateCamera());
  }
  async getBoundingBox(e) {
    if (!e) return super.getModelBoundingBox();
    const t = { type: 9, modelId: this.modelId, entityIdGroups: [e] },
      i = (await this.#h.request(t)).boundingBoxes[0];
    return new r().copy(i).applyMatrix4(this.root.matrixWorld);
  }
  expandBoundingBox(e) {
    (this.boundingBox.value.expandByObject(e), this.boundingBox.next(this.boundingBox.value));
  }
  async getBoundingBoxes(e) {
    const t = await this.getUntransformedBoundingBoxes(e);
    for (const e of t) e.applyMatrix4(this.root.matrixWorld);
    return t;
  }
  async getUntransformedBoundingBoxes(e) {
    const t = { type: 9, modelId: this.modelId, entityIdGroups: e ? e.map((e) => [e]) : void 0 };
    return (await this.#h.request(t)).boundingBoxes.map((e) => new r().copy(e));
  }
  async getBoundingBoxesForConnectIdentifier(e) {
    return await this.#h.call(this.modelId, 'getBoundingBoxesForConnectIdentifier', arguments);
  }
  updateCamera = (() => {
    const t = new e();
    return async () => {
      if (this.pauseGeometryUpdate) return;
      ((this.#n = !0),
        this.#u.removePendingUpdateFinishedAction(this.modelId),
        this.#t.copy(this.root.matrixWorld).invert(),
        this.#c.camera.getWorldPosition(t),
        void 0 !== this.#d.geometryCacheSize &&
          (this.#c.settingsDispatcher.settings.maxMemoryCache = this.#d.geometryCacheSize),
        void 0 !== this.#d.gpuMemoryUsage &&
          (this.#c.settingsDispatcher.settings.maxGpuMemoryCache = this.#d.gpuMemoryUsage));
      const e =
          this.#c.settingsDispatcher.settings.maxGpuMemoryCache ??
          Math.trunc(screen.width * screen.height * window.devicePixelRatio * window.devicePixelRatio * 200),
        r = {
          type: 8,
          modelId: this.modelId,
          camera: {
            frustum: $.transformFrustum(this.#c.camera.frustum, this.#t),
            position: t.applyMatrix4(this.#t),
            fieldOfView: this.#c.camera.isPerspectiveCamera ? this.#c.camera.fov : void 0,
            orthoSize: this.#c.camera.isOrthographicCamera
              ? this.#c.camera.orthoSize * this.#t.getMaxScaleOnAxis()
              : void 0,
            resolution: Math.max(this.#c.renderingManager.clientWidth, this.#c.renderingManager.clientHeight),
            xr: this.#c.renderingManager.xr.isStarted,
            clipPlanes: this.#a
              ? this.#c.renderingManager.clippingPlanes.map((e) => new o().copy(e).applyMatrix4(this.#t))
              : void 0,
            modelTransform: this.root.matrixWorld,
          },
          trimbimSettings: Object.assign({}, this.#d, {
            gpuMemoryUsage: e,
            geometryCacheSize: this.#c.settingsDispatcher.settings.maxMemoryCache,
          }),
        };
      await this.#h.request(r);
    };
  })();
  onGeometryUpdateFinished() {
    this.#n = !1;
  }
  async _setSelection(e) {
    return await this.#h.call(this.modelId, '_setSelection', arguments);
  }
  async getSelection() {
    return await this.#h.call(this.modelId, 'getSelection', arguments);
  }
  #g(t, r, i) {
    return {
      point: new e().copy(t.point).applyMatrix4(this.root.matrixWorld),
      normal: t.normal ? new e().copy(t.normal).transformDirection(this.root.matrixWorld).normalize() : void 0,
      distance: Math.sqrt(t.cameraDistanceSq) * this.root.matrixWorld.getMaxScaleOnAxis(),
      distanceToRay:
        void 0 !== t.distanceSqToRay
          ? Math.sqrt(t.distanceSqToRay) * this.root.matrixWorld.getMaxScaleOnAxis()
          : void 0,
      id: t.entityId,
      childrenIds: r,
      object: this.root,
      model: this,
      caster: i,
      pickPriority: t.pickPriority,
      snapGeometryType: t.snapGeometryType,
      snapType: t.snapType,
      snapLineStart: t.snapLineStart ? new e().copy(t.snapLineStart).applyMatrix4(this.root.matrixWorld) : void 0,
      snapLineEnd: t.snapLineEnd ? new e().copy(t.snapLineEnd).applyMatrix4(this.root.matrixWorld) : void 0,
    };
  }
  #b(e) {
    if (!e.frustum.intersectsBox(this.getModelBoundingBox())) return;
    this.#t.copy(this.root.matrixWorld).invert();
    const t = { type: 10 };
    return (
      (t.modelId = this.modelId),
      e.ray && (this.#r.copy(e.ray).applyMatrix4(this.#t), (t.ray = this.#r)),
      $.transformFrustum(e.frustum, this.#t, this.#i),
      (t.frustum = this.#i),
      t
    );
  }
  async pick(e) {
    const t = this.#b(e);
    if (!t) return;
    const r = await this.#h.request(t);
    return r.hits && r.hits.length ? this.#g(r.hits[0], r.childrenEntityIds, e) : void 0;
  }
  async pickSnapped(e, t) {
    const r = this.#b(e);
    if (!r) return;
    r.snapTypes = t;
    const i = await this.#h.request(r);
    return i.hits ? i.hits.map((t) => this.#g(t, i.childrenEntityIds, e)) : void 0;
  }
  #v = !1;
  async pickFollowLine(t, r, i) {
    if (this.#v) return;
    ((this.#v = !0), this.#t.copy(this.root.matrixWorld).invert(), r.applyMatrix4(this.#t));
    const s = await this.#h.call(this.modelId, 'pickFollowLine', arguments),
      n = s
        ? {
            point: new e().copy(s.point).applyMatrix4(this.root.matrixWorld),
            snapLineStart: new e().copy(s.snapLineStart).applyMatrix4(this.root.matrixWorld),
            snapLineEnd: new e().copy(s.snapLineEnd).applyMatrix4(this.root.matrixWorld),
            id: s.instanceId,
          }
        : void 0;
    return ((this.#v = !1), n);
  }
  async areaPick(e, t) {
    delete e.ray;
    const r = this.#b(e);
    if (!r) return;
    r.frustumPickContainedOnly = t;
    const i = await this.#h.request(r);
    return {
      id: i.childrenEntityIds && i.childrenEntityIds.length > 0 ? i.childrenEntityIds[0] : null,
      childrenIds: i.childrenEntityIds,
      object: this.root,
      model: this,
      caster: e,
    };
  }
  setHoveredFromEvent(e) {
    this.setHovered(e ? [e.intersection.id] : []);
  }
  async setHovered(e) {
    return await this.#h.call(this.modelId, 'setHovered', arguments);
  }
  async setVisibility(e, t) {
    return await this.#h.call(this.modelId, 'setVisibility', arguments);
  }
  async getVisibility(e) {
    return await this.#h.call(this.modelId, 'getVisibility', arguments);
  }
  async getVisibleEntityIds(e, t) {
    return await this.#h.call(this.modelId, 'getVisibleEntityIds', arguments);
  }
  async resetVisibility() {
    return await this.#h.call(this.modelId, 'resetVisibility', arguments);
  }
  async setSelfVisibility(e, t) {
    return await this.#h.call(this.modelId, 'setSelfVisibility', arguments);
  }
  async getSelfVisibility(e) {
    return await this.#h.call(this.modelId, 'getSelfVisibility', arguments);
  }
  async resetSelfVisibility() {
    return await this.#h.call(this.modelId, 'resetSelfVisibility', arguments);
  }
  async setCustomMaterial(e, t) {
    await this.#h.call(this.modelId, 'setCustomMaterial', arguments);
  }
  async resetCustomMaterials(e) {
    await this.#h.call(this.modelId, 'resetCustomMaterials', arguments);
  }
  async getCustomMaterials(e) {
    const t = await this.#h.call(this.modelId, 'getCustomMaterials', arguments);
    return (this.#w(t), t);
  }
  async getCustomMaterialEntityIds() {
    return await this.#h.call(this.modelId, 'getCustomMaterialEntityIds', arguments);
  }
  async setPickPriority(e, t) {
    return await this.#h.call(this.modelId, 'setPickPriority', arguments);
  }
  async getPickPriorities(e) {
    return await this.#h.call(this.modelId, 'getPickPriorities', arguments);
  }
  async resetPickPriority() {
    return await this.#h.call(this.modelId, 'resetPickPriority', arguments);
  }
  async getEntityIdsByPickPriority(e, t) {
    return await this.#h.call(this.modelId, 'getEntityIdsByPickPriority', arguments);
  }
  async getHierarchyRoots(e) {
    return await this.#h.call(this.modelId, 'getHierarchyRoots', arguments);
  }
  async getHierarchyOrphans(e, t) {
    return await this.#h.call(this.modelId, 'getHierarchyOrphans', arguments);
  }
  async getEntityIdsWithGeometry() {
    return await this.#h.call(this.modelId, 'getEntityIdsWithGeometry', arguments);
  }
  async getHierarchyParents(e, t, r, i) {
    return await this.#h.call(this.modelId, 'getHierarchyParents', arguments);
  }
  async getHierarchyChildren(e, t, r) {
    return await this.#h.call(this.modelId, 'getHierarchyChildren', arguments);
  }
  guidsToEntityIds(e) {
    const t = { type: 14, modelId: this.modelId, guids: e };
    return this.#h.request(t).then((e) => e.entityIds);
  }
  getPropertySetNames() {
    const e = { type: 11, modelId: this.modelId };
    return this.#h.request(e).then((e) => e.names);
  }
  getPropertyDefinitions(e) {
    const t = { type: 12, modelId: this.modelId, setName: e };
    return this.#h.request(t).then((e) => e.properties);
  }
  getPropertyValues(e) {
    const t = { type: 13, modelId: this.modelId, propertyName: e };
    return this.#h.request(t).then((e) => e.properties);
  }
  async aggregateProperties(e, t) {
    const r = { type: 15, modelId: this.modelId, entityIds: e, aggregations: t };
    return (await this.#h.request(r)).aggregations;
  }
  async getEntitiesLength() {
    return await this.#h.call(this.modelId, 'getEntitiesLength', arguments);
  }
  async getEntities(e) {
    const t = await this.#h.call(this.modelId, 'getEntities', arguments);
    for (const e of t) e.identifierType === c.Guid && (e.identifier = new l({ data: e.identifier.data }));
    return t;
  }
  async getProducts(e) {
    return await this.#h.call(this.modelId, 'getProducts', arguments);
  }
  async getProperties(e) {
    return await this.#h.call(this.modelId, 'getProperties', arguments);
  }
  async getXRefs() {
    return await this.#h.call(this.modelId, 'getXRefs', arguments);
  }
  async getGridTags(e) {
    return await this.#h.call(this.modelId, 'getGridTags', arguments);
  }
  async getMapConversions() {
    return this.#h.call(this.modelId, 'getMapConversions', arguments);
  }
  async getEntityGeometry(e) {
    const t = await this.#h.call(this.modelId, 'getEntityGeometry', arguments);
    for (const e of t) e.transform = new i().fromArray(e.transform.elements);
    return t;
  }
  async getGeometry(e) {
    return await this.#h.call(this.modelId, 'getGeometry', arguments);
  }
  async findEntitiesByProperty(e, t, r) {
    return await this.#h.call(this.modelId, 'findEntitiesByProperty', arguments);
  }
  async findEntitiesByGeometryType(e) {
    return await this.#h.call(this.modelId, 'findEntitiesByGeometryType', arguments);
  }
  async findEntitiesByClass(e) {
    return await this.#h.call(this.modelId, 'findEntitiesByClass', arguments);
  }
  async findEntitiesByLayer(e) {
    return await this.#h.call(this.modelId, 'findEntitiesByLayer', arguments);
  }
  async processMessage(e) {
    switch (e.type) {
      case 2:
        this.#x(e);
        break;
      case 5:
        this.#I(e);
        break;
      case 3:
        await this.#S(e);
        break;
      case 4:
        this.#B(e);
        break;
      case 1:
        this.#E(e);
    }
  }
  #x(e) {
    (this.#u.addToQueue(e.actions), (e.actions = void 0));
  }
  #I(e) {
    (this.#w(e.materials), this.#u.addMaterials(e.modelId, e.materials), (e.materials = void 0));
  }
  async #S(e) {
    await this.#u.addTexture(e);
  }
  #B(e) {
    this.#u.addTextTextures(e);
  }
  #E(e) {
    this.#c.eventDispatcher.error(e.modelId, e.errorMessage, e.stackTrace);
  }
  #w(e) {
    for (const t of e) t && t.color && !t.color.isColor && (t.color = new a(t.color.r, t.color.g, t.color.b));
  }
  async #f(e, t, r) {
    const i = { type: 6, modelId: e, buffer: t, loadOptions: r, trimbimSettings: Object.assign({}, this.#d) },
      s = await this.#h.request(i, i.buffer instanceof ArrayBuffer ? [i.buffer] : void 0);
    (this.boundingBox.value.min.copy(s.boundingBox.min),
      this.boundingBox.value.max.copy(s.boundingBox.max),
      this.boundingBox.next(this.boundingBox.value));
  }
  async _clearSelection() {
    await this.#h.call(this.modelId, '_clearSelection', arguments);
  }
  async setEntityTransform(e, t) {
    return await this.#h.call(this.modelId, 'setEntityTransform', arguments);
  }
  async getBuffer() {
    return await this.#h.call(this.modelId, 'getBuffer', arguments);
  }
  async dispose() {
    (this.#p.delete(this.modelId),
      (this.#o = !1),
      await this.#h.request({ type: 7, modelId: this.modelId }),
      this.#h.removeModel(this.modelId));
    for (const [e, t] of this.#e) this.#P(e, t);
    this.#u.disposeMaterials(this.modelId);
  }
  #P(e, t) {
    (this.root.remove(t),
      t.geometry.dispose(),
      u(t.material, (e) => e.dispose()),
      this.#e.delete(e),
      this.#c.selectionEffectPass.removeObject(this.modelId, e));
  }
  _addBatch(e) {
    (this.root.add(e), this.#e.set(e.userData.id, e));
  }
  _getBatch(e) {
    return this.#e.get(e);
  }
  _removeBatch(e) {
    const t = this.#e.get(e);
    t && this.#P(e, t);
  }
  async undo() {
    (await this.#h.call(this.modelId, 'undo', arguments),
      this.#c.selection.set(this.modelId, await this.getSelection(), this));
  }
  async redo() {
    (await this.#h.call(this.modelId, 'redo', arguments),
      this.#c.selection.set(this.modelId, await this.getSelection(), this));
  }
  createCollisionArray() {
    crossOriginIsolated
      ? ((this.#m = new Float32Array(new SharedArrayBuffer(24))),
        (this.#y = !0),
        this.#h.call(this.modelId, 'setSharedArray', [this.#m.buffer]))
      : ((this.#m = new Float32Array(6)), (this.#y = !1));
  }
  requestCollision = (() => {
    const t = new e(),
      r = new e();
    return (e, i, s, n, o) => {
      (this.#m || this.createCollisionArray(),
        this.#t.copy(this.root.matrixWorld).invert(),
        t.copy(i).applyMatrix4(this.#t),
        r.copy(s).transformDirection(this.#t).multiplyScalar(s.length()));
      const a = [e, t, r, n, o],
        l = this.#h.call(this.modelId, 'collide', a);
      this.#y ||
        l.then((t) => {
          ((this.#m[0] = e),
            !1 !== t
              ? ((this.#m[1] = +t.collided),
                t.collided &&
                  ((this.#m[2] = t.normal.x),
                  (this.#m[3] = t.normal.y),
                  (this.#m[4] = t.normal.z),
                  (this.#m[5] = t.depth)))
              : (this.#m[1] = 0));
        });
    };
  })();
  pollCollision(e) {
    return (
      (e.collided = 1 === this.#m[1]),
      e.normal.fromArray(this.#m, 2).transformDirection(this.root.matrixWorld),
      (e.depth = this.#m[5]),
      this.#m[0]
    );
  }
  collideRay = (() => {
    const t = new e(),
      r = new e();
    return async (e, i) => {
      (this.#t.copy(this.root.matrixWorld).invert(),
        t.copy(e).applyMatrix4(this.#t),
        r.copy(i).transformDirection(this.#t));
      const s = [t, r];
      return this.#h.call(this.modelId, 'collideRay', s);
    };
  })();
}
export {
  N as O,
  G as S,
  ee as T,
  h as V,
  m as _,
  p as a,
  B as b,
  M as c,
  d,
  w as e,
  v as f,
  _ as g,
  I as h,
  u as i,
  g as j,
  x as k,
  b as l,
  f as m,
  S as n,
  H as o,
  R as p,
  k as r,
};
//# sourceMappingURL=075af71a.js.map
