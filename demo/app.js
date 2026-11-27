// Archivo generado por demo/armar-demo.js (npm run demo). No lo edites a mano: cambiá public/ y volvé a armarlo.
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require2() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // <define:DATOS_DE_EJEMPLO>
  var define_DATOS_DE_EJEMPLO_default;
  var init_define_DATOS_DE_EJEMPLO = __esm({
    "<define:DATOS_DE_EJEMPLO>"() {
      define_DATOS_DE_EJEMPLO_default = { usuarios: [{ nombre: "Pablo Gimenez", email: "cliente@mail.com", contrasenaHash: "$2a$10$OrganizadorViajesDemoufMFm30W..fGySrnibJJUNIJgjmD1hu.", telefono: "11 0000 0000", rol: "cliente", agencia: null }, { nombre: "Ana Torres", email: "ana@mail.com", contrasenaHash: "$2a$10$OrganizadorViajesDemoufMFm30W..fGySrnibJJUNIJgjmD1hu.", telefono: "11 2222 2222", rol: "cliente", agencia: null }, { nombre: "Laura Medina", email: "asesora@agencia.com", contrasenaHash: "$2a$10$OrganizadorViajesDemouhzaQCOgVWFLOStYM8NwzJ9e85wRWQPy", telefono: "11 1111 1111", rol: "asesor", agencia: "Viajes del Sur" }], solicitudes: [{ email: "cliente@mail.com", destino: "Bariloche", fecha_salida: "2027-07-12", fecha_regreso: "2027-07-16", pasajeros: 4, presupuesto: 25e5, preferencias: "Nieve, actividades para chicos" }, { email: "cliente@mail.com", destino: "Mendoza", fecha_salida: "2027-03-10", fecha_regreso: "2027-03-13", pasajeros: 2, presupuesto: 9e5, preferencias: "Bodegas y caminatas" }, { email: "ana@mail.com", destino: "Salta", fecha_salida: "2027-05-01", fecha_regreso: "2027-05-05", pasajeros: 3, presupuesto: 15e5, preferencias: "Paisajes y comida regional" }] };
    }
  });

  // src/utils/AppError.js
  var require_AppError = __commonJS({
    "src/utils/AppError.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var AppError = class _AppError extends Error {
        constructor(status, codigo, mensaje) {
          super(mensaje);
          this.status = status;
          this.codigo = codigo;
        }
        static datosInvalidos(mensaje) {
          return new _AppError(400, "DATOS_INVALIDOS", mensaje);
        }
        static noAutenticado(mensaje = "Tenés que iniciar sesión.") {
          return new _AppError(401, "NO_AUTENTICADO", mensaje);
        }
        static sinPermiso(mensaje = "No tenés permiso para hacer esto.") {
          return new _AppError(403, "SIN_PERMISO", mensaje);
        }
        static noEncontrado(mensaje) {
          return new _AppError(404, "NO_ENCONTRADO", mensaje);
        }
        static conflicto(mensaje) {
          return new _AppError(409, "ESTADO_INVALIDO", mensaje);
        }
      };
      module.exports = AppError;
    }
  });

  // src/config/reglas.js
  var require_reglas = __commonJS({
    "src/config/reglas.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var ROLES = Object.freeze({
        CLIENTE: "cliente",
        ASESOR: "asesor"
      });
      var ESTADOS_SOLICITUD = Object.freeze({
        NUEVA: "nueva",
        EN_PREPARACION: "en preparación",
        ENVIADA: "enviada",
        ACEPTADA: "aceptada"
      });
      var ESTADOS_PROPUESTA = Object.freeze({
        BORRADOR: "borrador",
        ENVIADA: "enviada",
        ACEPTADA: "aceptada",
        CAMBIOS_PEDIDOS: "cambios pedidos"
      });
      module.exports = Object.freeze({
        ROLES,
        ESTADOS_SOLICITUD,
        ESTADOS_PROPUESTA,
        // Fechas: el "hoy" siempre es el de Argentina, aunque el servidor esté en otra zona horaria.
        ZONA_HORARIA: "America/Argentina/Buenos_Aires",
        // Solicitudes (los máximos coinciden con las columnas de database/schema.sql)
        DESTINO_LARGO_MAXIMO: 100,
        PREFERENCIAS_LARGO_MAXIMO: 2e3,
        PASAJEROS_MINIMO: 1,
        PASAJEROS_MAXIMO: 50,
        PRESUPUESTO_MINIMO: 1,
        DINERO_MAXIMO: 999999999999e-2,
        // lo más grande que entra en DECIMAL(12,2)
        DECIMALES_DINERO: 2,
        // Propuestas
        DIAS_ITINERARIO_MAXIMO: 60,
        ACTIVIDADES_LARGO_MAXIMO: 1e3,
        ALOJAMIENTO_LARGO_MAXIMO: 150,
        COMENTARIO_LARGO_MAXIMO: 1e3,
        // Usuarios y sesión
        NOMBRE_LARGO_MAXIMO: 100,
        EMAIL_LARGO_MAXIMO: 150,
        TELEFONO_LARGO_MAXIMO: 30,
        AGENCIA_LARGO_MAXIMO: 100,
        CONTRASENA_LARGO_MINIMO: 8,
        CONTRASENA_LARGO_MAXIMO: 72,
        // bcrypt solo tiene en cuenta los primeros 72 bytes
        BCRYPT_RONDAS: 10,
        TOKEN_DURACION: "8h",
        // Listados
        PAGINA_LIMITE_POR_DEFECTO: 20,
        PAGINA_LIMITE_MAXIMO: 100,
        CUERPO_PEDIDO_MAXIMO: "50kb",
        // IA (borrador del itinerario)
        IA_MODELO_POR_DEFECTO: "claude-haiku-5-5",
        IA_TIEMPO_MAXIMO_MS: 2e4,
        IA_MAX_TOKENS: 2e3
      });
    }
  });

  // node_modules/bcryptjs/dist/bcrypt.js
  var require_bcrypt = __commonJS({
    "node_modules/bcryptjs/dist/bcrypt.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      (function(global, factory) {
        if (typeof define === "function" && define["amd"])
          define([], factory);
        else if (typeof __require === "function" && typeof module === "object" && module && module["exports"])
          module["exports"] = factory();
        else
          (global["dcodeIO"] = global["dcodeIO"] || {})["bcrypt"] = factory();
      })(exports, function() {
        "use strict";
        var bcrypt = {};
        var randomFallback = null;
        function random(len) {
          if (typeof module !== "undefined" && module && module["exports"])
            try {
              return __require("crypto")["randomBytes"](len);
            } catch (e) {
            }
          try {
            var a;
            (self["crypto"] || self["msCrypto"])["getRandomValues"](a = new Uint32Array(len));
            return Array.prototype.slice.call(a);
          } catch (e) {
          }
          if (!randomFallback)
            throw Error("Neither WebCryptoAPI nor a crypto module is available. Use bcrypt.setRandomFallback to set an alternative");
          return randomFallback(len);
        }
        var randomAvailable = false;
        try {
          random(1);
          randomAvailable = true;
        } catch (e) {
        }
        randomFallback = null;
        bcrypt.setRandomFallback = function(random2) {
          randomFallback = random2;
        };
        bcrypt.genSaltSync = function(rounds, seed_length) {
          rounds = rounds || GENSALT_DEFAULT_LOG2_ROUNDS;
          if (typeof rounds !== "number")
            throw Error("Illegal arguments: " + typeof rounds + ", " + typeof seed_length);
          if (rounds < 4)
            rounds = 4;
          else if (rounds > 31)
            rounds = 31;
          var salt = [];
          salt.push("$2a$");
          if (rounds < 10)
            salt.push("0");
          salt.push(rounds.toString());
          salt.push("$");
          salt.push(base64_encode(random(BCRYPT_SALT_LEN), BCRYPT_SALT_LEN));
          return salt.join("");
        };
        bcrypt.genSalt = function(rounds, seed_length, callback) {
          if (typeof seed_length === "function")
            callback = seed_length, seed_length = void 0;
          if (typeof rounds === "function")
            callback = rounds, rounds = void 0;
          if (typeof rounds === "undefined")
            rounds = GENSALT_DEFAULT_LOG2_ROUNDS;
          else if (typeof rounds !== "number")
            throw Error("illegal arguments: " + typeof rounds);
          function _async(callback2) {
            nextTick(function() {
              try {
                callback2(null, bcrypt.genSaltSync(rounds));
              } catch (err) {
                callback2(err);
              }
            });
          }
          if (callback) {
            if (typeof callback !== "function")
              throw Error("Illegal callback: " + typeof callback);
            _async(callback);
          } else
            return new Promise(function(resolve, reject) {
              _async(function(err, res) {
                if (err) {
                  reject(err);
                  return;
                }
                resolve(res);
              });
            });
        };
        bcrypt.hashSync = function(s, salt) {
          if (typeof salt === "undefined")
            salt = GENSALT_DEFAULT_LOG2_ROUNDS;
          if (typeof salt === "number")
            salt = bcrypt.genSaltSync(salt);
          if (typeof s !== "string" || typeof salt !== "string")
            throw Error("Illegal arguments: " + typeof s + ", " + typeof salt);
          return _hash(s, salt);
        };
        bcrypt.hash = function(s, salt, callback, progressCallback) {
          function _async(callback2) {
            if (typeof s === "string" && typeof salt === "number")
              bcrypt.genSalt(salt, function(err, salt2) {
                _hash(s, salt2, callback2, progressCallback);
              });
            else if (typeof s === "string" && typeof salt === "string")
              _hash(s, salt, callback2, progressCallback);
            else
              nextTick(callback2.bind(this, Error("Illegal arguments: " + typeof s + ", " + typeof salt)));
          }
          if (callback) {
            if (typeof callback !== "function")
              throw Error("Illegal callback: " + typeof callback);
            _async(callback);
          } else
            return new Promise(function(resolve, reject) {
              _async(function(err, res) {
                if (err) {
                  reject(err);
                  return;
                }
                resolve(res);
              });
            });
        };
        function safeStringCompare(known, unknown) {
          var right = 0, wrong = 0;
          for (var i = 0, k = known.length; i < k; ++i) {
            if (known.charCodeAt(i) === unknown.charCodeAt(i))
              ++right;
            else
              ++wrong;
          }
          if (right < 0)
            return false;
          return wrong === 0;
        }
        bcrypt.compareSync = function(s, hash) {
          if (typeof s !== "string" || typeof hash !== "string")
            throw Error("Illegal arguments: " + typeof s + ", " + typeof hash);
          if (hash.length !== 60)
            return false;
          return safeStringCompare(bcrypt.hashSync(s, hash.substr(0, hash.length - 31)), hash);
        };
        bcrypt.compare = function(s, hash, callback, progressCallback) {
          function _async(callback2) {
            if (typeof s !== "string" || typeof hash !== "string") {
              nextTick(callback2.bind(this, Error("Illegal arguments: " + typeof s + ", " + typeof hash)));
              return;
            }
            if (hash.length !== 60) {
              nextTick(callback2.bind(this, null, false));
              return;
            }
            bcrypt.hash(s, hash.substr(0, 29), function(err, comp) {
              if (err)
                callback2(err);
              else
                callback2(null, safeStringCompare(comp, hash));
            }, progressCallback);
          }
          if (callback) {
            if (typeof callback !== "function")
              throw Error("Illegal callback: " + typeof callback);
            _async(callback);
          } else
            return new Promise(function(resolve, reject) {
              _async(function(err, res) {
                if (err) {
                  reject(err);
                  return;
                }
                resolve(res);
              });
            });
        };
        bcrypt.getRounds = function(hash) {
          if (typeof hash !== "string")
            throw Error("Illegal arguments: " + typeof hash);
          return parseInt(hash.split("$")[2], 10);
        };
        bcrypt.getSalt = function(hash) {
          if (typeof hash !== "string")
            throw Error("Illegal arguments: " + typeof hash);
          if (hash.length !== 60)
            throw Error("Illegal hash length: " + hash.length + " != 60");
          return hash.substring(0, 29);
        };
        var nextTick = typeof process !== "undefined" && process && typeof process.nextTick === "function" ? typeof setImmediate === "function" ? setImmediate : process.nextTick : setTimeout;
        function stringToBytes(str) {
          var out = [], i = 0;
          utfx.encodeUTF16toUTF8(function() {
            if (i >= str.length) return null;
            return str.charCodeAt(i++);
          }, function(b) {
            out.push(b);
          });
          return out;
        }
        var BASE64_CODE = "./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split("");
        var BASE64_INDEX = [
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          0,
          1,
          54,
          55,
          56,
          57,
          58,
          59,
          60,
          61,
          62,
          63,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9,
          10,
          11,
          12,
          13,
          14,
          15,
          16,
          17,
          18,
          19,
          20,
          21,
          22,
          23,
          24,
          25,
          26,
          27,
          -1,
          -1,
          -1,
          -1,
          -1,
          -1,
          28,
          29,
          30,
          31,
          32,
          33,
          34,
          35,
          36,
          37,
          38,
          39,
          40,
          41,
          42,
          43,
          44,
          45,
          46,
          47,
          48,
          49,
          50,
          51,
          52,
          53,
          -1,
          -1,
          -1,
          -1,
          -1
        ];
        var stringFromCharCode = String.fromCharCode;
        function base64_encode(b, len) {
          var off = 0, rs = [], c1, c2;
          if (len <= 0 || len > b.length)
            throw Error("Illegal len: " + len);
          while (off < len) {
            c1 = b[off++] & 255;
            rs.push(BASE64_CODE[c1 >> 2 & 63]);
            c1 = (c1 & 3) << 4;
            if (off >= len) {
              rs.push(BASE64_CODE[c1 & 63]);
              break;
            }
            c2 = b[off++] & 255;
            c1 |= c2 >> 4 & 15;
            rs.push(BASE64_CODE[c1 & 63]);
            c1 = (c2 & 15) << 2;
            if (off >= len) {
              rs.push(BASE64_CODE[c1 & 63]);
              break;
            }
            c2 = b[off++] & 255;
            c1 |= c2 >> 6 & 3;
            rs.push(BASE64_CODE[c1 & 63]);
            rs.push(BASE64_CODE[c2 & 63]);
          }
          return rs.join("");
        }
        function base64_decode(s, len) {
          var off = 0, slen = s.length, olen = 0, rs = [], c1, c2, c3, c4, o, code;
          if (len <= 0)
            throw Error("Illegal len: " + len);
          while (off < slen - 1 && olen < len) {
            code = s.charCodeAt(off++);
            c1 = code < BASE64_INDEX.length ? BASE64_INDEX[code] : -1;
            code = s.charCodeAt(off++);
            c2 = code < BASE64_INDEX.length ? BASE64_INDEX[code] : -1;
            if (c1 == -1 || c2 == -1)
              break;
            o = c1 << 2 >>> 0;
            o |= (c2 & 48) >> 4;
            rs.push(stringFromCharCode(o));
            if (++olen >= len || off >= slen)
              break;
            code = s.charCodeAt(off++);
            c3 = code < BASE64_INDEX.length ? BASE64_INDEX[code] : -1;
            if (c3 == -1)
              break;
            o = (c2 & 15) << 4 >>> 0;
            o |= (c3 & 60) >> 2;
            rs.push(stringFromCharCode(o));
            if (++olen >= len || off >= slen)
              break;
            code = s.charCodeAt(off++);
            c4 = code < BASE64_INDEX.length ? BASE64_INDEX[code] : -1;
            o = (c3 & 3) << 6 >>> 0;
            o |= c4;
            rs.push(stringFromCharCode(o));
            ++olen;
          }
          var res = [];
          for (off = 0; off < olen; off++)
            res.push(rs[off].charCodeAt(0));
          return res;
        }
        var utfx = (function() {
          "use strict";
          var utfx2 = {};
          utfx2.MAX_CODEPOINT = 1114111;
          utfx2.encodeUTF8 = function(src, dst) {
            var cp = null;
            if (typeof src === "number")
              cp = src, src = function() {
                return null;
              };
            while (cp !== null || (cp = src()) !== null) {
              if (cp < 128)
                dst(cp & 127);
              else if (cp < 2048)
                dst(cp >> 6 & 31 | 192), dst(cp & 63 | 128);
              else if (cp < 65536)
                dst(cp >> 12 & 15 | 224), dst(cp >> 6 & 63 | 128), dst(cp & 63 | 128);
              else
                dst(cp >> 18 & 7 | 240), dst(cp >> 12 & 63 | 128), dst(cp >> 6 & 63 | 128), dst(cp & 63 | 128);
              cp = null;
            }
          };
          utfx2.decodeUTF8 = function(src, dst) {
            var a, b, c, d, fail = function(b2) {
              b2 = b2.slice(0, b2.indexOf(null));
              var err = Error(b2.toString());
              err.name = "TruncatedError";
              err["bytes"] = b2;
              throw err;
            };
            while ((a = src()) !== null) {
              if ((a & 128) === 0)
                dst(a);
              else if ((a & 224) === 192)
                (b = src()) === null && fail([a, b]), dst((a & 31) << 6 | b & 63);
              else if ((a & 240) === 224)
                ((b = src()) === null || (c = src()) === null) && fail([a, b, c]), dst((a & 15) << 12 | (b & 63) << 6 | c & 63);
              else if ((a & 248) === 240)
                ((b = src()) === null || (c = src()) === null || (d = src()) === null) && fail([a, b, c, d]), dst((a & 7) << 18 | (b & 63) << 12 | (c & 63) << 6 | d & 63);
              else throw RangeError("Illegal starting byte: " + a);
            }
          };
          utfx2.UTF16toUTF8 = function(src, dst) {
            var c1, c2 = null;
            while (true) {
              if ((c1 = c2 !== null ? c2 : src()) === null)
                break;
              if (c1 >= 55296 && c1 <= 57343) {
                if ((c2 = src()) !== null) {
                  if (c2 >= 56320 && c2 <= 57343) {
                    dst((c1 - 55296) * 1024 + c2 - 56320 + 65536);
                    c2 = null;
                    continue;
                  }
                }
              }
              dst(c1);
            }
            if (c2 !== null) dst(c2);
          };
          utfx2.UTF8toUTF16 = function(src, dst) {
            var cp = null;
            if (typeof src === "number")
              cp = src, src = function() {
                return null;
              };
            while (cp !== null || (cp = src()) !== null) {
              if (cp <= 65535)
                dst(cp);
              else
                cp -= 65536, dst((cp >> 10) + 55296), dst(cp % 1024 + 56320);
              cp = null;
            }
          };
          utfx2.encodeUTF16toUTF8 = function(src, dst) {
            utfx2.UTF16toUTF8(src, function(cp) {
              utfx2.encodeUTF8(cp, dst);
            });
          };
          utfx2.decodeUTF8toUTF16 = function(src, dst) {
            utfx2.decodeUTF8(src, function(cp) {
              utfx2.UTF8toUTF16(cp, dst);
            });
          };
          utfx2.calculateCodePoint = function(cp) {
            return cp < 128 ? 1 : cp < 2048 ? 2 : cp < 65536 ? 3 : 4;
          };
          utfx2.calculateUTF8 = function(src) {
            var cp, l = 0;
            while ((cp = src()) !== null)
              l += utfx2.calculateCodePoint(cp);
            return l;
          };
          utfx2.calculateUTF16asUTF8 = function(src) {
            var n = 0, l = 0;
            utfx2.UTF16toUTF8(src, function(cp) {
              ++n;
              l += utfx2.calculateCodePoint(cp);
            });
            return [n, l];
          };
          return utfx2;
        })();
        Date.now = Date.now || function() {
          return +/* @__PURE__ */ new Date();
        };
        var BCRYPT_SALT_LEN = 16;
        var GENSALT_DEFAULT_LOG2_ROUNDS = 10;
        var BLOWFISH_NUM_ROUNDS = 16;
        var MAX_EXECUTION_TIME = 100;
        var P_ORIG = [
          608135816,
          2242054355,
          320440878,
          57701188,
          2752067618,
          698298832,
          137296536,
          3964562569,
          1160258022,
          953160567,
          3193202383,
          887688300,
          3232508343,
          3380367581,
          1065670069,
          3041331479,
          2450970073,
          2306472731
        ];
        var S_ORIG = [
          3509652390,
          2564797868,
          805139163,
          3491422135,
          3101798381,
          1780907670,
          3128725573,
          4046225305,
          614570311,
          3012652279,
          134345442,
          2240740374,
          1667834072,
          1901547113,
          2757295779,
          4103290238,
          227898511,
          1921955416,
          1904987480,
          2182433518,
          2069144605,
          3260701109,
          2620446009,
          720527379,
          3318853667,
          677414384,
          3393288472,
          3101374703,
          2390351024,
          1614419982,
          1822297739,
          2954791486,
          3608508353,
          3174124327,
          2024746970,
          1432378464,
          3864339955,
          2857741204,
          1464375394,
          1676153920,
          1439316330,
          715854006,
          3033291828,
          289532110,
          2706671279,
          2087905683,
          3018724369,
          1668267050,
          732546397,
          1947742710,
          3462151702,
          2609353502,
          2950085171,
          1814351708,
          2050118529,
          680887927,
          999245976,
          1800124847,
          3300911131,
          1713906067,
          1641548236,
          4213287313,
          1216130144,
          1575780402,
          4018429277,
          3917837745,
          3693486850,
          3949271944,
          596196993,
          3549867205,
          258830323,
          2213823033,
          772490370,
          2760122372,
          1774776394,
          2652871518,
          566650946,
          4142492826,
          1728879713,
          2882767088,
          1783734482,
          3629395816,
          2517608232,
          2874225571,
          1861159788,
          326777828,
          3124490320,
          2130389656,
          2716951837,
          967770486,
          1724537150,
          2185432712,
          2364442137,
          1164943284,
          2105845187,
          998989502,
          3765401048,
          2244026483,
          1075463327,
          1455516326,
          1322494562,
          910128902,
          469688178,
          1117454909,
          936433444,
          3490320968,
          3675253459,
          1240580251,
          122909385,
          2157517691,
          634681816,
          4142456567,
          3825094682,
          3061402683,
          2540495037,
          79693498,
          3249098678,
          1084186820,
          1583128258,
          426386531,
          1761308591,
          1047286709,
          322548459,
          995290223,
          1845252383,
          2603652396,
          3431023940,
          2942221577,
          3202600964,
          3727903485,
          1712269319,
          422464435,
          3234572375,
          1170764815,
          3523960633,
          3117677531,
          1434042557,
          442511882,
          3600875718,
          1076654713,
          1738483198,
          4213154764,
          2393238008,
          3677496056,
          1014306527,
          4251020053,
          793779912,
          2902807211,
          842905082,
          4246964064,
          1395751752,
          1040244610,
          2656851899,
          3396308128,
          445077038,
          3742853595,
          3577915638,
          679411651,
          2892444358,
          2354009459,
          1767581616,
          3150600392,
          3791627101,
          3102740896,
          284835224,
          4246832056,
          1258075500,
          768725851,
          2589189241,
          3069724005,
          3532540348,
          1274779536,
          3789419226,
          2764799539,
          1660621633,
          3471099624,
          4011903706,
          913787905,
          3497959166,
          737222580,
          2514213453,
          2928710040,
          3937242737,
          1804850592,
          3499020752,
          2949064160,
          2386320175,
          2390070455,
          2415321851,
          4061277028,
          2290661394,
          2416832540,
          1336762016,
          1754252060,
          3520065937,
          3014181293,
          791618072,
          3188594551,
          3933548030,
          2332172193,
          3852520463,
          3043980520,
          413987798,
          3465142937,
          3030929376,
          4245938359,
          2093235073,
          3534596313,
          375366246,
          2157278981,
          2479649556,
          555357303,
          3870105701,
          2008414854,
          3344188149,
          4221384143,
          3956125452,
          2067696032,
          3594591187,
          2921233993,
          2428461,
          544322398,
          577241275,
          1471733935,
          610547355,
          4027169054,
          1432588573,
          1507829418,
          2025931657,
          3646575487,
          545086370,
          48609733,
          2200306550,
          1653985193,
          298326376,
          1316178497,
          3007786442,
          2064951626,
          458293330,
          2589141269,
          3591329599,
          3164325604,
          727753846,
          2179363840,
          146436021,
          1461446943,
          4069977195,
          705550613,
          3059967265,
          3887724982,
          4281599278,
          3313849956,
          1404054877,
          2845806497,
          146425753,
          1854211946,
          1266315497,
          3048417604,
          3681880366,
          3289982499,
          290971e4,
          1235738493,
          2632868024,
          2414719590,
          3970600049,
          1771706367,
          1449415276,
          3266420449,
          422970021,
          1963543593,
          2690192192,
          3826793022,
          1062508698,
          1531092325,
          1804592342,
          2583117782,
          2714934279,
          4024971509,
          1294809318,
          4028980673,
          1289560198,
          2221992742,
          1669523910,
          35572830,
          157838143,
          1052438473,
          1016535060,
          1802137761,
          1753167236,
          1386275462,
          3080475397,
          2857371447,
          1040679964,
          2145300060,
          2390574316,
          1461121720,
          2956646967,
          4031777805,
          4028374788,
          33600511,
          2920084762,
          1018524850,
          629373528,
          3691585981,
          3515945977,
          2091462646,
          2486323059,
          586499841,
          988145025,
          935516892,
          3367335476,
          2599673255,
          2839830854,
          265290510,
          3972581182,
          2759138881,
          3795373465,
          1005194799,
          847297441,
          406762289,
          1314163512,
          1332590856,
          1866599683,
          4127851711,
          750260880,
          613907577,
          1450815602,
          3165620655,
          3734664991,
          3650291728,
          3012275730,
          3704569646,
          1427272223,
          778793252,
          1343938022,
          2676280711,
          2052605720,
          1946737175,
          3164576444,
          3914038668,
          3967478842,
          3682934266,
          1661551462,
          3294938066,
          4011595847,
          840292616,
          3712170807,
          616741398,
          312560963,
          711312465,
          1351876610,
          322626781,
          1910503582,
          271666773,
          2175563734,
          1594956187,
          70604529,
          3617834859,
          1007753275,
          1495573769,
          4069517037,
          2549218298,
          2663038764,
          504708206,
          2263041392,
          3941167025,
          2249088522,
          1514023603,
          1998579484,
          1312622330,
          694541497,
          2582060303,
          2151582166,
          1382467621,
          776784248,
          2618340202,
          3323268794,
          2497899128,
          2784771155,
          503983604,
          4076293799,
          907881277,
          423175695,
          432175456,
          1378068232,
          4145222326,
          3954048622,
          3938656102,
          3820766613,
          2793130115,
          2977904593,
          26017576,
          3274890735,
          3194772133,
          1700274565,
          1756076034,
          4006520079,
          3677328699,
          720338349,
          1533947780,
          354530856,
          688349552,
          3973924725,
          1637815568,
          332179504,
          3949051286,
          53804574,
          2852348879,
          3044236432,
          1282449977,
          3583942155,
          3416972820,
          4006381244,
          1617046695,
          2628476075,
          3002303598,
          1686838959,
          431878346,
          2686675385,
          1700445008,
          1080580658,
          1009431731,
          832498133,
          3223435511,
          2605976345,
          2271191193,
          2516031870,
          1648197032,
          4164389018,
          2548247927,
          300782431,
          375919233,
          238389289,
          3353747414,
          2531188641,
          2019080857,
          1475708069,
          455242339,
          2609103871,
          448939670,
          3451063019,
          1395535956,
          2413381860,
          1841049896,
          1491858159,
          885456874,
          4264095073,
          4001119347,
          1565136089,
          3898914787,
          1108368660,
          540939232,
          1173283510,
          2745871338,
          3681308437,
          4207628240,
          3343053890,
          4016749493,
          1699691293,
          1103962373,
          3625875870,
          2256883143,
          3830138730,
          1031889488,
          3479347698,
          1535977030,
          4236805024,
          3251091107,
          2132092099,
          1774941330,
          1199868427,
          1452454533,
          157007616,
          2904115357,
          342012276,
          595725824,
          1480756522,
          206960106,
          497939518,
          591360097,
          863170706,
          2375253569,
          3596610801,
          1814182875,
          2094937945,
          3421402208,
          1082520231,
          3463918190,
          2785509508,
          435703966,
          3908032597,
          1641649973,
          2842273706,
          3305899714,
          1510255612,
          2148256476,
          2655287854,
          3276092548,
          4258621189,
          236887753,
          3681803219,
          274041037,
          1734335097,
          3815195456,
          3317970021,
          1899903192,
          1026095262,
          4050517792,
          356393447,
          2410691914,
          3873677099,
          3682840055,
          3913112168,
          2491498743,
          4132185628,
          2489919796,
          1091903735,
          1979897079,
          3170134830,
          3567386728,
          3557303409,
          857797738,
          1136121015,
          1342202287,
          507115054,
          2535736646,
          337727348,
          3213592640,
          1301675037,
          2528481711,
          1895095763,
          1721773893,
          3216771564,
          62756741,
          2142006736,
          835421444,
          2531993523,
          1442658625,
          3659876326,
          2882144922,
          676362277,
          1392781812,
          170690266,
          3921047035,
          1759253602,
          3611846912,
          1745797284,
          664899054,
          1329594018,
          3901205900,
          3045908486,
          2062866102,
          2865634940,
          3543621612,
          3464012697,
          1080764994,
          553557557,
          3656615353,
          3996768171,
          991055499,
          499776247,
          1265440854,
          648242737,
          3940784050,
          980351604,
          3713745714,
          1749149687,
          3396870395,
          4211799374,
          3640570775,
          1161844396,
          3125318951,
          1431517754,
          545492359,
          4268468663,
          3499529547,
          1437099964,
          2702547544,
          3433638243,
          2581715763,
          2787789398,
          1060185593,
          1593081372,
          2418618748,
          4260947970,
          69676912,
          2159744348,
          86519011,
          2512459080,
          3838209314,
          1220612927,
          3339683548,
          133810670,
          1090789135,
          1078426020,
          1569222167,
          845107691,
          3583754449,
          4072456591,
          1091646820,
          628848692,
          1613405280,
          3757631651,
          526609435,
          236106946,
          48312990,
          2942717905,
          3402727701,
          1797494240,
          859738849,
          992217954,
          4005476642,
          2243076622,
          3870952857,
          3732016268,
          765654824,
          3490871365,
          2511836413,
          1685915746,
          3888969200,
          1414112111,
          2273134842,
          3281911079,
          4080962846,
          172450625,
          2569994100,
          980381355,
          4109958455,
          2819808352,
          2716589560,
          2568741196,
          3681446669,
          3329971472,
          1835478071,
          660984891,
          3704678404,
          4045999559,
          3422617507,
          3040415634,
          1762651403,
          1719377915,
          3470491036,
          2693910283,
          3642056355,
          3138596744,
          1364962596,
          2073328063,
          1983633131,
          926494387,
          3423689081,
          2150032023,
          4096667949,
          1749200295,
          3328846651,
          309677260,
          2016342300,
          1779581495,
          3079819751,
          111262694,
          1274766160,
          443224088,
          298511866,
          1025883608,
          3806446537,
          1145181785,
          168956806,
          3641502830,
          3584813610,
          1689216846,
          3666258015,
          3200248200,
          1692713982,
          2646376535,
          4042768518,
          1618508792,
          1610833997,
          3523052358,
          4130873264,
          2001055236,
          3610705100,
          2202168115,
          4028541809,
          2961195399,
          1006657119,
          2006996926,
          3186142756,
          1430667929,
          3210227297,
          1314452623,
          4074634658,
          4101304120,
          2273951170,
          1399257539,
          3367210612,
          3027628629,
          1190975929,
          2062231137,
          2333990788,
          2221543033,
          2438960610,
          1181637006,
          548689776,
          2362791313,
          3372408396,
          3104550113,
          3145860560,
          296247880,
          1970579870,
          3078560182,
          3769228297,
          1714227617,
          3291629107,
          3898220290,
          166772364,
          1251581989,
          493813264,
          448347421,
          195405023,
          2709975567,
          677966185,
          3703036547,
          1463355134,
          2715995803,
          1338867538,
          1343315457,
          2802222074,
          2684532164,
          233230375,
          2599980071,
          2000651841,
          3277868038,
          1638401717,
          4028070440,
          3237316320,
          6314154,
          819756386,
          300326615,
          590932579,
          1405279636,
          3267499572,
          3150704214,
          2428286686,
          3959192993,
          3461946742,
          1862657033,
          1266418056,
          963775037,
          2089974820,
          2263052895,
          1917689273,
          448879540,
          3550394620,
          3981727096,
          150775221,
          3627908307,
          1303187396,
          508620638,
          2975983352,
          2726630617,
          1817252668,
          1876281319,
          1457606340,
          908771278,
          3720792119,
          3617206836,
          2455994898,
          1729034894,
          1080033504,
          976866871,
          3556439503,
          2881648439,
          1522871579,
          1555064734,
          1336096578,
          3548522304,
          2579274686,
          3574697629,
          3205460757,
          3593280638,
          3338716283,
          3079412587,
          564236357,
          2993598910,
          1781952180,
          1464380207,
          3163844217,
          3332601554,
          1699332808,
          1393555694,
          1183702653,
          3581086237,
          1288719814,
          691649499,
          2847557200,
          2895455976,
          3193889540,
          2717570544,
          1781354906,
          1676643554,
          2592534050,
          3230253752,
          1126444790,
          2770207658,
          2633158820,
          2210423226,
          2615765581,
          2414155088,
          3127139286,
          673620729,
          2805611233,
          1269405062,
          4015350505,
          3341807571,
          4149409754,
          1057255273,
          2012875353,
          2162469141,
          2276492801,
          2601117357,
          993977747,
          3918593370,
          2654263191,
          753973209,
          36408145,
          2530585658,
          25011837,
          3520020182,
          2088578344,
          530523599,
          2918365339,
          1524020338,
          1518925132,
          3760827505,
          3759777254,
          1202760957,
          3985898139,
          3906192525,
          674977740,
          4174734889,
          2031300136,
          2019492241,
          3983892565,
          4153806404,
          3822280332,
          352677332,
          2297720250,
          60907813,
          90501309,
          3286998549,
          1016092578,
          2535922412,
          2839152426,
          457141659,
          509813237,
          4120667899,
          652014361,
          1966332200,
          2975202805,
          55981186,
          2327461051,
          676427537,
          3255491064,
          2882294119,
          3433927263,
          1307055953,
          942726286,
          933058658,
          2468411793,
          3933900994,
          4215176142,
          1361170020,
          2001714738,
          2830558078,
          3274259782,
          1222529897,
          1679025792,
          2729314320,
          3714953764,
          1770335741,
          151462246,
          3013232138,
          1682292957,
          1483529935,
          471910574,
          1539241949,
          458788160,
          3436315007,
          1807016891,
          3718408830,
          978976581,
          1043663428,
          3165965781,
          1927990952,
          4200891579,
          2372276910,
          3208408903,
          3533431907,
          1412390302,
          2931980059,
          4132332400,
          1947078029,
          3881505623,
          4168226417,
          2941484381,
          1077988104,
          1320477388,
          886195818,
          18198404,
          3786409e3,
          2509781533,
          112762804,
          3463356488,
          1866414978,
          891333506,
          18488651,
          661792760,
          1628790961,
          3885187036,
          3141171499,
          876946877,
          2693282273,
          1372485963,
          791857591,
          2686433993,
          3759982718,
          3167212022,
          3472953795,
          2716379847,
          445679433,
          3561995674,
          3504004811,
          3574258232,
          54117162,
          3331405415,
          2381918588,
          3769707343,
          4154350007,
          1140177722,
          4074052095,
          668550556,
          3214352940,
          367459370,
          261225585,
          2610173221,
          4209349473,
          3468074219,
          3265815641,
          314222801,
          3066103646,
          3808782860,
          282218597,
          3406013506,
          3773591054,
          379116347,
          1285071038,
          846784868,
          2669647154,
          3771962079,
          3550491691,
          2305946142,
          453669953,
          1268987020,
          3317592352,
          3279303384,
          3744833421,
          2610507566,
          3859509063,
          266596637,
          3847019092,
          517658769,
          3462560207,
          3443424879,
          370717030,
          4247526661,
          2224018117,
          4143653529,
          4112773975,
          2788324899,
          2477274417,
          1456262402,
          2901442914,
          1517677493,
          1846949527,
          2295493580,
          3734397586,
          2176403920,
          1280348187,
          1908823572,
          3871786941,
          846861322,
          1172426758,
          3287448474,
          3383383037,
          1655181056,
          3139813346,
          901632758,
          1897031941,
          2986607138,
          3066810236,
          3447102507,
          1393639104,
          373351379,
          950779232,
          625454576,
          3124240540,
          4148612726,
          2007998917,
          544563296,
          2244738638,
          2330496472,
          2058025392,
          1291430526,
          424198748,
          50039436,
          29584100,
          3605783033,
          2429876329,
          2791104160,
          1057563949,
          3255363231,
          3075367218,
          3463963227,
          1469046755,
          985887462
        ];
        var C_ORIG = [
          1332899944,
          1700884034,
          1701343084,
          1684370003,
          1668446532,
          1869963892
        ];
        function _encipher(lr, off, P, S) {
          var n, l = lr[off], r = lr[off + 1];
          l ^= P[0];
          n = S[l >>> 24];
          n += S[256 | l >> 16 & 255];
          n ^= S[512 | l >> 8 & 255];
          n += S[768 | l & 255];
          r ^= n ^ P[1];
          n = S[r >>> 24];
          n += S[256 | r >> 16 & 255];
          n ^= S[512 | r >> 8 & 255];
          n += S[768 | r & 255];
          l ^= n ^ P[2];
          n = S[l >>> 24];
          n += S[256 | l >> 16 & 255];
          n ^= S[512 | l >> 8 & 255];
          n += S[768 | l & 255];
          r ^= n ^ P[3];
          n = S[r >>> 24];
          n += S[256 | r >> 16 & 255];
          n ^= S[512 | r >> 8 & 255];
          n += S[768 | r & 255];
          l ^= n ^ P[4];
          n = S[l >>> 24];
          n += S[256 | l >> 16 & 255];
          n ^= S[512 | l >> 8 & 255];
          n += S[768 | l & 255];
          r ^= n ^ P[5];
          n = S[r >>> 24];
          n += S[256 | r >> 16 & 255];
          n ^= S[512 | r >> 8 & 255];
          n += S[768 | r & 255];
          l ^= n ^ P[6];
          n = S[l >>> 24];
          n += S[256 | l >> 16 & 255];
          n ^= S[512 | l >> 8 & 255];
          n += S[768 | l & 255];
          r ^= n ^ P[7];
          n = S[r >>> 24];
          n += S[256 | r >> 16 & 255];
          n ^= S[512 | r >> 8 & 255];
          n += S[768 | r & 255];
          l ^= n ^ P[8];
          n = S[l >>> 24];
          n += S[256 | l >> 16 & 255];
          n ^= S[512 | l >> 8 & 255];
          n += S[768 | l & 255];
          r ^= n ^ P[9];
          n = S[r >>> 24];
          n += S[256 | r >> 16 & 255];
          n ^= S[512 | r >> 8 & 255];
          n += S[768 | r & 255];
          l ^= n ^ P[10];
          n = S[l >>> 24];
          n += S[256 | l >> 16 & 255];
          n ^= S[512 | l >> 8 & 255];
          n += S[768 | l & 255];
          r ^= n ^ P[11];
          n = S[r >>> 24];
          n += S[256 | r >> 16 & 255];
          n ^= S[512 | r >> 8 & 255];
          n += S[768 | r & 255];
          l ^= n ^ P[12];
          n = S[l >>> 24];
          n += S[256 | l >> 16 & 255];
          n ^= S[512 | l >> 8 & 255];
          n += S[768 | l & 255];
          r ^= n ^ P[13];
          n = S[r >>> 24];
          n += S[256 | r >> 16 & 255];
          n ^= S[512 | r >> 8 & 255];
          n += S[768 | r & 255];
          l ^= n ^ P[14];
          n = S[l >>> 24];
          n += S[256 | l >> 16 & 255];
          n ^= S[512 | l >> 8 & 255];
          n += S[768 | l & 255];
          r ^= n ^ P[15];
          n = S[r >>> 24];
          n += S[256 | r >> 16 & 255];
          n ^= S[512 | r >> 8 & 255];
          n += S[768 | r & 255];
          l ^= n ^ P[16];
          lr[off] = r ^ P[BLOWFISH_NUM_ROUNDS + 1];
          lr[off + 1] = l;
          return lr;
        }
        function _streamtoword(data, offp) {
          for (var i = 0, word = 0; i < 4; ++i)
            word = word << 8 | data[offp] & 255, offp = (offp + 1) % data.length;
          return { key: word, offp };
        }
        function _key(key, P, S) {
          var offset = 0, lr = [0, 0], plen = P.length, slen = S.length, sw;
          for (var i = 0; i < plen; i++)
            sw = _streamtoword(key, offset), offset = sw.offp, P[i] = P[i] ^ sw.key;
          for (i = 0; i < plen; i += 2)
            lr = _encipher(lr, 0, P, S), P[i] = lr[0], P[i + 1] = lr[1];
          for (i = 0; i < slen; i += 2)
            lr = _encipher(lr, 0, P, S), S[i] = lr[0], S[i + 1] = lr[1];
        }
        function _ekskey(data, key, P, S) {
          var offp = 0, lr = [0, 0], plen = P.length, slen = S.length, sw;
          for (var i = 0; i < plen; i++)
            sw = _streamtoword(key, offp), offp = sw.offp, P[i] = P[i] ^ sw.key;
          offp = 0;
          for (i = 0; i < plen; i += 2)
            sw = _streamtoword(data, offp), offp = sw.offp, lr[0] ^= sw.key, sw = _streamtoword(data, offp), offp = sw.offp, lr[1] ^= sw.key, lr = _encipher(lr, 0, P, S), P[i] = lr[0], P[i + 1] = lr[1];
          for (i = 0; i < slen; i += 2)
            sw = _streamtoword(data, offp), offp = sw.offp, lr[0] ^= sw.key, sw = _streamtoword(data, offp), offp = sw.offp, lr[1] ^= sw.key, lr = _encipher(lr, 0, P, S), S[i] = lr[0], S[i + 1] = lr[1];
        }
        function _crypt(b, salt, rounds, callback, progressCallback) {
          var cdata = C_ORIG.slice(), clen = cdata.length, err;
          if (rounds < 4 || rounds > 31) {
            err = Error("Illegal number of rounds (4-31): " + rounds);
            if (callback) {
              nextTick(callback.bind(this, err));
              return;
            } else
              throw err;
          }
          if (salt.length !== BCRYPT_SALT_LEN) {
            err = Error("Illegal salt length: " + salt.length + " != " + BCRYPT_SALT_LEN);
            if (callback) {
              nextTick(callback.bind(this, err));
              return;
            } else
              throw err;
          }
          rounds = 1 << rounds >>> 0;
          var P, S, i = 0, j;
          if (Int32Array) {
            P = new Int32Array(P_ORIG);
            S = new Int32Array(S_ORIG);
          } else {
            P = P_ORIG.slice();
            S = S_ORIG.slice();
          }
          _ekskey(salt, b, P, S);
          function next() {
            if (progressCallback)
              progressCallback(i / rounds);
            if (i < rounds) {
              var start = Date.now();
              for (; i < rounds; ) {
                i = i + 1;
                _key(b, P, S);
                _key(salt, P, S);
                if (Date.now() - start > MAX_EXECUTION_TIME)
                  break;
              }
            } else {
              for (i = 0; i < 64; i++)
                for (j = 0; j < clen >> 1; j++)
                  _encipher(cdata, j << 1, P, S);
              var ret = [];
              for (i = 0; i < clen; i++)
                ret.push((cdata[i] >> 24 & 255) >>> 0), ret.push((cdata[i] >> 16 & 255) >>> 0), ret.push((cdata[i] >> 8 & 255) >>> 0), ret.push((cdata[i] & 255) >>> 0);
              if (callback) {
                callback(null, ret);
                return;
              } else
                return ret;
            }
            if (callback)
              nextTick(next);
          }
          if (typeof callback !== "undefined") {
            next();
          } else {
            var res;
            while (true)
              if (typeof (res = next()) !== "undefined")
                return res || [];
          }
        }
        function _hash(s, salt, callback, progressCallback) {
          var err;
          if (typeof s !== "string" || typeof salt !== "string") {
            err = Error("Invalid string / salt: Not a string");
            if (callback) {
              nextTick(callback.bind(this, err));
              return;
            } else
              throw err;
          }
          var minor, offset;
          if (salt.charAt(0) !== "$" || salt.charAt(1) !== "2") {
            err = Error("Invalid salt version: " + salt.substring(0, 2));
            if (callback) {
              nextTick(callback.bind(this, err));
              return;
            } else
              throw err;
          }
          if (salt.charAt(2) === "$")
            minor = String.fromCharCode(0), offset = 3;
          else {
            minor = salt.charAt(2);
            if (minor !== "a" && minor !== "b" && minor !== "y" || salt.charAt(3) !== "$") {
              err = Error("Invalid salt revision: " + salt.substring(2, 4));
              if (callback) {
                nextTick(callback.bind(this, err));
                return;
              } else
                throw err;
            }
            offset = 4;
          }
          if (salt.charAt(offset + 2) > "$") {
            err = Error("Missing salt rounds");
            if (callback) {
              nextTick(callback.bind(this, err));
              return;
            } else
              throw err;
          }
          var r1 = parseInt(salt.substring(offset, offset + 1), 10) * 10, r2 = parseInt(salt.substring(offset + 1, offset + 2), 10), rounds = r1 + r2, real_salt = salt.substring(offset + 3, offset + 25);
          s += minor >= "a" ? "\0" : "";
          var passwordb = stringToBytes(s), saltb = base64_decode(real_salt, BCRYPT_SALT_LEN);
          function finish(bytes) {
            var res = [];
            res.push("$2");
            if (minor >= "a")
              res.push(minor);
            res.push("$");
            if (rounds < 10)
              res.push("0");
            res.push(rounds.toString());
            res.push("$");
            res.push(base64_encode(saltb, saltb.length));
            res.push(base64_encode(bytes, C_ORIG.length * 4 - 1));
            return res.join("");
          }
          if (typeof callback == "undefined")
            return finish(_crypt(passwordb, saltb, rounds));
          else {
            _crypt(passwordb, saltb, rounds, function(err2, bytes) {
              if (err2)
                callback(err2, null);
              else
                callback(null, finish(bytes));
            }, progressCallback);
          }
        }
        bcrypt.encodeBase64 = base64_encode;
        bcrypt.decodeBase64 = base64_decode;
        return bcrypt;
      });
    }
  });

  // demo/fuente/token-local.js
  var require_token_local = __commonJS({
    "demo/fuente/token-local.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var SEGUNDOS_POR_UNIDAD = { s: 1, m: 60, h: 3600, d: 86400 };
      function aSegundos(duracion) {
        const partes = /^(\d+)([smhd])$/.exec(String(duracion));
        return partes ? Number(partes[1]) * SEGUNDOS_POR_UNIDAD[partes[2]] : Number(duracion);
      }
      function hash(texto) {
        let valor = 2166136261;
        for (let i = 0; i < texto.length; i++) {
          valor ^= texto.charCodeAt(i);
          valor = Math.imul(valor, 16777619) >>> 0;
        }
        return valor.toString(16).padStart(8, "0");
      }
      function aBase64(objeto) {
        const bytes = new TextEncoder().encode(JSON.stringify(objeto));
        return btoa(String.fromCharCode(...bytes));
      }
      function deBase64(texto) {
        const bytes = Uint8Array.from(atob(texto), (letra) => letra.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
      }
      var ahoraEnSegundos = () => Math.floor(Date.now() / 1e3);
      function sign(datos, secreto, opciones = {}) {
        const ahora = ahoraEnSegundos();
        const cuerpo = aBase64({ ...datos, iat: ahora, exp: ahora + aSegundos(opciones.expiresIn || "8h") });
        return `${cuerpo}.${hash(cuerpo + secreto)}`;
      }
      function verify(token, secreto) {
        const [cuerpo, firma] = String(token).split(".");
        if (!cuerpo || firma !== hash(cuerpo + secreto)) throw new Error("Firma inválida");
        const datos = deBase64(cuerpo);
        if (datos.exp < ahoraEnSegundos()) throw new Error("Token vencido");
        return datos;
      }
      module.exports = { sign, verify };
    }
  });

  // src/utils/validaciones.js
  var require_validaciones = __commonJS({
    "src/utils/validaciones.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var MILISEGUNDOS_POR_DIA = 24 * 60 * 60 * 1e3;
      var FORMATO_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;
      var FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var FORMATO_ENTERO = /^\d+$/;
      var FORMATO_MONTO = /^\d+(\.\d{1,2})?$/;
      function esTexto(valor) {
        return typeof valor === "string";
      }
      function esTextoValido(valor, largoMaximo) {
        return esTexto(valor) && valor.trim() !== "" && valor.trim().length <= largoMaximo;
      }
      function esFechaReal(valor) {
        if (!esTexto(valor)) return false;
        const partes = FORMATO_FECHA.exec(valor);
        if (!partes) return false;
        const [anio, mes, dia] = partes.slice(1).map(Number);
        const fecha2 = new Date(Date.UTC(anio, mes - 1, dia));
        return fecha2.getUTCFullYear() === anio && fecha2.getUTCMonth() === mes - 1 && fecha2.getUTCDate() === dia;
      }
      function aMilisegundosUTC(fechaTexto) {
        const [anio, mes, dia] = fechaTexto.split("-").map(Number);
        return Date.UTC(anio, mes - 1, dia);
      }
      function diasEntre(desde, hasta) {
        return Math.round((aMilisegundosUTC(hasta) - aMilisegundosUTC(desde)) / MILISEGUNDOS_POR_DIA);
      }
      function sumarDias2(fechaTexto, cantidad) {
        return new Date(aMilisegundosUTC(fechaTexto) + cantidad * MILISEGUNDOS_POR_DIA).toISOString().slice(0, 10);
      }
      function aEntero(valor, minimo, maximo) {
        let numero = null;
        if (typeof valor === "number" && Number.isInteger(valor)) numero = valor;
        if (esTexto(valor) && FORMATO_ENTERO.test(valor.trim())) numero = Number(valor.trim());
        if (numero === null || numero < minimo || numero > maximo) return null;
        return numero;
      }
      function aMonto(valor, minimo, maximo) {
        let texto = null;
        if (typeof valor === "number" && Number.isFinite(valor)) texto = String(valor);
        if (esTexto(valor)) texto = valor.trim();
        if (texto === null || !FORMATO_MONTO.test(texto)) return null;
        const numero = Number(texto);
        if (numero < minimo || numero > maximo) return null;
        return numero;
      }
      function aId(valor) {
        return aEntero(valor, 1, Number.MAX_SAFE_INTEGER);
      }
      function esEmail(valor, largoMaximo) {
        return esTexto(valor) && valor.trim().length <= largoMaximo && FORMATO_EMAIL.test(valor.trim());
      }
      function sumarMontos(montos) {
        const centavos = montos.reduce((suma, monto) => suma + Math.round(monto * 100), 0);
        return centavos / 100;
      }
      module.exports = {
        esTexto,
        esTextoValido,
        esFechaReal,
        diasEntre,
        sumarDias: sumarDias2,
        aEntero,
        aMonto,
        aId,
        esEmail,
        sumarMontos
      };
    }
  });

  // src/services/auth.service.js
  var require_auth_service = __commonJS({
    "src/services/auth.service.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var bcrypt = require_bcrypt();
      var jwt = require_token_local();
      var AppError = require_AppError();
      var { esTexto, esTextoValido, esEmail } = require_validaciones();
      var {
        ROLES,
        NOMBRE_LARGO_MAXIMO,
        EMAIL_LARGO_MAXIMO,
        TELEFONO_LARGO_MAXIMO,
        AGENCIA_LARGO_MAXIMO,
        CONTRASENA_LARGO_MINIMO,
        CONTRASENA_LARGO_MAXIMO,
        BCRYPT_RONDAS,
        TOKEN_DURACION
      } = require_reglas();
      function validarRegistro(datos) {
        if (!esTextoValido(datos.nombre, NOMBRE_LARGO_MAXIMO)) {
          return `El nombre es obligatorio y puede tener hasta ${NOMBRE_LARGO_MAXIMO} caracteres.`;
        }
        if (!esEmail(datos.email, EMAIL_LARGO_MAXIMO)) {
          return "El email no es válido.";
        }
        if (!esTexto(datos.contrasena) || datos.contrasena.length < CONTRASENA_LARGO_MINIMO || datos.contrasena.length > CONTRASENA_LARGO_MAXIMO) {
          return `La contraseña tiene que tener entre ${CONTRASENA_LARGO_MINIMO} y ${CONTRASENA_LARGO_MAXIMO} caracteres.`;
        }
        if (datos.rol !== ROLES.CLIENTE && datos.rol !== ROLES.ASESOR) {
          return "El rol tiene que ser cliente o asesor.";
        }
        if (datos.rol === ROLES.ASESOR && !esTextoValido(datos.agencia, AGENCIA_LARGO_MAXIMO)) {
          return "El asesor tiene que indicar de qué agencia viene.";
        }
        if (datos.telefono !== void 0 && datos.telefono !== "" && !esTextoValido(datos.telefono, TELEFONO_LARGO_MAXIMO)) {
          return `El teléfono puede tener hasta ${TELEFONO_LARGO_MAXIMO} caracteres.`;
        }
        return null;
      }
      function datosPublicos(usuario) {
        return {
          id: usuario.id,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
          agencia: usuario.agencia || null
        };
      }
      function crearAuthService({ usuariosRepo, jwtSecreto }) {
        function firmarToken(usuario) {
          return jwt.sign({ sub: usuario.id, rol: usuario.rol, nombre: usuario.nombre }, jwtSecreto, {
            expiresIn: TOKEN_DURACION
          });
        }
        async function registrar(datos = {}) {
          const error = validarRegistro(datos);
          if (error) throw AppError.datosInvalidos(error);
          const email = datos.email.trim().toLowerCase();
          if (await usuariosRepo.buscarPorEmail(email)) {
            throw new AppError(409, "EMAIL_EN_USO", "Ya hay una cuenta con ese email.");
          }
          const usuario = await usuariosRepo.crear({
            nombre: datos.nombre.trim(),
            email,
            contrasenaHash: await bcrypt.hash(datos.contrasena, BCRYPT_RONDAS),
            telefono: esTexto(datos.telefono) && datos.telefono.trim() !== "" ? datos.telefono.trim() : null,
            rol: datos.rol,
            agencia: datos.rol === ROLES.ASESOR ? datos.agencia.trim() : null
          });
          return { usuario: datosPublicos(usuario), token: firmarToken(usuario) };
        }
        async function iniciarSesion(datos = {}) {
          if (!esTexto(datos.email) || !esTexto(datos.contrasena)) {
            throw AppError.datosInvalidos("Completá el email y la contraseña.");
          }
          const usuario = await usuariosRepo.buscarPorEmail(datos.email.trim().toLowerCase());
          const coincide = usuario ? await bcrypt.compare(datos.contrasena, usuario.contrasena_hash) : false;
          if (!coincide) throw new AppError(401, "CREDENCIALES_INVALIDAS", "El email o la contraseña no son correctos.");
          return { usuario: datosPublicos(usuario), token: firmarToken(usuario) };
        }
        function verificarToken(token) {
          try {
            const datos = jwt.verify(token, jwtSecreto);
            return { id: datos.sub, rol: datos.rol, nombre: datos.nombre };
          } catch {
            throw AppError.noAutenticado("Tu sesión venció o no es válida. Volvé a iniciar sesión.");
          }
        }
        async function obtenerPerfil(id) {
          const usuario = await usuariosRepo.buscarPorId(id);
          if (!usuario) throw AppError.noAutenticado("Tu usuario ya no existe. Volvé a iniciar sesión.");
          return datosPublicos(usuario);
        }
        return { registrar, iniciarSesion, verificarToken, obtenerPerfil };
      }
      module.exports = { crearAuthService, validarRegistro };
    }
  });

  // src/utils/paginacion.js
  var require_paginacion = __commonJS({
    "src/utils/paginacion.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var AppError = require_AppError();
      var { aEntero } = require_validaciones();
      var { PAGINA_LIMITE_POR_DEFECTO, PAGINA_LIMITE_MAXIMO } = require_reglas();
      function leerPaginacion(consulta = {}) {
        const pagina = consulta.pagina === void 0 ? 1 : aEntero(consulta.pagina, 1, Number.MAX_SAFE_INTEGER);
        const limitePedido = consulta.limite === void 0 ? PAGINA_LIMITE_POR_DEFECTO : aEntero(consulta.limite, 1, Number.MAX_SAFE_INTEGER);
        if (pagina === null) throw AppError.datosInvalidos("La página tiene que ser un número entero mayor a 0.");
        if (limitePedido === null) throw AppError.datosInvalidos("El límite tiene que ser un número entero mayor a 0.");
        const limite = Math.min(limitePedido, PAGINA_LIMITE_MAXIMO);
        return { pagina, limite, offset: (pagina - 1) * limite };
      }
      module.exports = { leerPaginacion };
    }
  });

  // src/utils/reloj.js
  var require_reloj = __commonJS({
    "src/utils/reloj.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var { ZONA_HORARIA } = require_reglas();
      function crearRelojDelSistema() {
        return { ahora: () => /* @__PURE__ */ new Date() };
      }
      function crearRelojFijo(fechaHoraIso) {
        let actual = new Date(fechaHoraIso);
        return {
          ahora: () => new Date(actual.getTime()),
          avanzar(milisegundos) {
            actual = new Date(actual.getTime() + milisegundos);
          }
        };
      }
      function partesEnArgentina(fecha2) {
        const formato = new Intl.DateTimeFormat("en-CA", {
          timeZone: ZONA_HORARIA,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23"
        });
        const partes = {};
        for (const { type, value } of formato.formatToParts(fecha2)) partes[type] = value;
        return partes;
      }
      function hoyEnArgentina(reloj) {
        const { year, month, day } = partesEnArgentina(reloj.ahora());
        return `${year}-${month}-${day}`;
      }
      function ahoraEnArgentina(reloj) {
        const { year, month, day, hour, minute, second } = partesEnArgentina(reloj.ahora());
        return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
      }
      module.exports = { crearRelojDelSistema, crearRelojFijo, hoyEnArgentina, ahoraEnArgentina };
    }
  });

  // src/services/solicitudes.service.js
  var require_solicitudes_service = __commonJS({
    "src/services/solicitudes.service.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var AppError = require_AppError();
      var { leerPaginacion } = require_paginacion();
      var { hoyEnArgentina } = require_reloj();
      var { esTexto, esTextoValido, esFechaReal, diasEntre, aEntero, aMonto } = require_validaciones();
      var {
        ROLES,
        ESTADOS_SOLICITUD,
        ESTADOS_PROPUESTA,
        DESTINO_LARGO_MAXIMO,
        PREFERENCIAS_LARGO_MAXIMO,
        PASAJEROS_MINIMO,
        PASAJEROS_MAXIMO,
        PRESUPUESTO_MINIMO,
        DINERO_MAXIMO,
        DIAS_ITINERARIO_MAXIMO
      } = require_reglas();
      var PRESUPUESTO_MAXIMO_TEXTO = DINERO_MAXIMO.toLocaleString("es-AR");
      function validarSolicitud(datos, hoy) {
        if (!esTexto(datos.destino) || datos.destino.trim() === "") {
          return "El destino es obligatorio.";
        }
        if (datos.destino.trim().length > DESTINO_LARGO_MAXIMO) {
          return `El destino puede tener hasta ${DESTINO_LARGO_MAXIMO} caracteres.`;
        }
        if (!esFechaReal(datos.fecha_salida)) {
          return "La fecha de salida no es válida.";
        }
        if (!esFechaReal(datos.fecha_regreso)) {
          return "La fecha de regreso no es válida.";
        }
        if (datos.fecha_salida < hoy) {
          return "La fecha de salida no puede ser anterior a hoy.";
        }
        if (diasEntre(datos.fecha_salida, datos.fecha_regreso) <= 0) {
          return "La fecha de regreso tiene que ser posterior a la de salida.";
        }
        if (diasEntre(datos.fecha_salida, datos.fecha_regreso) + 1 > DIAS_ITINERARIO_MAXIMO) {
          return `El viaje puede durar hasta ${DIAS_ITINERARIO_MAXIMO} días.`;
        }
        if (aEntero(datos.pasajeros, PASAJEROS_MINIMO, PASAJEROS_MAXIMO) === null) {
          return `La cantidad de pasajeros tiene que ser un número entero entre ${PASAJEROS_MINIMO} y ${PASAJEROS_MAXIMO}.`;
        }
        if (aMonto(datos.presupuesto, PRESUPUESTO_MINIMO, DINERO_MAXIMO) === null) {
          return `El presupuesto tiene que estar entre $${PRESUPUESTO_MINIMO} y $${PRESUPUESTO_MAXIMO_TEXTO}, con hasta 2 decimales.`;
        }
        const hayPreferencias = datos.preferencias !== void 0 && datos.preferencias !== null;
        if (hayPreferencias && (!esTexto(datos.preferencias) || datos.preferencias.trim().length > PREFERENCIAS_LARGO_MAXIMO)) {
          return `Las preferencias tienen que ser texto de hasta ${PREFERENCIAS_LARGO_MAXIMO} caracteres.`;
        }
        return null;
      }
      function normalizarSolicitud(datos) {
        return {
          destino: datos.destino.trim(),
          fecha_salida: datos.fecha_salida,
          fecha_regreso: datos.fecha_regreso,
          pasajeros: aEntero(datos.pasajeros, PASAJEROS_MINIMO, PASAJEROS_MAXIMO),
          presupuesto: aMonto(datos.presupuesto, PRESUPUESTO_MINIMO, DINERO_MAXIMO),
          preferencias: esTexto(datos.preferencias) ? datos.preferencias.trim() : ""
        };
      }
      function leerFiltrosDelAsesor(consulta) {
        const filtros = {};
        const estadosValidos = Object.values(ESTADOS_SOLICITUD);
        if (consulta.estado !== void 0 && consulta.estado !== "") {
          if (!estadosValidos.includes(consulta.estado)) {
            throw AppError.datosInvalidos(`El estado tiene que ser uno de estos: ${estadosValidos.join(", ")}.`);
          }
          filtros.estado = consulta.estado;
        }
        for (const campo2 of ["destino", "cliente"]) {
          const texto = esTexto(consulta[campo2]) ? consulta[campo2].trim() : consulta[campo2];
          if (texto === void 0 || texto === "") continue;
          if (!esTextoValido(texto, DESTINO_LARGO_MAXIMO)) {
            throw AppError.datosInvalidos(`La búsqueda por ${campo2} tiene que ser un texto de hasta ${DESTINO_LARGO_MAXIMO} caracteres.`);
          }
          filtros[campo2] = texto;
        }
        for (const campo2 of ["desde", "hasta"]) {
          if (consulta[campo2] !== void 0 && consulta[campo2] !== "") {
            if (!esFechaReal(consulta[campo2])) throw AppError.datosInvalidos(`La fecha "${campo2}" no es válida.`);
            filtros[campo2] = consulta[campo2];
          }
        }
        return filtros;
      }
      function crearSolicitudesService({ solicitudesRepo, propuestasRepo, usuariosRepo, reloj }) {
        async function crear(cliente, datos = {}) {
          const error = validarSolicitud(datos, hoyEnArgentina(reloj));
          if (error) throw AppError.datosInvalidos(error);
          return solicitudesRepo.crear({ idCliente: cliente.id, ...normalizarSolicitud(datos) });
        }
        function verificarRolConocido(usuario) {
          if (usuario.rol !== ROLES.CLIENTE && usuario.rol !== ROLES.ASESOR) throw AppError.sinPermiso();
        }
        async function listar(usuario, consulta = {}) {
          verificarRolConocido(usuario);
          const { pagina, limite, offset } = leerPaginacion(consulta);
          const filtros = usuario.rol === ROLES.CLIENTE ? { idCliente: usuario.id } : leerFiltrosDelAsesor(consulta);
          const { filas, total } = await solicitudesRepo.listar({ ...filtros, limite, offset });
          return { datos: filas, pagina, limite, total, total_paginas: Math.ceil(total / limite) };
        }
        async function obtenerDetalle(usuario, idSolicitud) {
          verificarRolConocido(usuario);
          const solicitud = await solicitudesRepo.buscarPorId(idSolicitud);
          if (!solicitud) throw AppError.noEncontrado("No existe esa solicitud.");
          if (usuario.rol === ROLES.CLIENTE && solicitud.id_cliente !== usuario.id) {
            throw AppError.sinPermiso("Esa solicitud es de otro cliente.");
          }
          let propuestas = await propuestasRepo.listarPorSolicitud(idSolicitud);
          if (usuario.rol === ROLES.CLIENTE) {
            propuestas = propuestas.filter((propuesta) => propuesta.estado !== ESTADOS_PROPUESTA.BORRADOR);
          }
          const conAviso = propuestas.map((propuesta) => ({
            ...propuesta,
            supera_presupuesto: propuesta.total > solicitud.presupuesto
          }));
          return { ...solicitud, propuestas: conAviso };
        }
        async function historialDelCliente(usuario, idCliente) {
          if (usuario.rol !== ROLES.ASESOR) throw AppError.sinPermiso("El historial es solo para asesores.");
          const cliente = await usuariosRepo.buscarPorId(idCliente);
          if (!cliente || cliente.rol !== ROLES.CLIENTE) throw AppError.noEncontrado("No existe ese cliente.");
          const solicitudes = await solicitudesRepo.listarPorCliente(idCliente);
          return {
            cliente: { id: cliente.id, nombre: cliente.nombre, email: cliente.email, telefono: cliente.telefono || null },
            solicitudes
          };
        }
        return { crear, listar, obtenerDetalle, historialDelCliente };
      }
      module.exports = { crearSolicitudesService, validarSolicitud };
    }
  });

  // src/services/propuestas.service.js
  var require_propuestas_service = __commonJS({
    "src/services/propuestas.service.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var AppError = require_AppError();
      var { ahoraEnArgentina } = require_reloj();
      var { esTexto, esTextoValido, diasEntre, sumarDias: sumarDias2, aEntero, aMonto, sumarMontos } = require_validaciones();
      var {
        ESTADOS_SOLICITUD,
        ESTADOS_PROPUESTA,
        DINERO_MAXIMO,
        ACTIVIDADES_LARGO_MAXIMO,
        ALOJAMIENTO_LARGO_MAXIMO,
        COMENTARIO_LARGO_MAXIMO
      } = require_reglas();
      var COSTOS = [
        { campo: "costo_vuelo", nombre: "los vuelos" },
        { campo: "costo_alojamiento", nombre: "el alojamiento" },
        { campo: "costo_actividades", nombre: "las actividades" }
      ];
      function cantidadDeDias(solicitud) {
        return diasEntre(solicitud.fecha_salida, solicitud.fecha_regreso) + 1;
      }
      function validarPropuesta(datos, solicitud) {
        for (const { campo: campo2, nombre } of COSTOS) {
          if (aMonto(datos[campo2], 0, DINERO_MAXIMO) === null) {
            return `El costo de ${nombre} tiene que ser un monto de $0 o más, con hasta 2 decimales.`;
          }
        }
        const total = sumarMontos(COSTOS.map(({ campo: campo2 }) => aMonto(datos[campo2], 0, DINERO_MAXIMO)));
        if (total > DINERO_MAXIMO) return "El total es más grande de lo que se puede guardar.";
        const maximoDias = cantidadDeDias(solicitud);
        if (!Array.isArray(datos.dias) || datos.dias.length === 0 || datos.dias.length > maximoDias) {
          return `El itinerario tiene que tener entre 1 y ${maximoDias} días.`;
        }
        const vistos = /* @__PURE__ */ new Set();
        for (const dia of datos.dias) {
          const numero = dia && typeof dia === "object" ? aEntero(dia.numero_dia, 1, maximoDias) : null;
          if (numero === null) return `Cada día tiene que tener un número entre 1 y ${maximoDias}.`;
          if (vistos.has(numero)) return `El día ${numero} está repetido.`;
          vistos.add(numero);
          if (!esTextoValido(dia.actividades, ACTIVIDADES_LARGO_MAXIMO)) {
            return `Completá las actividades del día ${numero} (hasta ${ACTIVIDADES_LARGO_MAXIMO} caracteres).`;
          }
          const hayAlojamiento = dia.alojamiento !== void 0 && dia.alojamiento !== null && dia.alojamiento !== "";
          if (hayAlojamiento && !esTextoValido(dia.alojamiento, ALOJAMIENTO_LARGO_MAXIMO)) {
            return `El alojamiento del día ${numero} puede tener hasta ${ALOJAMIENTO_LARGO_MAXIMO} caracteres.`;
          }
        }
        return null;
      }
      function normalizarPropuesta(datos, solicitud) {
        const costos = {};
        for (const { campo: campo2 } of COSTOS) costos[campo2] = aMonto(datos[campo2], 0, DINERO_MAXIMO);
        const dias = datos.dias.map((dia) => {
          const numero = aEntero(dia.numero_dia, 1, cantidadDeDias(solicitud));
          return {
            numero_dia: numero,
            fecha: sumarDias2(solicitud.fecha_salida, numero - 1),
            actividades: dia.actividades.trim(),
            alojamiento: esTexto(dia.alojamiento) && dia.alojamiento.trim() !== "" ? dia.alojamiento.trim() : null
          };
        }).sort((a, b) => a.numero_dia - b.numero_dia);
        return {
          ...costos,
          total: sumarMontos(Object.values(costos)),
          generada_con_ia: datos.generada_con_ia === true,
          dias
        };
      }
      function crearPropuestasService({ solicitudesRepo, propuestasRepo, reloj, ia }) {
        async function buscarSolicitud(idSolicitud) {
          const solicitud = await solicitudesRepo.buscarPorId(idSolicitud);
          if (!solicitud) throw AppError.noEncontrado("No existe esa solicitud.");
          return solicitud;
        }
        async function buscarPropuesta(idPropuesta) {
          const propuesta = await propuestasRepo.buscarPorId(idPropuesta);
          if (!propuesta) throw AppError.noEncontrado("No existe esa propuesta.");
          return propuesta;
        }
        function verificarQueSePuedePreparar(solicitud) {
          if (solicitud.estado === ESTADOS_SOLICITUD.ENVIADA) {
            throw AppError.conflicto("Ya hay una propuesta enviada: hay que esperar la respuesta del cliente.");
          }
          if (solicitud.estado === ESTADOS_SOLICITUD.ACEPTADA) {
            throw AppError.conflicto("El cliente ya aceptó una propuesta para esta solicitud.");
          }
        }
        function verificarBorrador(propuesta, accion) {
          if (propuesta.estado !== ESTADOS_PROPUESTA.BORRADOR) {
            throw AppError.conflicto(`Solo se puede ${accion} una propuesta que todavía no se envió.`);
          }
        }
        function conAviso(propuesta, solicitud) {
          return { ...propuesta, supera_presupuesto: propuesta.total > solicitud.presupuesto };
        }
        async function crearBorrador(asesor, idSolicitud, datos = {}) {
          const solicitud = await buscarSolicitud(idSolicitud);
          verificarQueSePuedePreparar(solicitud);
          const anteriores = await propuestasRepo.listarPorSolicitud(idSolicitud);
          if (anteriores.some((propuesta2) => propuesta2.estado === ESTADOS_PROPUESTA.BORRADOR)) {
            throw AppError.conflicto("Ya hay un borrador para esta solicitud: editalo en vez de crear otro.");
          }
          const error = validarPropuesta(datos, solicitud);
          if (error) throw AppError.datosInvalidos(error);
          const version = anteriores.reduce((mayor, propuesta2) => Math.max(mayor, propuesta2.version), 0) + 1;
          const propuesta = await propuestasRepo.crearBorrador({
            idSolicitud,
            idAsesor: asesor.id,
            version,
            ...normalizarPropuesta(datos, solicitud),
            estadoSolicitud: ESTADOS_SOLICITUD.EN_PREPARACION
          });
          return conAviso(propuesta, solicitud);
        }
        async function editarBorrador(asesor, idPropuesta, datos = {}) {
          const propuesta = await buscarPropuesta(idPropuesta);
          verificarBorrador(propuesta, "editar");
          const solicitud = await buscarSolicitud(propuesta.id_solicitud);
          const error = validarPropuesta(datos, solicitud);
          if (error) throw AppError.datosInvalidos(error);
          const actualizada = await propuestasRepo.actualizarBorrador(idPropuesta, normalizarPropuesta(datos, solicitud));
          return conAviso(actualizada, solicitud);
        }
        async function eliminarBorrador(asesor, idPropuesta) {
          const propuesta = await buscarPropuesta(idPropuesta);
          verificarBorrador(propuesta, "eliminar");
          const otras = (await propuestasRepo.listarPorSolicitud(propuesta.id_solicitud)).filter((p) => p.id !== propuesta.id);
          await propuestasRepo.eliminarBorrador(idPropuesta, {
            idSolicitud: propuesta.id_solicitud,
            // Si era la única propuesta, la solicitud vuelve a estar "nueva".
            estadoSolicitud: otras.length > 0 ? ESTADOS_SOLICITUD.EN_PREPARACION : ESTADOS_SOLICITUD.NUEVA
          });
        }
        async function enviar(asesor, idPropuesta) {
          const propuesta = await buscarPropuesta(idPropuesta);
          verificarBorrador(propuesta, "enviar");
          const solicitud = await buscarSolicitud(propuesta.id_solicitud);
          const enviada = await propuestasRepo.cambiarEstado(idPropuesta, {
            estadoAnterior: ESTADOS_PROPUESTA.BORRADOR,
            estado: ESTADOS_PROPUESTA.ENVIADA,
            fechaEnvio: ahoraEnArgentina(reloj),
            idSolicitud: solicitud.id,
            estadoSolicitud: ESTADOS_SOLICITUD.ENVIADA
          });
          return conAviso(enviada, solicitud);
        }
        async function buscarPropuestaParaResponder(cliente, idPropuesta) {
          const propuesta = await buscarPropuesta(idPropuesta);
          const solicitud = await buscarSolicitud(propuesta.id_solicitud);
          if (solicitud.id_cliente !== cliente.id) throw AppError.sinPermiso("Esa propuesta es de otro cliente.");
          if (propuesta.estado === ESTADOS_PROPUESTA.BORRADOR) throw AppError.noEncontrado("No existe esa propuesta.");
          if (propuesta.estado !== ESTADOS_PROPUESTA.ENVIADA) {
            throw AppError.conflicto("Esta propuesta ya fue respondida.");
          }
          return { propuesta, solicitud };
        }
        async function aceptar(cliente, idPropuesta) {
          const { solicitud } = await buscarPropuestaParaResponder(cliente, idPropuesta);
          const aceptada = await propuestasRepo.cambiarEstado(idPropuesta, {
            estadoAnterior: ESTADOS_PROPUESTA.ENVIADA,
            estado: ESTADOS_PROPUESTA.ACEPTADA,
            idSolicitud: solicitud.id,
            estadoSolicitud: ESTADOS_SOLICITUD.ACEPTADA
          });
          return conAviso(aceptada, solicitud);
        }
        async function pedirCambios(cliente, idPropuesta, datos = {}) {
          const { solicitud } = await buscarPropuestaParaResponder(cliente, idPropuesta);
          if (!esTextoValido(datos.comentario, COMENTARIO_LARGO_MAXIMO)) {
            throw AppError.datosInvalidos(`Contale al asesor qué querés cambiar (hasta ${COMENTARIO_LARGO_MAXIMO} caracteres).`);
          }
          const conCambios = await propuestasRepo.cambiarEstado(idPropuesta, {
            estadoAnterior: ESTADOS_PROPUESTA.ENVIADA,
            estado: ESTADOS_PROPUESTA.CAMBIOS_PEDIDOS,
            comentario: datos.comentario.trim(),
            idSolicitud: solicitud.id,
            estadoSolicitud: ESTADOS_SOLICITUD.EN_PREPARACION
          });
          return conAviso(conCambios, solicitud);
        }
        async function generarBorradorConIA(asesor, idSolicitud) {
          const solicitud = await buscarSolicitud(idSolicitud);
          verificarQueSePuedePreparar(solicitud);
          const anteriores = await propuestasRepo.listarPorSolicitud(idSolicitud);
          const ultimoComentario = anteriores.map((propuesta) => propuesta.comentario_cliente).filter(Boolean).pop() || "";
          const dias = await ia.sugerirItinerario({
            destino: solicitud.destino,
            preferencias: solicitud.preferencias,
            pasajeros: solicitud.pasajeros,
            cantidadDias: cantidadDeDias(solicitud),
            comentarioCliente: ultimoComentario
          });
          return {
            generada_con_ia: true,
            dias: dias.map((dia) => ({ ...dia, fecha: sumarDias2(solicitud.fecha_salida, dia.numero_dia - 1) }))
          };
        }
        return { crearBorrador, editarBorrador, eliminarBorrador, enviar, aceptar, pedirCambios, generarBorradorConIA };
      }
      module.exports = { crearPropuestasService, validarPropuesta, cantidadDeDias };
    }
  });

  // src/services/ia.service.js
  var require_ia_service = __commonJS({
    "src/services/ia.service.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var AppError = require_AppError();
      var { esTexto } = require_validaciones();
      var { ACTIVIDADES_LARGO_MAXIMO, IA_TIEMPO_MAXIMO_MS, IA_MAX_TOKENS } = require_reglas();
      var URL_API = "https://api.anthropic.com/v1/messages";
      var VERSION_API = "2023-06-01";
      var MENCIONA_PRECIO = /(\$|u\$s|usd|ars|euros?|d[oó]lares?|pesos)\s*\d|\d\s*(\$|u\$s|usd|ars|euros?|d[oó]lares?|pesos)\b/i;
      function armarPrompt({ destino, preferencias, pasajeros, cantidadDias, comentarioCliente }) {
        return [
          "Sos un asistente de una agencia de viajes. Armá un borrador de itinerario que después revisa un asesor.",
          `Destino: ${destino}`,
          `Cantidad de días: ${cantidadDias}`,
          `Pasajeros: ${pasajeros}`,
          `Preferencias del cliente: ${preferencias || "sin preferencias"}`,
          comentarioCliente ? `En la versión anterior el cliente pidió estos cambios: ${comentarioCliente}` : "",
          "",
          "Reglas:",
          "- Proponé solo actividades para cada día. No escribas precios, costos ni montos de ningún tipo.",
          "- No inventes reservas ni confirmaciones.",
          "- Escribí en español, de forma breve (una o dos oraciones por día).",
          `- Respondé únicamente con JSON, sin texto antes ni después, con esta forma exacta:`,
          '{"dias":[{"numero_dia":1,"actividades":"..."}]}',
          `- Tiene que haber exactamente ${cantidadDias} días, numerados del 1 al ${cantidadDias}.`
        ].filter((linea) => linea !== "").join("\n");
      }
      async function llamarAPIDeClaude({ clave, modelo, prompt, tiempoMaximoMs }) {
        const controlador = new AbortController();
        const temporizador = setTimeout(() => controlador.abort(), tiempoMaximoMs);
        try {
          const respuesta = await fetch(URL_API, {
            method: "POST",
            headers: {
              "x-api-key": clave,
              "anthropic-version": VERSION_API,
              "content-type": "application/json"
            },
            body: JSON.stringify({
              model: modelo,
              max_tokens: IA_MAX_TOKENS,
              messages: [{ role: "user", content: prompt }]
            }),
            signal: controlador.signal
          });
          if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);
          const datos = await respuesta.json();
          return (datos.content || []).filter((bloque) => bloque.type === "text").map((bloque) => bloque.text).join("");
        } finally {
          clearTimeout(temporizador);
        }
      }
      function sacarFrasesConPrecios(texto) {
        return texto.split(/(?<=[.!?])\s+/).filter((frase) => !MENCIONA_PRECIO.test(frase)).join(" ").trim();
      }
      function interpretarRespuesta(texto, cantidadDias) {
        const inicio = esTexto(texto) ? texto.indexOf("{") : -1;
        const fin = esTexto(texto) ? texto.lastIndexOf("}") : -1;
        if (inicio === -1 || fin <= inicio) throw new Error("La respuesta no trae JSON");
        const datos = JSON.parse(texto.slice(inicio, fin + 1));
        if (!datos || !Array.isArray(datos.dias)) throw new Error('El JSON no trae la lista "dias"');
        const actividadesPorDia = /* @__PURE__ */ new Map();
        for (const dia of datos.dias) {
          const numero = dia ? dia.numero_dia : void 0;
          const valido = Number.isInteger(numero) && numero >= 1 && numero <= cantidadDias && esTexto(dia.actividades);
          if (!valido || actividadesPorDia.has(numero)) continue;
          const limpio = sacarFrasesConPrecios(dia.actividades).slice(0, ACTIVIDADES_LARGO_MAXIMO);
          actividadesPorDia.set(numero, limpio);
        }
        if (actividadesPorDia.size === 0) throw new Error("Ningún día de la respuesta sirve");
        return Array.from({ length: cantidadDias }, (_, i) => ({
          numero_dia: i + 1,
          actividades: actividadesPorDia.get(i + 1) || "",
          alojamiento: ""
        }));
      }
      function crearIAService({ clave, modelo, llamarModelo = llamarAPIDeClaude, tiempoMaximoMs = IA_TIEMPO_MAXIMO_MS }) {
        async function sugerirItinerario(datosDelViaje) {
          if (!clave) {
            throw new AppError(503, "IA_NO_DISPONIBLE", "La IA no está configurada. Podés armar el itinerario a mano.");
          }
          try {
            const texto = await llamarModelo({ clave, modelo, prompt: armarPrompt(datosDelViaje), tiempoMaximoMs });
            return interpretarRespuesta(texto, datosDelViaje.cantidadDias);
          } catch (error) {
            console.error(`[IA] No se pudo generar el borrador: ${error.message}`);
            throw new AppError(503, "IA_NO_DISPONIBLE", "La IA no pudo armar el borrador. Podés armar el itinerario a mano.");
          }
        }
        return { sugerirItinerario };
      }
      module.exports = { crearIAService, armarPrompt, interpretarRespuesta };
    }
  });

  // src/controllers/leerId.js
  var require_leerId = __commonJS({
    "src/controllers/leerId.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var AppError = require_AppError();
      var { aId } = require_validaciones();
      function leerId(valor) {
        const id = aId(valor);
        if (id === null) throw AppError.datosInvalidos("El id tiene que ser un número entero positivo.");
        return id;
      }
      module.exports = { leerId };
    }
  });

  // tests/dobles/repositoriosEnMemoria.js
  var require_repositoriosEnMemoria = __commonJS({
    "tests/dobles/repositoriosEnMemoria.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var AppError = require_AppError();
      function crearRepositoriosEnMemoria(estadoGuardado = null) {
        let tablas = { usuarios: [], solicitudes: [], propuestas: [], dias: [] };
        const siguienteId = { usuarios: 1, solicitudes: 1, propuestas: 1 };
        let reloj = 0;
        if (estadoGuardado) {
          tablas = structuredClone(estadoGuardado.tablas);
          Object.assign(siguienteId, estadoGuardado.siguienteId);
          reloj = estadoGuardado.reloj;
        }
        const exportarEstado = () => structuredClone({ tablas, siguienteId, reloj });
        const copia = (objeto) => structuredClone(objeto);
        const contiene = (texto, buscado) => texto.toLowerCase().includes(buscado.toLowerCase());
        const usuariosRepo = {
          async buscarPorId(id) {
            const usuario = tablas.usuarios.find((u) => u.id === id);
            return usuario ? copia(usuario) : null;
          },
          async buscarPorEmail(email) {
            const usuario = tablas.usuarios.find((u) => u.email === email);
            return usuario ? copia(usuario) : null;
          },
          async crear({ nombre, email, contrasenaHash, telefono, rol, agencia }) {
            if (tablas.usuarios.some((u) => u.email === email)) {
              throw new AppError(409, "EMAIL_EN_USO", "Ya hay una cuenta con ese email.");
            }
            const usuario = { id: siguienteId.usuarios++, nombre, email, contrasena_hash: contrasenaHash, telefono, rol, agencia };
            tablas.usuarios.push(usuario);
            return copia(usuario);
          }
        };
        function conCliente(solicitud) {
          const cliente = tablas.usuarios.find((u) => u.id === solicitud.id_cliente);
          const { orden, ...resto } = solicitud;
          return copia({ ...resto, cliente_nombre: cliente.nombre, cliente_email: cliente.email });
        }
        const solicitudesRepo = {
          async buscarPorId(id) {
            const solicitud = tablas.solicitudes.find((s) => s.id === id);
            return solicitud ? conCliente(solicitud) : null;
          },
          async crear({ idCliente, ...datos }) {
            const solicitud = { id: siguienteId.solicitudes++, id_cliente: idCliente, ...datos, estado: "nueva", orden: reloj++ };
            tablas.solicitudes.push(solicitud);
            return conCliente(solicitud);
          },
          async listar({ idCliente, estado, destino, cliente, desde, hasta, limite, offset }) {
            const filtradas = tablas.solicitudes.filter((s) => idCliente === void 0 || s.id_cliente === idCliente).filter((s) => !estado || s.estado === estado).filter((s) => !destino || contiene(s.destino, destino)).filter((s) => {
              if (!cliente) return true;
              const u = tablas.usuarios.find((usuario) => usuario.id === s.id_cliente);
              return contiene(u.nombre, cliente) || contiene(u.email, cliente);
            }).filter((s) => !desde || s.fecha_salida >= desde).filter((s) => !hasta || s.fecha_salida <= hasta).sort((a, b) => b.orden - a.orden || b.id - a.id);
            return { filas: filtradas.slice(offset, offset + limite).map(conCliente), total: filtradas.length };
          },
          async listarPorCliente(idCliente) {
            return tablas.solicitudes.filter((s) => s.id_cliente === idCliente).sort((a, b) => b.orden - a.orden || b.id - a.id).map((s) => ({
              ...conCliente(s),
              cantidad_propuestas: tablas.propuestas.filter((p) => p.id_solicitud === s.id).length
            }));
          }
        };
        function conDias(propuesta) {
          const dias = tablas.dias.filter((d) => d.id_propuesta === propuesta.id).sort((a, b) => a.numero_dia - b.numero_dia).map(({ numero_dia, fecha: fecha2, actividades, alojamiento }) => ({ numero_dia, fecha: fecha2, actividades, alojamiento }));
          return copia({ ...propuesta, dias });
        }
        function guardarDias(idPropuesta, dias) {
          tablas.dias = tablas.dias.filter((d) => d.id_propuesta !== idPropuesta);
          for (const dia of dias) tablas.dias.push({ id_propuesta: idPropuesta, ...dia });
        }
        function cambiarEstadoSolicitud(idSolicitud, estado) {
          tablas.solicitudes.find((s) => s.id === idSolicitud).estado = estado;
        }
        function buscar(id) {
          return tablas.propuestas.find((p) => p.id === id);
        }
        const propuestasRepo = {
          async buscarPorId(id) {
            const propuesta = buscar(id);
            return propuesta ? conDias(propuesta) : null;
          },
          async listarPorSolicitud(idSolicitud) {
            return tablas.propuestas.filter((p) => p.id_solicitud === idSolicitud).sort((a, b) => a.version - b.version).map(conDias);
          },
          async crearBorrador({ idSolicitud, idAsesor, version, dias, estadoSolicitud, ...costos }) {
            if (tablas.propuestas.some((p) => p.id_solicitud === idSolicitud && p.version === version)) {
              throw AppError.conflicto("Otro asesor guardó una propuesta al mismo tiempo. Recargá y probá de nuevo.");
            }
            const propuesta = {
              id: siguienteId.propuestas++,
              id_solicitud: idSolicitud,
              id_asesor: idAsesor,
              version,
              ...costos,
              estado: "borrador",
              comentario_cliente: null,
              fecha_envio: null
            };
            tablas.propuestas.push(propuesta);
            guardarDias(propuesta.id, dias);
            cambiarEstadoSolicitud(idSolicitud, estadoSolicitud);
            return conDias(propuesta);
          },
          async actualizarBorrador(id, { dias, ...costos }) {
            const propuesta = buscar(id);
            if (!propuesta || propuesta.estado !== "borrador") throw AppError.conflicto("La propuesta ya no es un borrador.");
            Object.assign(propuesta, costos);
            guardarDias(id, dias);
            return conDias(propuesta);
          },
          async eliminarBorrador(id, { idSolicitud, estadoSolicitud }) {
            const propuesta = buscar(id);
            if (!propuesta || propuesta.estado !== "borrador") throw AppError.conflicto("La propuesta ya no es un borrador.");
            tablas.propuestas = tablas.propuestas.filter((p) => p.id !== id);
            tablas.dias = tablas.dias.filter((d) => d.id_propuesta !== id);
            cambiarEstadoSolicitud(idSolicitud, estadoSolicitud);
          },
          async cambiarEstado(id, { estadoAnterior, estado, fechaEnvio = null, comentario = null, idSolicitud, estadoSolicitud }) {
            const propuesta = buscar(id);
            if (!propuesta || propuesta.estado !== estadoAnterior) {
              throw AppError.conflicto("La propuesta cambió mientras tanto. Recargá la página.");
            }
            propuesta.estado = estado;
            if (fechaEnvio) propuesta.fecha_envio = fechaEnvio;
            if (comentario) propuesta.comentario_cliente = comentario;
            cambiarEstadoSolicitud(idSolicitud, estadoSolicitud);
            return conDias(propuesta);
          }
        };
        return { usuariosRepo, solicitudesRepo, propuestasRepo, tablas, exportarEstado };
      }
      module.exports = { crearRepositoriosEnMemoria };
    }
  });

  // demo/fuente/servidor-en-el-navegador.js
  var require_servidor_en_el_navegador = __commonJS({
    "demo/fuente/servidor-en-el-navegador.js"(exports, module) {
      init_define_DATOS_DE_EJEMPLO();
      var AppError = require_AppError();
      var { ROLES } = require_reglas();
      var { crearAuthService } = require_auth_service();
      var { crearSolicitudesService } = require_solicitudes_service();
      var { crearPropuestasService } = require_propuestas_service();
      var { crearIAService } = require_ia_service();
      var { crearRelojDelSistema } = require_reloj();
      var { leerId } = require_leerId();
      var { crearRepositoriosEnMemoria } = require_repositoriosEnMemoria();
      var CLAVE_DATOS = "organizador_viajes_demo_datos";
      var CLAVE_SECRETO = "organizador_viajes_demo_secreto";
      var SESION = "sesion";
      function leerGuardado() {
        try {
          const texto = localStorage.getItem(CLAVE_DATOS);
          return texto ? JSON.parse(texto) : null;
        } catch {
          return null;
        }
      }
      function guardar(estado) {
        try {
          localStorage.setItem(CLAVE_DATOS, JSON.stringify(estado));
        } catch {
        }
      }
      function leerSecreto() {
        try {
          let secreto = localStorage.getItem(CLAVE_SECRETO);
          if (!secreto) {
            const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
            secreto = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
            localStorage.setItem(CLAVE_SECRETO, secreto);
          }
          return secreto;
        } catch {
          return "demo-sin-almacenamiento";
        }
      }
      async function cargarDatosDeEjemplo({ usuariosRepo, solicitudesRepo }) {
        const ids = {};
        for (const usuario of define_DATOS_DE_EJEMPLO_default.usuarios) {
          ids[usuario.email] = (await usuariosRepo.crear(usuario)).id;
        }
        for (const { email, ...solicitud } of define_DATOS_DE_EJEMPLO_default.solicitudes) {
          await solicitudesRepo.crear({ idCliente: ids[email], ...solicitud });
        }
      }
      async function iaSimulada({ prompt }) {
        const cantidad = Number(/Cantidad de días: (\d+)/.exec(prompt)[1]);
        const destino = (/Destino: (.+)/.exec(prompt) || [])[1] || "destino";
        const ideas = [
          `Llegada a ${destino}, check-in y paseo por el centro.`,
          "Excursión de día completo a los alrededores.",
          "Mañana libre y visita a un mirador al atardecer.",
          "Actividad al aire libre según las preferencias del grupo."
        ];
        const dias = Array.from({ length: cantidad }, (_, i) => ({
          numero_dia: i + 1,
          actividades: i === cantidad - 1 && cantidad > 1 ? "Desayuno tranquilo y regreso." : ideas[i % ideas.length]
        }));
        return JSON.stringify({ dias });
      }
      var preparado = null;
      function preparar() {
        if (!preparado) {
          preparado = (async () => {
            const guardado = leerGuardado();
            const repos = crearRepositoriosEnMemoria(guardado);
            if (!guardado) {
              await cargarDatosDeEjemplo(repos);
              guardar(repos.exportarEstado());
            }
            const reloj = crearRelojDelSistema();
            const ia = crearIAService({ clave: "demo", llamarModelo: iaSimulada });
            const { usuariosRepo, solicitudesRepo, propuestasRepo } = repos;
            return {
              repos,
              auth: crearAuthService({ usuariosRepo, jwtSecreto: leerSecreto() }),
              solicitudes: crearSolicitudesService({ solicitudesRepo, propuestasRepo, usuariosRepo, reloj }),
              propuestas: crearPropuestasService({ solicitudesRepo, propuestasRepo, reloj, ia })
            };
          })();
        }
        return preparado;
      }
      var RUTAS = [
        ["GET", "/salud", null, async () => [200, { estado: "ok" }]],
        ["POST", "/auth/registro", null, async (s, p) => [201, await s.auth.registrar(p.cuerpo)]],
        ["POST", "/auth/login", null, async (s, p) => [200, await s.auth.iniciarSesion(p.cuerpo)]],
        ["GET", "/auth/yo", SESION, async (s, p) => [200, { usuario: await s.auth.obtenerPerfil(p.usuario.id) }]],
        ["POST", "/solicitudes", ROLES.CLIENTE, async (s, p) => [201, {
          solicitud: await s.solicitudes.crear(p.usuario, p.cuerpo),
          mensaje: "Solicitud enviada. Un asesor la va a revisar y te va a mandar la propuesta."
        }]],
        ["GET", "/solicitudes", SESION, async (s, p) => [200, await s.solicitudes.listar(p.usuario, p.consulta)]],
        ["GET", "/solicitudes/:id", SESION, async (s, p) => [200, await s.solicitudes.obtenerDetalle(p.usuario, leerId(p.id))]],
        ["GET", "/clientes/:id/historial", ROLES.ASESOR, async (s, p) => [200, await s.solicitudes.historialDelCliente(p.usuario, leerId(p.id))]],
        ["POST", "/solicitudes/:id/propuestas", ROLES.ASESOR, async (s, p) => [201, { propuesta: await s.propuestas.crearBorrador(p.usuario, leerId(p.id), p.cuerpo) }]],
        ["POST", "/solicitudes/:id/borrador-ia", ROLES.ASESOR, async (s, p) => [200, await s.propuestas.generarBorradorConIA(p.usuario, leerId(p.id))]],
        ["PUT", "/propuestas/:id", ROLES.ASESOR, async (s, p) => [200, { propuesta: await s.propuestas.editarBorrador(p.usuario, leerId(p.id), p.cuerpo) }]],
        ["DELETE", "/propuestas/:id", ROLES.ASESOR, async (s, p) => {
          await s.propuestas.eliminarBorrador(p.usuario, leerId(p.id));
          return [204, null];
        }],
        ["POST", "/propuestas/:id/enviar", ROLES.ASESOR, async (s, p) => [200, { propuesta: await s.propuestas.enviar(p.usuario, leerId(p.id)) }]],
        ["POST", "/propuestas/:id/aceptar", ROLES.CLIENTE, async (s, p) => [200, { propuesta: await s.propuestas.aceptar(p.usuario, leerId(p.id)) }]],
        ["POST", "/propuestas/:id/pedir-cambios", ROLES.CLIENTE, async (s, p) => [200, { propuesta: await s.propuestas.pedirCambios(p.usuario, leerId(p.id), p.cuerpo) }]]
      ];
      function coincide(patron, camino) {
        const partesPatron = patron.split("/");
        const partesCamino = camino.split("/");
        if (partesPatron.length !== partesCamino.length) return null;
        const parametros = {};
        for (let i = 0; i < partesPatron.length; i++) {
          if (partesPatron[i].startsWith(":")) parametros[partesPatron[i].slice(1)] = decodeURIComponent(partesCamino[i]);
          else if (partesPatron[i] !== partesCamino[i]) return null;
        }
        return parametros;
      }
      function revisarPermiso(servicios, quien, token) {
        if (!quien) return null;
        if (!token) throw AppError.noAutenticado();
        const usuario = servicios.auth.verificarToken(token);
        if (quien !== SESION && usuario.rol !== quien) throw AppError.sinPermiso(`Esta acción es solo para el rol ${quien}.`);
        return usuario;
      }
      var comoJSON = (valor) => valor === void 0 || valor === null ? valor : JSON.parse(JSON.stringify(valor));
      async function atender({ metodo, ruta, cuerpo, token }) {
        const servicios = await preparar();
        const url = new URL(ruta, "http://demo.local");
        try {
          for (const [metodoRuta, patron, quien, accion] of RUTAS) {
            if (metodoRuta !== metodo) continue;
            const parametros = coincide(patron, url.pathname);
            if (!parametros) continue;
            const usuario = revisarPermiso(servicios, quien, token);
            const [status, datos] = await accion(servicios, {
              usuario,
              id: parametros.id,
              cuerpo: cuerpo === void 0 ? {} : comoJSON(cuerpo),
              consulta: Object.fromEntries(url.searchParams)
            });
            return { status, datos: comoJSON(datos) };
          }
          return { status: 404, datos: { error: { codigo: "RUTA_NO_ENCONTRADA", mensaje: `No existe ${metodo} ${url.pathname}` } } };
        } catch (error) {
          if (error instanceof AppError) {
            return { status: error.status, datos: { error: { codigo: error.codigo, mensaje: error.message } } };
          }
          console.error(error);
          return {
            status: 500,
            datos: { error: { codigo: "ERROR_INTERNO", mensaje: "Ocurrió un error inesperado. Si sigue pasando, avisale a la agencia." } }
          };
        } finally {
          if (metodo !== "GET") guardar(servicios.repos.exportarEstado());
        }
      }
      function reiniciar() {
        try {
          localStorage.removeItem(CLAVE_DATOS);
        } catch {
        }
      }
      module.exports = { atender, reiniciar };
    }
  });

  // public/js/app.js
  init_define_DATOS_DE_EJEMPLO();

  // demo/fuente/api-local.js
  init_define_DATOS_DE_EJEMPLO();

  // public/js/sesion.js
  init_define_DATOS_DE_EJEMPLO();
  var CLAVE = "organizador_viajes_sesion";
  function guardarSesion(sesion) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(sesion));
    } catch {
    }
  }
  function leerSesion() {
    try {
      const texto = localStorage.getItem(CLAVE);
      return texto ? JSON.parse(texto) : null;
    } catch {
      return null;
    }
  }
  function cerrarSesion() {
    try {
      localStorage.removeItem(CLAVE);
    } catch {
    }
  }

  // public/js/api.js
  init_define_DATOS_DE_EJEMPLO();
  var ErrorApi = class extends Error {
    constructor(mensaje, status, codigo) {
      super(mensaje);
      this.status = status;
      this.codigo = codigo;
    }
  };
  function armarConsulta(parametros) {
    const consulta = new URLSearchParams();
    for (const [clave, valor] of Object.entries(parametros)) {
      if (valor !== void 0 && valor !== null && valor !== "") consulta.set(clave, valor);
    }
    const texto = consulta.toString();
    return texto ? `?${texto}` : "";
  }

  // demo/fuente/api-local.js
  var import_servidor_en_el_navegador = __toESM(require_servidor_en_el_navegador());
  var DEMORA_MS = 150;
  var esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));
  async function pedir(metodo, ruta, cuerpo) {
    const sesion = leerSesion();
    await esperar(DEMORA_MS);
    const { status, datos } = await import_servidor_en_el_navegador.default.atender({ metodo, ruta, cuerpo, token: sesion ? sesion.token : null });
    if (status === 204) return null;
    if (status >= 400) {
      if (status === 401 && sesion) {
        cerrarSesion();
        window.dispatchEvent(new CustomEvent("sesion-vencida"));
      }
      throw new ErrorApi(datos.error.mensaje, status, datos.error.codigo);
    }
    return datos;
  }
  var botonReiniciar = document.getElementById("reiniciar-demo");
  if (botonReiniciar) {
    const textoOriginal = botonReiniciar.textContent;
    let confirmando = false;
    botonReiniciar.addEventListener("click", () => {
      if (!confirmando) {
        confirmando = true;
        botonReiniciar.textContent = "¿Seguro? Tocá de nuevo";
        setTimeout(() => {
          confirmando = false;
          botonReiniciar.textContent = textoOriginal;
        }, 4e3);
        return;
      }
      import_servidor_en_el_navegador.default.reiniciar();
      cerrarSesion();
      window.location.reload();
    });
  }

  // public/js/vistaAcceso.js
  init_define_DATOS_DE_EJEMPLO();

  // public/js/ui.js
  init_define_DATOS_DE_EJEMPLO();
  function el(etiqueta, opciones = {}, ...hijos) {
    const nodo = document.createElement(etiqueta);
    for (const [clave, valor] of Object.entries(opciones)) {
      if (valor === void 0 || valor === null || valor === false) continue;
      if (clave === "clase") nodo.className = valor;
      else if (clave === "texto") nodo.textContent = valor;
      else if (/^al[A-Z]/.test(clave)) nodo.addEventListener(clave.slice(2).toLowerCase(), valor);
      else if (clave === "valor") nodo.value = valor;
      else if (valor === true) nodo.setAttribute(clave, "");
      else nodo.setAttribute(clave, valor);
    }
    for (const hijo of hijos.flat()) {
      if (hijo !== null && hijo !== void 0 && hijo !== false) nodo.append(hijo);
    }
    return nodo;
  }
  var formatoPesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 });
  var pesos = (monto) => formatoPesos.format(Number(monto));
  function fecha(texto) {
    if (!texto) return "";
    const [anio, mes, dia] = texto.slice(0, 10).split("-");
    return `${dia}/${mes}/${anio}`;
  }
  function fechaHora(texto) {
    return texto ? `${fecha(texto)} ${texto.slice(11, 16)}` : "";
  }
  function hoyLocal() {
    const ahora = /* @__PURE__ */ new Date();
    const dosCifras = (n) => String(n).padStart(2, "0");
    return `${ahora.getFullYear()}-${dosCifras(ahora.getMonth() + 1)}-${dosCifras(ahora.getDate())}`;
  }
  var conMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
  function chipEstado(estado) {
    const clase = estado.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");
    return el("span", { clase: `chip chip-${clase}`, texto: conMayuscula(estado) });
  }
  function campo(etiqueta, control, ancho = false) {
    return el("label", { clase: ancho ? "campo campo-ancho" : "campo" }, el("span", { texto: etiqueta }), control);
  }
  function lista(dt, dd) {
    return el("div", {}, el("dt", { texto: dt }), el("dd", { texto: String(dd) }));
  }
  function mostrarMensaje(nodo, texto, tipo) {
    nodo.textContent = texto;
    nodo.className = `mensaje ${tipo || ""}`;
  }
  function mostrarCargando(contenedor, cantidad = 3) {
    contenedor.replaceChildren(...Array.from({ length: cantidad }, () => el("div", { clase: "esqueleto", "aria-hidden": "true" })));
    contenedor.setAttribute("aria-busy", "true");
  }
  function mostrarError(contenedor, mensaje, alReintentar) {
    contenedor.removeAttribute("aria-busy");
    contenedor.replaceChildren(
      el(
        "div",
        { clase: "estado-pantalla error", role: "alert" },
        el("p", { texto: mensaje }),
        alReintentar ? el("button", { type: "button", clase: "boton boton-chico", texto: "Reintentar", alClick: alReintentar }) : null
      )
    );
  }
  function mostrarVacio(contenedor, mensaje) {
    contenedor.removeAttribute("aria-busy");
    contenedor.replaceChildren(el("div", { clase: "estado-pantalla" }, el("p", { texto: mensaje })));
  }
  function mostrarContenido(contenedor, ...nodos) {
    contenedor.removeAttribute("aria-busy");
    contenedor.replaceChildren(...nodos.flat().filter((nodo) => nodo !== null && nodo !== void 0 && nodo !== false));
  }
  async function conBotonOcupado(boton, tarea) {
    const textoOriginal = boton.textContent;
    boton.disabled = true;
    boton.textContent = "Un momento...";
    try {
      return await tarea();
    } finally {
      boton.disabled = false;
      boton.textContent = textoOriginal;
    }
  }
  function paginador({ pagina, total_paginas: totalPaginas, total }, irA) {
    if (totalPaginas <= 1) return null;
    return el(
      "div",
      { clase: "paginador" },
      el("button", { type: "button", clase: "boton boton-secundario boton-chico", texto: "Anterior", disabled: pagina <= 1, alClick: () => irA(pagina - 1) }),
      el("span", { texto: `Página ${pagina} de ${totalPaginas} · ${total} en total` }),
      el("button", { type: "button", clase: "boton boton-secundario boton-chico", texto: "Siguiente", disabled: pagina >= totalPaginas, alClick: () => irA(pagina + 1) })
    );
  }
  function marcarSeleccionada(contenedor, id) {
    for (const tarjeta of contenedor.querySelectorAll(".tarjeta")) {
      tarjeta.setAttribute("aria-current", String(Number(tarjeta.dataset.id) === id));
    }
  }

  // public/js/vistaAcceso.js
  function mostrarAcceso(app2, { alIngresar, aviso }) {
    const mensaje = el("p", { clase: "mensaje", role: "status" });
    if (aviso) mostrarMensaje(mensaje, aviso, "error");
    const contenedorFormulario = el("div");
    const pestanaIngresar = el("button", { type: "button", clase: "pestana", role: "tab", "aria-selected": "true", texto: "Ingresar" });
    const pestanaRegistro = el("button", { type: "button", clase: "pestana", role: "tab", "aria-selected": "false", texto: "Crear cuenta" });
    function elegir(pestana) {
      const esIngreso = pestana === "ingresar";
      pestanaIngresar.setAttribute("aria-selected", String(esIngreso));
      pestanaRegistro.setAttribute("aria-selected", String(!esIngreso));
      mostrarMensaje(mensaje, "", "");
      contenedorFormulario.replaceChildren(esIngreso ? formularioIngreso() : formularioRegistro());
    }
    pestanaIngresar.addEventListener("click", () => elegir("ingresar"));
    pestanaRegistro.addEventListener("click", () => elegir("registro"));
    async function enviar(evento, ruta, armarDatos) {
      evento.preventDefault();
      const formulario = evento.currentTarget;
      await conBotonOcupado(formulario.querySelector('button[type="submit"]'), async () => {
        try {
          const sesion = await pedir("POST", ruta, armarDatos(new FormData(formulario)));
          guardarSesion(sesion);
          alIngresar(sesion.usuario);
        } catch (error) {
          mostrarMensaje(mensaje, error.message, "error");
        }
      });
    }
    function formularioIngreso() {
      return el(
        "form",
        { clase: "formulario", alSubmit: (e) => enviar(e, "/auth/login", (d) => Object.fromEntries(d)) },
        campo("Email", el("input", { name: "email", type: "email", autocomplete: "email", required: true }), true),
        campo("Contraseña", el("input", { name: "contrasena", type: "password", autocomplete: "current-password", required: true }), true),
        el("button", { type: "submit", clase: "boton", texto: "Ingresar" })
      );
    }
    function formularioRegistro() {
      const campoAgencia = campo("Agencia", el("input", { name: "agencia", maxlength: "100", placeholder: "Viajes del Sur" }), true);
      campoAgencia.hidden = true;
      const alCambiarRol = (evento) => {
        campoAgencia.hidden = evento.target.value !== "asesor";
      };
      const opcionRol = (valor, texto, marcada) => el(
        "label",
        { clase: "opcion-rol" },
        el("input", { type: "radio", name: "rol", value: valor, checked: marcada, alChange: alCambiarRol }),
        texto
      );
      return el(
        "form",
        { clase: "formulario", alSubmit: (e) => enviar(e, "/auth/registro", (d) => Object.fromEntries(d)) },
        campo("Nombre y apellido", el("input", { name: "nombre", maxlength: "100", autocomplete: "name", required: true }), true),
        campo("Email", el("input", { name: "email", type: "email", maxlength: "150", autocomplete: "email", required: true })),
        campo("Teléfono (opcional)", el("input", { name: "telefono", maxlength: "30", autocomplete: "tel" })),
        campo("Contraseña (mínimo 8 caracteres)", el("input", { name: "contrasena", type: "password", minlength: "8", maxlength: "72", autocomplete: "new-password", required: true }), true),
        el(
          "div",
          { clase: "campo campo-ancho" },
          el("span", { texto: "¿Cómo vas a usar la app?" }),
          el("div", { clase: "opciones-rol" }, opcionRol("cliente", "Quiero viajar", true), opcionRol("asesor", "Soy asesor de una agencia", false))
        ),
        campoAgencia,
        el("button", { type: "submit", clase: "boton", texto: "Crear cuenta" })
      );
    }
    app2.replaceChildren(
      el(
        "section",
        { clase: "acceso" },
        el(
          "div",
          { clase: "encabezado" },
          el("h1", {}, "¿A dónde querés ", el("em", { texto: "viajar?" })),
          el("p", { clase: "bajada", texto: "Contanos tu viaje y un asesor de la agencia te arma la propuesta, con ayuda de la IA y revisada por una persona." })
        ),
        el(
          "div",
          { clase: "vidrio" },
          el("div", { clase: "pestanas", role: "tablist" }, pestanaIngresar, pestanaRegistro),
          contenedorFormulario,
          mensaje,
          el("p", { clase: "usuarios-prueba", texto: "Usuarios de prueba: cliente@mail.com / cliente123 · asesora@agencia.com / asesor123" })
        )
      )
    );
    elegir("ingresar");
  }

  // public/js/vistaCliente.js
  init_define_DATOS_DE_EJEMPLO();

  // public/js/vistaPropuesta.js
  init_define_DATOS_DE_EJEMPLO();
  function tarjetaPropuesta(propuesta, presupuesto, ...accionesExtra) {
    return el(
      "article",
      { clase: "propuesta" },
      el(
        "div",
        { clase: "propuesta-cabecera" },
        el("h3", { texto: `Propuesta versión ${propuesta.version}` }),
        chipEstado(propuesta.estado)
      ),
      propuesta.fecha_envio ? el("p", { clase: "ayuda", texto: `Enviada el ${fechaHora(propuesta.fecha_envio)}` }) : null,
      propuesta.generada_con_ia ? el("p", { clase: "ayuda", texto: "El itinerario empezó como un borrador de la IA y lo revisó el asesor." }) : null,
      el(
        "table",
        { clase: "costos" },
        el(
          "tbody",
          {},
          filaCosto("Vuelos", propuesta.costo_vuelo),
          filaCosto("Alojamiento", propuesta.costo_alojamiento),
          filaCosto("Actividades", propuesta.costo_actividades),
          el("tr", { clase: "total" }, el("td", { texto: "Total" }), el("td", { texto: pesos(propuesta.total) }))
        )
      ),
      propuesta.supera_presupuesto ? el("p", { clase: "aviso", texto: `El total se pasa del presupuesto de ${pesos(presupuesto)}.` }) : null,
      el(
        "ol",
        { clase: "itinerario" },
        propuesta.dias.map(
          (dia) => el(
            "li",
            {},
            el("strong", { texto: `Día ${dia.numero_dia} · ${fecha(dia.fecha)}` }),
            el("span", { texto: dia.actividades }),
            dia.alojamiento ? el("p", { clase: "ayuda", texto: `Alojamiento: ${dia.alojamiento}` }) : null
          )
        )
      ),
      propuesta.comentario_cliente ? el("p", { clase: "comentario", texto: `Cambios que pidió el cliente: ${propuesta.comentario_cliente}` }) : null,
      ...accionesExtra
    );
  }
  function filaCosto(nombre, monto) {
    return el("tr", {}, el("td", { texto: nombre }), el("td", { texto: pesos(monto) }));
  }

  // public/js/vistaCliente.js
  function mostrarCliente(app2, usuario) {
    const mensajeFormulario = el("p", { clase: "mensaje", role: "status" });
    const contenedorLista = el("div");
    const panelDetalle = el("section", { clase: "vidrio detalle", "aria-live": "polite", hidden: true });
    let paginaActual = 1;
    let idSeleccionada = null;
    const hoy = hoyLocal();
    const formulario = el(
      "form",
      { clase: "formulario", alSubmit: enviarSolicitud },
      campo("Destino", el("input", { name: "destino", maxlength: "100", placeholder: "Bariloche", required: true }), true),
      campo("Salida", el("input", { name: "fecha_salida", type: "date", min: hoy, required: true })),
      campo("Regreso", el("input", { name: "fecha_regreso", type: "date", min: hoy, required: true })),
      campo("Pasajeros", el("input", { name: "pasajeros", type: "number", min: "1", max: "50", step: "1", valor: "1", required: true })),
      campo("Presupuesto en pesos", el("input", { name: "presupuesto", type: "number", min: "1", max: "9999999999", step: "1", placeholder: "2500000", required: true })),
      campo("Preferencias", el("textarea", { name: "preferencias", rows: "3", maxlength: "2000", placeholder: "Nieve, actividades para chicos, hotel cerca del centro" }), true),
      el("button", { type: "submit", clase: "boton", texto: "Enviar solicitud" }),
      mensajeFormulario
    );
    async function enviarSolicitud(evento) {
      evento.preventDefault();
      const datos = Object.fromEntries(new FormData(formulario));
      if (datos.fecha_regreso <= datos.fecha_salida) {
        mostrarMensaje(mensajeFormulario, "La fecha de regreso tiene que ser posterior a la de salida.", "error");
        return;
      }
      await conBotonOcupado(formulario.querySelector("button"), async () => {
        try {
          const respuesta = await pedir("POST", "/solicitudes", datos);
          mostrarMensaje(mensajeFormulario, respuesta.mensaje, "ok");
          formulario.reset();
          await cargarLista(1);
          mostrarDetalle(respuesta.solicitud.id);
        } catch (error) {
          mostrarMensaje(mensajeFormulario, error.message, "error");
        }
      });
    }
    async function cargarLista(pagina = paginaActual) {
      paginaActual = pagina;
      mostrarCargando(contenedorLista);
      try {
        const resultado = await pedir("GET", `/solicitudes${armarConsulta({ pagina })}`);
        if (resultado.total === 0) {
          mostrarVacio(contenedorLista, "Todavía no pediste ningún viaje. Completá el formulario para empezar.");
          return;
        }
        mostrarContenido(
          contenedorLista,
          el("ul", { clase: "lista" }, resultado.datos.map((s) => el("li", {}, tarjetaSolicitud(s)))),
          paginador(resultado, cargarLista)
        );
      } catch (error) {
        mostrarError(contenedorLista, error.message, () => cargarLista(pagina));
      }
    }
    function tarjetaSolicitud(solicitud) {
      return el(
        "button",
        {
          type: "button",
          clase: "tarjeta",
          "data-id": String(solicitud.id),
          "aria-current": String(solicitud.id === idSeleccionada),
          alClick: () => mostrarDetalle(solicitud.id)
        },
        el("p", { clase: "tarjeta-titulo", texto: solicitud.destino }),
        chipEstado(solicitud.estado),
        el(
          "dl",
          { clase: "datos" },
          lista("Salida", fecha(solicitud.fecha_salida)),
          lista("Regreso", fecha(solicitud.fecha_regreso)),
          lista("Pasajeros", solicitud.pasajeros),
          lista("Presupuesto", pesos(solicitud.presupuesto))
        )
      );
    }
    async function mostrarDetalle(id) {
      idSeleccionada = id;
      marcarSeleccionada(contenedorLista, id);
      panelDetalle.hidden = false;
      mostrarCargando(panelDetalle, 2);
      panelDetalle.scrollIntoView({ behavior: "smooth", block: "start" });
      try {
        const solicitud = await pedir("GET", `/solicitudes/${id}`);
        const propuestas = [...solicitud.propuestas].reverse();
        mostrarContenido(
          panelDetalle,
          el("div", { clase: "propuesta-cabecera" }, el("h2", { texto: `Tu viaje a ${solicitud.destino}` }), chipEstado(solicitud.estado)),
          el(
            "dl",
            { clase: "resumen" },
            lista("Salida", fecha(solicitud.fecha_salida)),
            lista("Regreso", fecha(solicitud.fecha_regreso)),
            lista("Pasajeros", solicitud.pasajeros),
            lista("Presupuesto", pesos(solicitud.presupuesto))
          ),
          solicitud.preferencias ? el("p", { clase: "ayuda", texto: `Preferencias: ${solicitud.preferencias}` }) : null,
          propuestas.length === 0 ? el("div", { clase: "estado-pantalla" }, el("p", { texto: "El asesor todavía está preparando tu propuesta. Te va a aparecer acá cuando la envíe." })) : propuestas.map((p) => tarjetaPropuesta(p, solicitud.presupuesto, p.estado === "enviada" ? accionesDeRespuesta(p) : null))
        );
      } catch (error) {
        mostrarError(panelDetalle, error.message, () => mostrarDetalle(id));
      }
    }
    function accionesDeRespuesta(propuesta) {
      const mensaje = el("p", { clase: "mensaje", role: "status" });
      const comentario = el("textarea", { rows: "2", maxlength: "1000", placeholder: "Por ejemplo: un hotel más cerca del centro" });
      async function responder(boton, ruta, cuerpo) {
        await conBotonOcupado(boton, async () => {
          try {
            await pedir("POST", ruta, cuerpo);
            await Promise.all([cargarLista(), mostrarDetalle(idSeleccionada)]);
          } catch (error) {
            mostrarMensaje(mensaje, error.message, "error");
          }
        });
      }
      const botonAceptar = el("button", { type: "button", clase: "boton", texto: "Aceptar propuesta" });
      botonAceptar.addEventListener("click", () => responder(botonAceptar, `/propuestas/${propuesta.id}/aceptar`));
      const botonCambios = el("button", { type: "button", clase: "boton boton-secundario", texto: "Pedir cambios" });
      botonCambios.addEventListener("click", () => {
        if (comentario.value.trim() === "") {
          mostrarMensaje(mensaje, "Contale al asesor qué querés cambiar.", "error");
          comentario.focus();
          return;
        }
        responder(botonCambios, `/propuestas/${propuesta.id}/pedir-cambios`, { comentario: comentario.value });
      });
      return el(
        "div",
        { clase: "detalle" },
        campo("¿Querés cambiar algo? Contale al asesor", comentario, true),
        el("div", { clase: "acciones" }, botonAceptar, botonCambios),
        mensaje
      );
    }
    app2.replaceChildren(
      el(
        "div",
        { clase: "encabezado" },
        el("h1", {}, "Hola, ", el("em", { texto: usuario.nombre.split(" ")[0] })),
        el("p", { clase: "bajada", texto: "Contanos tu próximo viaje. Un asesor arma la propuesta y te la manda por acá." })
      ),
      el(
        "div",
        { clase: "dos-columnas" },
        el("section", { clase: "vidrio" }, el("h2", { texto: "Pedí tu viaje" }), formulario),
        el("section", { clase: "vidrio" }, el("h2", { texto: "Mis solicitudes" }), contenedorLista)
      ),
      panelDetalle
    );
    cargarLista(1);
  }

  // public/js/vistaAsesor.js
  init_define_DATOS_DE_EJEMPLO();
  var ESTADOS = ["nueva", "en preparación", "enviada", "aceptada"];
  var MS_POR_DIA = 24 * 60 * 60 * 1e3;
  var aUTC = (texto) => {
    const [anio, mes, dia] = texto.split("-").map(Number);
    return Date.UTC(anio, mes - 1, dia);
  };
  var sumarDias = (texto, cantidad) => new Date(aUTC(texto) + cantidad * MS_POR_DIA).toISOString().slice(0, 10);
  var diasDelViaje = (s) => Math.round((aUTC(s.fecha_regreso) - aUTC(s.fecha_salida)) / MS_POR_DIA) + 1;
  function mostrarAsesor(app2, usuario) {
    const contenedorLista = el("div");
    const panelDetalle = el("section", { clase: "vidrio detalle", "aria-live": "polite", hidden: true });
    let filtros = {};
    let paginaActual = 1;
    let idSeleccionada = null;
    const formularioFiltros = el(
      "form",
      { clase: "filtros", alSubmit: buscar },
      campo("Destino", el("input", { name: "destino", maxlength: "100", placeholder: "Bariloche" })),
      campo("Cliente", el("input", { name: "cliente", maxlength: "100", placeholder: "Nombre o email" })),
      campo("Estado", el(
        "select",
        { name: "estado" },
        el("option", { value: "", texto: "Todos" }),
        ESTADOS.map((estado) => el("option", { value: estado, texto: estado }))
      )),
      campo("Salida desde", el("input", { name: "desde", type: "date" })),
      campo("Salida hasta", el("input", { name: "hasta", type: "date" })),
      el(
        "div",
        { clase: "acciones" },
        el("button", { type: "submit", clase: "boton boton-chico", texto: "Buscar" }),
        el("button", { type: "reset", clase: "boton boton-secundario boton-chico", texto: "Limpiar", alClick: () => setTimeout(buscar, 0) })
      )
    );
    function buscar(evento) {
      if (evento) evento.preventDefault();
      filtros = Object.fromEntries(new FormData(formularioFiltros));
      cargarLista(1);
    }
    async function cargarLista(pagina = paginaActual) {
      paginaActual = pagina;
      mostrarCargando(contenedorLista);
      try {
        const resultado = await pedir("GET", `/solicitudes${armarConsulta({ ...filtros, pagina })}`);
        if (resultado.total === 0) {
          mostrarVacio(contenedorLista, "No hay solicitudes con esos filtros.");
          return;
        }
        mostrarContenido(
          contenedorLista,
          el("ul", { clase: "lista" }, resultado.datos.map((s) => el("li", {}, tarjetaSolicitud(s)))),
          paginador(resultado, cargarLista)
        );
      } catch (error) {
        mostrarError(contenedorLista, error.message, () => cargarLista(pagina));
      }
    }
    function tarjetaSolicitud(s) {
      return el(
        "button",
        {
          type: "button",
          clase: "tarjeta",
          "data-id": String(s.id),
          "aria-current": String(s.id === idSeleccionada),
          alClick: () => mostrarDetalle(s.id)
        },
        el("p", { clase: "tarjeta-titulo", texto: s.destino }),
        chipEstado(s.estado),
        el("p", { clase: "tarjeta-sub", texto: `${s.cliente_nombre} · ${s.cliente_email}` }),
        el(
          "dl",
          { clase: "datos" },
          lista("Salida", fecha(s.fecha_salida)),
          lista("Regreso", fecha(s.fecha_regreso)),
          lista("Pasajeros", s.pasajeros),
          lista("Presupuesto", pesos(s.presupuesto))
        )
      );
    }
    async function mostrarDetalle(id, avisoEditor = "") {
      idSeleccionada = id;
      marcarSeleccionada(contenedorLista, id);
      panelDetalle.hidden = false;
      mostrarCargando(panelDetalle, 2);
      panelDetalle.scrollIntoView({ behavior: "smooth", block: "start" });
      try {
        const s = await pedir("GET", `/solicitudes/${id}`);
        const borrador = s.propuestas.find((p) => p.estado === "borrador") || null;
        const anteriores = s.propuestas.filter((p) => p.estado !== "borrador").reverse();
        const contenedorHistorial = el("div");
        mostrarContenido(
          panelDetalle,
          el("div", { clase: "propuesta-cabecera" }, el("h2", { texto: `${s.destino} · ${s.cliente_nombre}` }), chipEstado(s.estado)),
          el(
            "dl",
            { clase: "resumen" },
            lista("Salida", fecha(s.fecha_salida)),
            lista("Regreso", fecha(s.fecha_regreso)),
            lista("Pasajeros", s.pasajeros),
            lista("Presupuesto", pesos(s.presupuesto))
          ),
          el("p", { clase: "ayuda", texto: `Preferencias: ${s.preferencias || "sin preferencias"} · Contacto: ${s.cliente_email}` }),
          el(
            "div",
            { clase: "acciones" },
            el("button", { type: "button", clase: "boton boton-secundario boton-chico", texto: "Ver historial del cliente", alClick: () => cargarHistorial(s.id_cliente, contenedorHistorial) })
          ),
          contenedorHistorial,
          anteriores.map((p) => tarjetaPropuesta(p, s.presupuesto)),
          parteSegunEstado(s, borrador, avisoEditor)
        );
      } catch (error) {
        mostrarError(panelDetalle, error.message, () => mostrarDetalle(id));
      }
    }
    function parteSegunEstado(s, borrador, avisoEditor) {
      if (s.estado === "enviada") {
        return el("p", { clase: "aviso", texto: "La propuesta está enviada. Hay que esperar la respuesta del cliente." });
      }
      if (s.estado === "aceptada") {
        return el("p", { clase: "aviso", texto: "El cliente aceptó la propuesta. La reserva y el pago se gestionan por fuera de la app." });
      }
      return editorDePropuesta(s, borrador, avisoEditor);
    }
    async function cargarHistorial(idCliente, contenedor) {
      mostrarCargando(contenedor, 1);
      try {
        const { cliente, solicitudes } = await pedir("GET", `/clientes/${idCliente}/historial`);
        mostrarContenido(
          contenedor,
          el(
            "div",
            { clase: "propuesta" },
            el("h3", { texto: `Historial de ${cliente.nombre}` }),
            el("ul", { clase: "itinerario" }, solicitudes.map(
              (h) => el(
                "li",
                {},
                el("strong", { texto: `${h.destino} · ${fecha(h.fecha_salida)} al ${fecha(h.fecha_regreso)}` }),
                el("span", { texto: `${h.pasajeros} pasajeros · ${pesos(h.presupuesto)} · ${h.estado} · ${h.cantidad_propuestas} propuesta(s)` })
              )
            ))
          )
        );
      } catch (error) {
        mostrarError(contenedor, error.message, () => cargarHistorial(idCliente, contenedor));
      }
    }
    function editorDePropuesta(s, borrador, avisoInicial) {
      const mensaje = el("p", { clase: "mensaje", role: "status" });
      if (avisoInicial) mostrarMensaje(mensaje, avisoInicial, "ok");
      const avisoPresupuesto = el("p", { clase: "aviso", hidden: true });
      const totalEnVivo = el("div", { clase: "total-en-vivo" });
      let generadaConIA = borrador ? borrador.generada_con_ia : false;
      let cambiosSinGuardar = false;
      const inputCosto = (nombre) => el("input", { name: nombre, type: "number", min: "0", step: "0.01", valor: borrador ? String(borrador[nombre]) : "0", required: true });
      const costos = {
        costo_vuelo: inputCosto("costo_vuelo"),
        costo_alojamiento: inputCosto("costo_alojamiento"),
        costo_actividades: inputCosto("costo_actividades")
      };
      const filas = Array.from({ length: diasDelViaje(s) }, (_, i) => {
        const numero = i + 1;
        const guardado = borrador ? borrador.dias.find((d) => d.numero_dia === numero) : null;
        const actividades = el("textarea", { rows: "2", maxlength: "1000", placeholder: "Actividades del día", "aria-label": `Actividades del día ${numero}` });
        actividades.value = guardado ? guardado.actividades : "";
        const alojamiento = el("input", { maxlength: "150", placeholder: "Alojamiento (opcional)", "aria-label": `Alojamiento del día ${numero}` });
        alojamiento.value = guardado && guardado.alojamiento ? guardado.alojamiento : "";
        return { numero, actividades, alojamiento };
      });
      function actualizarTotal() {
        const centavos = Object.values(costos).reduce((suma, input) => suma + Math.round((Number(input.value) || 0) * 100), 0);
        totalEnVivo.textContent = `Total: ${pesos(centavos / 100)}`;
        const sePasa = centavos / 100 > s.presupuesto;
        avisoPresupuesto.hidden = !sePasa;
        avisoPresupuesto.textContent = sePasa ? `Se pasa del presupuesto del cliente (${pesos(s.presupuesto)}).` : "";
      }
      function datosDelFormulario() {
        const datos = { generada_con_ia: generadaConIA, dias: [] };
        for (const [nombre, input] of Object.entries(costos)) datos[nombre] = input.value;
        for (const fila of filas) {
          if (fila.actividades.value.trim() === "") continue;
          datos.dias.push({ numero_dia: fila.numero, actividades: fila.actividades.value, alojamiento: fila.alojamiento.value });
        }
        return datos;
      }
      async function generarConIA(boton) {
        await conBotonOcupado(boton, async () => {
          try {
            const sugerencia = await pedir("POST", `/solicitudes/${s.id}/borrador-ia`);
            for (const dia of sugerencia.dias) {
              const fila = filas.find((f) => f.numero === dia.numero_dia);
              if (fila && dia.actividades) fila.actividades.value = dia.actividades;
            }
            generadaConIA = true;
            cambiosSinGuardar = true;
            mostrarMensaje(mensaje, "La IA sugirió actividades. Revisalas, completá los costos y guardá el borrador.", "ok");
          } catch (error) {
            mostrarMensaje(mensaje, error.message, "error");
          }
        });
      }
      async function guardar(boton) {
        await conBotonOcupado(boton, async () => {
          try {
            const datos = datosDelFormulario();
            const { propuesta } = borrador ? await pedir("PUT", `/propuestas/${borrador.id}`, datos) : await pedir("POST", `/solicitudes/${s.id}/propuestas`, datos);
            const aviso = `Borrador guardado. Total calculado por el servidor: ${pesos(propuesta.total)}.` + (propuesta.supera_presupuesto ? " Ojo: se pasa del presupuesto del cliente." : "");
            await Promise.all([mostrarDetalle(s.id, aviso), cargarLista()]);
          } catch (error) {
            mostrarMensaje(mensaje, error.message, "error");
          }
        });
      }
      async function enviar(boton) {
        if (cambiosSinGuardar) {
          mostrarMensaje(mensaje, "Tenés cambios sin guardar. Guardá el borrador antes de enviarlo.", "error");
          return;
        }
        await conBotonOcupado(boton, async () => {
          try {
            await pedir("POST", `/propuestas/${borrador.id}/enviar`);
            await Promise.all([mostrarDetalle(s.id), cargarLista()]);
          } catch (error) {
            mostrarMensaje(mensaje, error.message, "error");
          }
        });
      }
      async function eliminar(boton) {
        await conBotonOcupado(boton, async () => {
          try {
            await pedir("DELETE", `/propuestas/${borrador.id}`);
            await Promise.all([mostrarDetalle(s.id, "Borrador eliminado."), cargarLista()]);
          } catch (error) {
            mostrarMensaje(mensaje, error.message, "error");
          }
        });
      }
      const editor = el(
        "form",
        { clase: "propuesta", alSubmit: (e) => e.preventDefault() },
        el(
          "div",
          { clase: "propuesta-cabecera" },
          el("h3", { texto: borrador ? `Borrador versión ${borrador.version}` : "Nueva propuesta" }),
          borrador ? chipEstado("borrador") : null
        ),
        el("p", { clase: "ayuda", texto: 'El cliente no ve nada hasta que apretás "Enviar al cliente".' }),
        el(
          "div",
          { clase: "costos-editor" },
          campo("Vuelos", costos.costo_vuelo),
          campo("Alojamiento", costos.costo_alojamiento),
          campo("Actividades", costos.costo_actividades),
          totalEnVivo
        ),
        avisoPresupuesto,
        el(
          "div",
          { clase: "acciones" },
          el("button", { type: "button", clase: "boton boton-secundario boton-chico", texto: "Generar borrador con IA", alClick: (e) => generarConIA(e.currentTarget) })
        ),
        el(
          "div",
          { clase: "editor-dias" },
          filas.map(
            (fila) => el(
              "div",
              { clase: "editor-dia" },
              el("div", { clase: "etiqueta-dia" }, `Día ${fila.numero}`, el("small", { texto: fecha(sumarDias(s.fecha_salida, fila.numero - 1)) })),
              fila.actividades,
              fila.alojamiento
            )
          )
        ),
        el(
          "div",
          { clase: "acciones" },
          el("button", { type: "button", clase: "boton", texto: "Guardar borrador", alClick: (e) => guardar(e.currentTarget) }),
          borrador ? el("button", { type: "button", clase: "boton boton-secundario", texto: "Enviar al cliente", alClick: (e) => enviar(e.currentTarget) }) : null,
          borrador ? el("button", { type: "button", clase: "boton boton-peligro", texto: "Eliminar borrador", alClick: (e) => eliminar(e.currentTarget) }) : null
        ),
        mensaje
      );
      editor.addEventListener("input", () => {
        cambiosSinGuardar = true;
        actualizarTotal();
      });
      actualizarTotal();
      return editor;
    }
    app2.replaceChildren(
      el(
        "div",
        { clase: "encabezado" },
        el("h1", {}, "Panel del ", el("em", { texto: "asesor" })),
        el("p", { clase: "bajada", texto: `${usuario.nombre}${usuario.agencia ? ` · ${usuario.agencia}` : ""}. Elegí una solicitud para armar o revisar su propuesta.` })
      ),
      el("section", { clase: "vidrio" }, el("h2", { texto: "Buscar solicitudes" }), formularioFiltros),
      el("section", { clase: "vidrio" }, el("h2", { texto: "Solicitudes" }), contenedorLista),
      panelDetalle
    );
    cargarLista(1);
  }

  // public/js/app.js
  var app = document.getElementById("app");
  var zonaUsuario = document.getElementById("usuario-actual");
  var nombreUsuario = document.getElementById("nombre-usuario");
  function mostrarPantallaDe(usuario) {
    zonaUsuario.hidden = false;
    nombreUsuario.textContent = `${usuario.nombre} · ${usuario.rol}`;
    if (usuario.rol === "asesor") mostrarAsesor(app, usuario);
    else mostrarCliente(app, usuario);
  }
  function irAlAcceso(aviso) {
    zonaUsuario.hidden = true;
    mostrarAcceso(app, { alIngresar: mostrarPantallaDe, aviso });
  }
  async function iniciar() {
    if (!leerSesion()) return irAlAcceso();
    mostrarCargando(app, 2);
    try {
      const { usuario } = await pedir("GET", "/auth/yo");
      mostrarPantallaDe(usuario);
    } catch (error) {
      if (error.status === 401) return irAlAcceso("Tu sesión venció. Volvé a ingresar.");
      mostrarError(app, error.message, iniciar);
    }
  }
  document.getElementById("boton-salir").addEventListener("click", () => {
    cerrarSesion();
    irAlAcceso();
  });
  window.addEventListener("sesion-vencida", () => irAlAcceso("Tu sesión venció. Volvé a ingresar."));
  var video = document.querySelector(".fondo-video");
  if (video && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.removeAttribute("autoplay");
    video.pause();
  }
  iniciar();
})();
/*! Bundled license information:

bcryptjs/dist/bcrypt.js:
  (**
   * @license bcrypt.js (c) 2013 Daniel Wirtz <dcode@dcode.io>
   * Released under the Apache License, Version 2.0
   * see: https://github.com/dcodeIO/bcrypt.js for details
   *)
*/
