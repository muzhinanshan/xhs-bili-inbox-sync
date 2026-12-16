/* 小红书 · B站 同步助手 — 由 src/ 打包生成，请勿直接修改本文件 */
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/qrcode/lib/can-promise.js
var require_can_promise = __commonJS({
  "node_modules/qrcode/lib/can-promise.js"(exports2, module2) {
    module2.exports = function() {
      return typeof Promise === "function" && Promise.prototype && Promise.prototype.then;
    };
  }
});

// node_modules/qrcode/lib/core/utils.js
var require_utils = __commonJS({
  "node_modules/qrcode/lib/core/utils.js"(exports2) {
    var toSJISFunction;
    var CODEWORDS_COUNT = [
      0,
      // Not used
      26,
      44,
      70,
      100,
      134,
      172,
      196,
      242,
      292,
      346,
      404,
      466,
      532,
      581,
      655,
      733,
      815,
      901,
      991,
      1085,
      1156,
      1258,
      1364,
      1474,
      1588,
      1706,
      1828,
      1921,
      2051,
      2185,
      2323,
      2465,
      2611,
      2761,
      2876,
      3034,
      3196,
      3362,
      3532,
      3706
    ];
    exports2.getSymbolSize = function getSymbolSize(version) {
      if (!version) throw new Error('"version" cannot be null or undefined');
      if (version < 1 || version > 40) throw new Error('"version" should be in range from 1 to 40');
      return version * 4 + 17;
    };
    exports2.getSymbolTotalCodewords = function getSymbolTotalCodewords(version) {
      return CODEWORDS_COUNT[version];
    };
    exports2.getBCHDigit = function(data) {
      let digit = 0;
      while (data !== 0) {
        digit++;
        data >>>= 1;
      }
      return digit;
    };
    exports2.setToSJISFunction = function setToSJISFunction(f) {
      if (typeof f !== "function") {
        throw new Error('"toSJISFunc" is not a valid function.');
      }
      toSJISFunction = f;
    };
    exports2.isKanjiModeEnabled = function() {
      return typeof toSJISFunction !== "undefined";
    };
    exports2.toSJIS = function toSJIS(kanji) {
      return toSJISFunction(kanji);
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-level.js
var require_error_correction_level = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-level.js"(exports2) {
    exports2.L = { bit: 1 };
    exports2.M = { bit: 0 };
    exports2.Q = { bit: 3 };
    exports2.H = { bit: 2 };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "l":
        case "low":
          return exports2.L;
        case "m":
        case "medium":
          return exports2.M;
        case "q":
        case "quartile":
          return exports2.Q;
        case "h":
        case "high":
          return exports2.H;
        default:
          throw new Error("Unknown EC Level: " + string);
      }
    }
    exports2.isValid = function isValid(level) {
      return level && typeof level.bit !== "undefined" && level.bit >= 0 && level.bit < 4;
    };
    exports2.from = function from(value, defaultValue) {
      if (exports2.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/bit-buffer.js
var require_bit_buffer = __commonJS({
  "node_modules/qrcode/lib/core/bit-buffer.js"(exports2, module2) {
    function BitBuffer() {
      this.buffer = [];
      this.length = 0;
    }
    BitBuffer.prototype = {
      get: function(index) {
        const bufIndex = Math.floor(index / 8);
        return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) === 1;
      },
      put: function(num2, length) {
        for (let i = 0; i < length; i++) {
          this.putBit((num2 >>> length - i - 1 & 1) === 1);
        }
      },
      getLengthInBits: function() {
        return this.length;
      },
      putBit: function(bit) {
        const bufIndex = Math.floor(this.length / 8);
        if (this.buffer.length <= bufIndex) {
          this.buffer.push(0);
        }
        if (bit) {
          this.buffer[bufIndex] |= 128 >>> this.length % 8;
        }
        this.length++;
      }
    };
    module2.exports = BitBuffer;
  }
});

// node_modules/qrcode/lib/core/bit-matrix.js
var require_bit_matrix = __commonJS({
  "node_modules/qrcode/lib/core/bit-matrix.js"(exports2, module2) {
    function BitMatrix(size) {
      if (!size || size < 1) {
        throw new Error("BitMatrix size must be defined and greater than 0");
      }
      this.size = size;
      this.data = new Uint8Array(size * size);
      this.reservedBit = new Uint8Array(size * size);
    }
    BitMatrix.prototype.set = function(row, col, value, reserved) {
      const index = row * this.size + col;
      this.data[index] = value;
      if (reserved) this.reservedBit[index] = true;
    };
    BitMatrix.prototype.get = function(row, col) {
      return this.data[row * this.size + col];
    };
    BitMatrix.prototype.xor = function(row, col, value) {
      this.data[row * this.size + col] ^= value;
    };
    BitMatrix.prototype.isReserved = function(row, col) {
      return this.reservedBit[row * this.size + col];
    };
    module2.exports = BitMatrix;
  }
});

// node_modules/qrcode/lib/core/alignment-pattern.js
var require_alignment_pattern = __commonJS({
  "node_modules/qrcode/lib/core/alignment-pattern.js"(exports2) {
    var getSymbolSize = require_utils().getSymbolSize;
    exports2.getRowColCoords = function getRowColCoords(version) {
      if (version === 1) return [];
      const posCount = Math.floor(version / 7) + 2;
      const size = getSymbolSize(version);
      const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2;
      const positions = [size - 7];
      for (let i = 1; i < posCount - 1; i++) {
        positions[i] = positions[i - 1] - intervals;
      }
      positions.push(6);
      return positions.reverse();
    };
    exports2.getPositions = function getPositions(version) {
      const coords = [];
      const pos = exports2.getRowColCoords(version);
      const posLength = pos.length;
      for (let i = 0; i < posLength; i++) {
        for (let j = 0; j < posLength; j++) {
          if (i === 0 && j === 0 || // top-left
          i === 0 && j === posLength - 1 || // bottom-left
          i === posLength - 1 && j === 0) {
            continue;
          }
          coords.push([pos[i], pos[j]]);
        }
      }
      return coords;
    };
  }
});

// node_modules/qrcode/lib/core/finder-pattern.js
var require_finder_pattern = __commonJS({
  "node_modules/qrcode/lib/core/finder-pattern.js"(exports2) {
    var getSymbolSize = require_utils().getSymbolSize;
    var FINDER_PATTERN_SIZE = 7;
    exports2.getPositions = function getPositions(version) {
      const size = getSymbolSize(version);
      return [
        // top-left
        [0, 0],
        // top-right
        [size - FINDER_PATTERN_SIZE, 0],
        // bottom-left
        [0, size - FINDER_PATTERN_SIZE]
      ];
    };
  }
});

// node_modules/qrcode/lib/core/mask-pattern.js
var require_mask_pattern = __commonJS({
  "node_modules/qrcode/lib/core/mask-pattern.js"(exports2) {
    exports2.Patterns = {
      PATTERN000: 0,
      PATTERN001: 1,
      PATTERN010: 2,
      PATTERN011: 3,
      PATTERN100: 4,
      PATTERN101: 5,
      PATTERN110: 6,
      PATTERN111: 7
    };
    var PenaltyScores = {
      N1: 3,
      N2: 3,
      N3: 40,
      N4: 10
    };
    exports2.isValid = function isValid(mask) {
      return mask != null && mask !== "" && !isNaN(mask) && mask >= 0 && mask <= 7;
    };
    exports2.from = function from(value) {
      return exports2.isValid(value) ? parseInt(value, 10) : void 0;
    };
    exports2.getPenaltyN1 = function getPenaltyN1(data) {
      const size = data.size;
      let points = 0;
      let sameCountCol = 0;
      let sameCountRow = 0;
      let lastCol = null;
      let lastRow = null;
      for (let row = 0; row < size; row++) {
        sameCountCol = sameCountRow = 0;
        lastCol = lastRow = null;
        for (let col = 0; col < size; col++) {
          let module3 = data.get(row, col);
          if (module3 === lastCol) {
            sameCountCol++;
          } else {
            if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
            lastCol = module3;
            sameCountCol = 1;
          }
          module3 = data.get(col, row);
          if (module3 === lastRow) {
            sameCountRow++;
          } else {
            if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
            lastRow = module3;
            sameCountRow = 1;
          }
        }
        if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
        if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
      }
      return points;
    };
    exports2.getPenaltyN2 = function getPenaltyN2(data) {
      const size = data.size;
      let points = 0;
      for (let row = 0; row < size - 1; row++) {
        for (let col = 0; col < size - 1; col++) {
          const last = data.get(row, col) + data.get(row, col + 1) + data.get(row + 1, col) + data.get(row + 1, col + 1);
          if (last === 4 || last === 0) points++;
        }
      }
      return points * PenaltyScores.N2;
    };
    exports2.getPenaltyN3 = function getPenaltyN3(data) {
      const size = data.size;
      let points = 0;
      let bitsCol = 0;
      let bitsRow = 0;
      for (let row = 0; row < size; row++) {
        bitsCol = bitsRow = 0;
        for (let col = 0; col < size; col++) {
          bitsCol = bitsCol << 1 & 2047 | data.get(row, col);
          if (col >= 10 && (bitsCol === 1488 || bitsCol === 93)) points++;
          bitsRow = bitsRow << 1 & 2047 | data.get(col, row);
          if (col >= 10 && (bitsRow === 1488 || bitsRow === 93)) points++;
        }
      }
      return points * PenaltyScores.N3;
    };
    exports2.getPenaltyN4 = function getPenaltyN4(data) {
      let darkCount = 0;
      const modulesCount = data.data.length;
      for (let i = 0; i < modulesCount; i++) darkCount += data.data[i];
      const k = Math.abs(Math.ceil(darkCount * 100 / modulesCount / 5) - 10);
      return k * PenaltyScores.N4;
    };
    function getMaskAt(maskPattern, i, j) {
      switch (maskPattern) {
        case exports2.Patterns.PATTERN000:
          return (i + j) % 2 === 0;
        case exports2.Patterns.PATTERN001:
          return i % 2 === 0;
        case exports2.Patterns.PATTERN010:
          return j % 3 === 0;
        case exports2.Patterns.PATTERN011:
          return (i + j) % 3 === 0;
        case exports2.Patterns.PATTERN100:
          return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
        case exports2.Patterns.PATTERN101:
          return i * j % 2 + i * j % 3 === 0;
        case exports2.Patterns.PATTERN110:
          return (i * j % 2 + i * j % 3) % 2 === 0;
        case exports2.Patterns.PATTERN111:
          return (i * j % 3 + (i + j) % 2) % 2 === 0;
        default:
          throw new Error("bad maskPattern:" + maskPattern);
      }
    }
    exports2.applyMask = function applyMask(pattern, data) {
      const size = data.size;
      for (let col = 0; col < size; col++) {
        for (let row = 0; row < size; row++) {
          if (data.isReserved(row, col)) continue;
          data.xor(row, col, getMaskAt(pattern, row, col));
        }
      }
    };
    exports2.getBestMask = function getBestMask(data, setupFormatFunc) {
      const numPatterns = Object.keys(exports2.Patterns).length;
      let bestPattern = 0;
      let lowerPenalty = Infinity;
      for (let p = 0; p < numPatterns; p++) {
        setupFormatFunc(p);
        exports2.applyMask(p, data);
        const penalty = exports2.getPenaltyN1(data) + exports2.getPenaltyN2(data) + exports2.getPenaltyN3(data) + exports2.getPenaltyN4(data);
        exports2.applyMask(p, data);
        if (penalty < lowerPenalty) {
          lowerPenalty = penalty;
          bestPattern = p;
        }
      }
      return bestPattern;
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-code.js
var require_error_correction_code = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-code.js"(exports2) {
    var ECLevel = require_error_correction_level();
    var EC_BLOCKS_TABLE = [
      // L  M  Q  H
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      2,
      2,
      1,
      2,
      2,
      4,
      1,
      2,
      4,
      4,
      2,
      4,
      4,
      4,
      2,
      4,
      6,
      5,
      2,
      4,
      6,
      6,
      2,
      5,
      8,
      8,
      4,
      5,
      8,
      8,
      4,
      5,
      8,
      11,
      4,
      8,
      10,
      11,
      4,
      9,
      12,
      16,
      4,
      9,
      16,
      16,
      6,
      10,
      12,
      18,
      6,
      10,
      17,
      16,
      6,
      11,
      16,
      19,
      6,
      13,
      18,
      21,
      7,
      14,
      21,
      25,
      8,
      16,
      20,
      25,
      8,
      17,
      23,
      25,
      9,
      17,
      23,
      34,
      9,
      18,
      25,
      30,
      10,
      20,
      27,
      32,
      12,
      21,
      29,
      35,
      12,
      23,
      34,
      37,
      12,
      25,
      34,
      40,
      13,
      26,
      35,
      42,
      14,
      28,
      38,
      45,
      15,
      29,
      40,
      48,
      16,
      31,
      43,
      51,
      17,
      33,
      45,
      54,
      18,
      35,
      48,
      57,
      19,
      37,
      51,
      60,
      19,
      38,
      53,
      63,
      20,
      40,
      56,
      66,
      21,
      43,
      59,
      70,
      22,
      45,
      62,
      74,
      24,
      47,
      65,
      77,
      25,
      49,
      68,
      81
    ];
    var EC_CODEWORDS_TABLE = [
      // L  M  Q  H
      7,
      10,
      13,
      17,
      10,
      16,
      22,
      28,
      15,
      26,
      36,
      44,
      20,
      36,
      52,
      64,
      26,
      48,
      72,
      88,
      36,
      64,
      96,
      112,
      40,
      72,
      108,
      130,
      48,
      88,
      132,
      156,
      60,
      110,
      160,
      192,
      72,
      130,
      192,
      224,
      80,
      150,
      224,
      264,
      96,
      176,
      260,
      308,
      104,
      198,
      288,
      352,
      120,
      216,
      320,
      384,
      132,
      240,
      360,
      432,
      144,
      280,
      408,
      480,
      168,
      308,
      448,
      532,
      180,
      338,
      504,
      588,
      196,
      364,
      546,
      650,
      224,
      416,
      600,
      700,
      224,
      442,
      644,
      750,
      252,
      476,
      690,
      816,
      270,
      504,
      750,
      900,
      300,
      560,
      810,
      960,
      312,
      588,
      870,
      1050,
      336,
      644,
      952,
      1110,
      360,
      700,
      1020,
      1200,
      390,
      728,
      1050,
      1260,
      420,
      784,
      1140,
      1350,
      450,
      812,
      1200,
      1440,
      480,
      868,
      1290,
      1530,
      510,
      924,
      1350,
      1620,
      540,
      980,
      1440,
      1710,
      570,
      1036,
      1530,
      1800,
      570,
      1064,
      1590,
      1890,
      600,
      1120,
      1680,
      1980,
      630,
      1204,
      1770,
      2100,
      660,
      1260,
      1860,
      2220,
      720,
      1316,
      1950,
      2310,
      750,
      1372,
      2040,
      2430
    ];
    exports2.getBlocksCount = function getBlocksCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    exports2.getTotalCodewordsCount = function getTotalCodewordsCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
  }
});

// node_modules/qrcode/lib/core/galois-field.js
var require_galois_field = __commonJS({
  "node_modules/qrcode/lib/core/galois-field.js"(exports2) {
    var EXP_TABLE = new Uint8Array(512);
    var LOG_TABLE = new Uint8Array(256);
    (function initTables() {
      let x = 1;
      for (let i = 0; i < 255; i++) {
        EXP_TABLE[i] = x;
        LOG_TABLE[x] = i;
        x <<= 1;
        if (x & 256) {
          x ^= 285;
        }
      }
      for (let i = 255; i < 512; i++) {
        EXP_TABLE[i] = EXP_TABLE[i - 255];
      }
    })();
    exports2.log = function log(n) {
      if (n < 1) throw new Error("log(" + n + ")");
      return LOG_TABLE[n];
    };
    exports2.exp = function exp(n) {
      return EXP_TABLE[n];
    };
    exports2.mul = function mul(x, y) {
      if (x === 0 || y === 0) return 0;
      return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
    };
  }
});

// node_modules/qrcode/lib/core/polynomial.js
var require_polynomial = __commonJS({
  "node_modules/qrcode/lib/core/polynomial.js"(exports2) {
    var GF = require_galois_field();
    exports2.mul = function mul(p1, p2) {
      const coeff = new Uint8Array(p1.length + p2.length - 1);
      for (let i = 0; i < p1.length; i++) {
        for (let j = 0; j < p2.length; j++) {
          coeff[i + j] ^= GF.mul(p1[i], p2[j]);
        }
      }
      return coeff;
    };
    exports2.mod = function mod(divident, divisor) {
      let result = new Uint8Array(divident);
      while (result.length - divisor.length >= 0) {
        const coeff = result[0];
        for (let i = 0; i < divisor.length; i++) {
          result[i] ^= GF.mul(divisor[i], coeff);
        }
        let offset = 0;
        while (offset < result.length && result[offset] === 0) offset++;
        result = result.slice(offset);
      }
      return result;
    };
    exports2.generateECPolynomial = function generateECPolynomial(degree) {
      let poly = new Uint8Array([1]);
      for (let i = 0; i < degree; i++) {
        poly = exports2.mul(poly, new Uint8Array([1, GF.exp(i)]));
      }
      return poly;
    };
  }
});

// node_modules/qrcode/lib/core/reed-solomon-encoder.js
var require_reed_solomon_encoder = __commonJS({
  "node_modules/qrcode/lib/core/reed-solomon-encoder.js"(exports2, module2) {
    var Polynomial = require_polynomial();
    function ReedSolomonEncoder(degree) {
      this.genPoly = void 0;
      this.degree = degree;
      if (this.degree) this.initialize(this.degree);
    }
    ReedSolomonEncoder.prototype.initialize = function initialize(degree) {
      this.degree = degree;
      this.genPoly = Polynomial.generateECPolynomial(this.degree);
    };
    ReedSolomonEncoder.prototype.encode = function encode(data) {
      if (!this.genPoly) {
        throw new Error("Encoder not initialized");
      }
      const paddedData = new Uint8Array(data.length + this.degree);
      paddedData.set(data);
      const remainder = Polynomial.mod(paddedData, this.genPoly);
      const start = this.degree - remainder.length;
      if (start > 0) {
        const buff = new Uint8Array(this.degree);
        buff.set(remainder, start);
        return buff;
      }
      return remainder;
    };
    module2.exports = ReedSolomonEncoder;
  }
});

// node_modules/qrcode/lib/core/version-check.js
var require_version_check = __commonJS({
  "node_modules/qrcode/lib/core/version-check.js"(exports2) {
    exports2.isValid = function isValid(version) {
      return !isNaN(version) && version >= 1 && version <= 40;
    };
  }
});

// node_modules/qrcode/lib/core/regex.js
var require_regex = __commonJS({
  "node_modules/qrcode/lib/core/regex.js"(exports2) {
    var numeric = "[0-9]+";
    var alphanumeric = "[A-Z $%*+\\-./:]+";
    var kanji = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
    kanji = kanji.replace(/u/g, "\\u");
    var byte = "(?:(?![A-Z0-9 $%*+\\-./:]|" + kanji + ")(?:.|[\r\n]))+";
    exports2.KANJI = new RegExp(kanji, "g");
    exports2.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
    exports2.BYTE = new RegExp(byte, "g");
    exports2.NUMERIC = new RegExp(numeric, "g");
    exports2.ALPHANUMERIC = new RegExp(alphanumeric, "g");
    var TEST_KANJI = new RegExp("^" + kanji + "$");
    var TEST_NUMERIC = new RegExp("^" + numeric + "$");
    var TEST_ALPHANUMERIC = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
    exports2.testKanji = function testKanji(str) {
      return TEST_KANJI.test(str);
    };
    exports2.testNumeric = function testNumeric(str) {
      return TEST_NUMERIC.test(str);
    };
    exports2.testAlphanumeric = function testAlphanumeric(str) {
      return TEST_ALPHANUMERIC.test(str);
    };
  }
});

// node_modules/qrcode/lib/core/mode.js
var require_mode = __commonJS({
  "node_modules/qrcode/lib/core/mode.js"(exports2) {
    var VersionCheck = require_version_check();
    var Regex = require_regex();
    exports2.NUMERIC = {
      id: "Numeric",
      bit: 1 << 0,
      ccBits: [10, 12, 14]
    };
    exports2.ALPHANUMERIC = {
      id: "Alphanumeric",
      bit: 1 << 1,
      ccBits: [9, 11, 13]
    };
    exports2.BYTE = {
      id: "Byte",
      bit: 1 << 2,
      ccBits: [8, 16, 16]
    };
    exports2.KANJI = {
      id: "Kanji",
      bit: 1 << 3,
      ccBits: [8, 10, 12]
    };
    exports2.MIXED = {
      bit: -1
    };
    exports2.getCharCountIndicator = function getCharCountIndicator(mode, version) {
      if (!mode.ccBits) throw new Error("Invalid mode: " + mode);
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid version: " + version);
      }
      if (version >= 1 && version < 10) return mode.ccBits[0];
      else if (version < 27) return mode.ccBits[1];
      return mode.ccBits[2];
    };
    exports2.getBestModeForData = function getBestModeForData(dataStr) {
      if (Regex.testNumeric(dataStr)) return exports2.NUMERIC;
      else if (Regex.testAlphanumeric(dataStr)) return exports2.ALPHANUMERIC;
      else if (Regex.testKanji(dataStr)) return exports2.KANJI;
      else return exports2.BYTE;
    };
    exports2.toString = function toString(mode) {
      if (mode && mode.id) return mode.id;
      throw new Error("Invalid mode");
    };
    exports2.isValid = function isValid(mode) {
      return mode && mode.bit && mode.ccBits;
    };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "numeric":
          return exports2.NUMERIC;
        case "alphanumeric":
          return exports2.ALPHANUMERIC;
        case "kanji":
          return exports2.KANJI;
        case "byte":
          return exports2.BYTE;
        default:
          throw new Error("Unknown mode: " + string);
      }
    }
    exports2.from = function from(value, defaultValue) {
      if (exports2.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/version.js
var require_version = __commonJS({
  "node_modules/qrcode/lib/core/version.js"(exports2) {
    var Utils = require_utils();
    var ECCode = require_error_correction_code();
    var ECLevel = require_error_correction_level();
    var Mode = require_mode();
    var VersionCheck = require_version_check();
    var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    var G18_BCH = Utils.getBCHDigit(G18);
    function getBestVersionForDataLength(mode, length, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        if (length <= exports2.getCapacity(currentVersion, errorCorrectionLevel, mode)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    function getReservedBitsCount(mode, version) {
      return Mode.getCharCountIndicator(mode, version) + 4;
    }
    function getTotalBitsFromDataArray(segments, version) {
      let totalBits = 0;
      segments.forEach(function(data) {
        const reservedBits = getReservedBitsCount(data.mode, version);
        totalBits += reservedBits + data.getBitsLength();
      });
      return totalBits;
    }
    function getBestVersionForMixedData(segments, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        const length = getTotalBitsFromDataArray(segments, currentVersion);
        if (length <= exports2.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    exports2.from = function from(value, defaultValue) {
      if (VersionCheck.isValid(value)) {
        return parseInt(value, 10);
      }
      return defaultValue;
    };
    exports2.getCapacity = function getCapacity(version, errorCorrectionLevel, mode) {
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid QR Code version");
      }
      if (typeof mode === "undefined") mode = Mode.BYTE;
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (mode === Mode.MIXED) return dataTotalCodewordsBits;
      const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version);
      switch (mode) {
        case Mode.NUMERIC:
          return Math.floor(usableBits / 10 * 3);
        case Mode.ALPHANUMERIC:
          return Math.floor(usableBits / 11 * 2);
        case Mode.KANJI:
          return Math.floor(usableBits / 13);
        case Mode.BYTE:
        default:
          return Math.floor(usableBits / 8);
      }
    };
    exports2.getBestVersionForData = function getBestVersionForData(data, errorCorrectionLevel) {
      let seg;
      const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M);
      if (Array.isArray(data)) {
        if (data.length > 1) {
          return getBestVersionForMixedData(data, ecl);
        }
        if (data.length === 0) {
          return 1;
        }
        seg = data[0];
      } else {
        seg = data;
      }
      return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl);
    };
    exports2.getEncodedBits = function getEncodedBits(version) {
      if (!VersionCheck.isValid(version) || version < 7) {
        throw new Error("Invalid QR Code version");
      }
      let d = version << 12;
      while (Utils.getBCHDigit(d) - G18_BCH >= 0) {
        d ^= G18 << Utils.getBCHDigit(d) - G18_BCH;
      }
      return version << 12 | d;
    };
  }
});

// node_modules/qrcode/lib/core/format-info.js
var require_format_info = __commonJS({
  "node_modules/qrcode/lib/core/format-info.js"(exports2) {
    var Utils = require_utils();
    var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    var G15_BCH = Utils.getBCHDigit(G15);
    exports2.getEncodedBits = function getEncodedBits(errorCorrectionLevel, mask) {
      const data = errorCorrectionLevel.bit << 3 | mask;
      let d = data << 10;
      while (Utils.getBCHDigit(d) - G15_BCH >= 0) {
        d ^= G15 << Utils.getBCHDigit(d) - G15_BCH;
      }
      return (data << 10 | d) ^ G15_MASK;
    };
  }
});

// node_modules/qrcode/lib/core/numeric-data.js
var require_numeric_data = __commonJS({
  "node_modules/qrcode/lib/core/numeric-data.js"(exports2, module2) {
    var Mode = require_mode();
    function NumericData(data) {
      this.mode = Mode.NUMERIC;
      this.data = data.toString();
    }
    NumericData.getBitsLength = function getBitsLength(length) {
      return 10 * Math.floor(length / 3) + (length % 3 ? length % 3 * 3 + 1 : 0);
    };
    NumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    NumericData.prototype.getBitsLength = function getBitsLength() {
      return NumericData.getBitsLength(this.data.length);
    };
    NumericData.prototype.write = function write(bitBuffer) {
      let i, group, value;
      for (i = 0; i + 3 <= this.data.length; i += 3) {
        group = this.data.substr(i, 3);
        value = parseInt(group, 10);
        bitBuffer.put(value, 10);
      }
      const remainingNum = this.data.length - i;
      if (remainingNum > 0) {
        group = this.data.substr(i);
        value = parseInt(group, 10);
        bitBuffer.put(value, remainingNum * 3 + 1);
      }
    };
    module2.exports = NumericData;
  }
});

// node_modules/qrcode/lib/core/alphanumeric-data.js
var require_alphanumeric_data = __commonJS({
  "node_modules/qrcode/lib/core/alphanumeric-data.js"(exports2, module2) {
    var Mode = require_mode();
    var ALPHA_NUM_CHARS = [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z",
      " ",
      "$",
      "%",
      "*",
      "+",
      "-",
      ".",
      "/",
      ":"
    ];
    function AlphanumericData(data) {
      this.mode = Mode.ALPHANUMERIC;
      this.data = data;
    }
    AlphanumericData.getBitsLength = function getBitsLength(length) {
      return 11 * Math.floor(length / 2) + 6 * (length % 2);
    };
    AlphanumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    AlphanumericData.prototype.getBitsLength = function getBitsLength() {
      return AlphanumericData.getBitsLength(this.data.length);
    };
    AlphanumericData.prototype.write = function write(bitBuffer) {
      let i;
      for (i = 0; i + 2 <= this.data.length; i += 2) {
        let value = ALPHA_NUM_CHARS.indexOf(this.data[i]) * 45;
        value += ALPHA_NUM_CHARS.indexOf(this.data[i + 1]);
        bitBuffer.put(value, 11);
      }
      if (this.data.length % 2) {
        bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i]), 6);
      }
    };
    module2.exports = AlphanumericData;
  }
});

// node_modules/qrcode/lib/core/byte-data.js
var require_byte_data = __commonJS({
  "node_modules/qrcode/lib/core/byte-data.js"(exports2, module2) {
    var Mode = require_mode();
    function ByteData(data) {
      this.mode = Mode.BYTE;
      if (typeof data === "string") {
        this.data = new TextEncoder().encode(data);
      } else {
        this.data = new Uint8Array(data);
      }
    }
    ByteData.getBitsLength = function getBitsLength(length) {
      return length * 8;
    };
    ByteData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    ByteData.prototype.getBitsLength = function getBitsLength() {
      return ByteData.getBitsLength(this.data.length);
    };
    ByteData.prototype.write = function(bitBuffer) {
      for (let i = 0, l = this.data.length; i < l; i++) {
        bitBuffer.put(this.data[i], 8);
      }
    };
    module2.exports = ByteData;
  }
});

// node_modules/qrcode/lib/core/kanji-data.js
var require_kanji_data = __commonJS({
  "node_modules/qrcode/lib/core/kanji-data.js"(exports2, module2) {
    var Mode = require_mode();
    var Utils = require_utils();
    function KanjiData(data) {
      this.mode = Mode.KANJI;
      this.data = data;
    }
    KanjiData.getBitsLength = function getBitsLength(length) {
      return length * 13;
    };
    KanjiData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    KanjiData.prototype.getBitsLength = function getBitsLength() {
      return KanjiData.getBitsLength(this.data.length);
    };
    KanjiData.prototype.write = function(bitBuffer) {
      let i;
      for (i = 0; i < this.data.length; i++) {
        let value = Utils.toSJIS(this.data[i]);
        if (value >= 33088 && value <= 40956) {
          value -= 33088;
        } else if (value >= 57408 && value <= 60351) {
          value -= 49472;
        } else {
          throw new Error(
            "Invalid SJIS character: " + this.data[i] + "\nMake sure your charset is UTF-8"
          );
        }
        value = (value >>> 8 & 255) * 192 + (value & 255);
        bitBuffer.put(value, 13);
      }
    };
    module2.exports = KanjiData;
  }
});

// node_modules/dijkstrajs/dijkstra.js
var require_dijkstra = __commonJS({
  "node_modules/dijkstrajs/dijkstra.js"(exports2, module2) {
    "use strict";
    var dijkstra = {
      single_source_shortest_paths: function(graph, s, d) {
        var predecessors = {};
        var costs = {};
        costs[s] = 0;
        var open = dijkstra.PriorityQueue.make();
        open.push(s, 0);
        var closest, u, v, cost_of_s_to_u, adjacent_nodes, cost_of_e, cost_of_s_to_u_plus_cost_of_e, cost_of_s_to_v, first_visit;
        while (!open.empty()) {
          closest = open.pop();
          u = closest.value;
          cost_of_s_to_u = closest.cost;
          adjacent_nodes = graph[u] || {};
          for (v in adjacent_nodes) {
            if (adjacent_nodes.hasOwnProperty(v)) {
              cost_of_e = adjacent_nodes[v];
              cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;
              cost_of_s_to_v = costs[v];
              first_visit = typeof costs[v] === "undefined";
              if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
                costs[v] = cost_of_s_to_u_plus_cost_of_e;
                open.push(v, cost_of_s_to_u_plus_cost_of_e);
                predecessors[v] = u;
              }
            }
          }
        }
        if (typeof d !== "undefined" && typeof costs[d] === "undefined") {
          var msg = ["Could not find a path from ", s, " to ", d, "."].join("");
          throw new Error(msg);
        }
        return predecessors;
      },
      extract_shortest_path_from_predecessor_list: function(predecessors, d) {
        var nodes = [];
        var u = d;
        var predecessor;
        while (u) {
          nodes.push(u);
          predecessor = predecessors[u];
          u = predecessors[u];
        }
        nodes.reverse();
        return nodes;
      },
      find_path: function(graph, s, d) {
        var predecessors = dijkstra.single_source_shortest_paths(graph, s, d);
        return dijkstra.extract_shortest_path_from_predecessor_list(
          predecessors,
          d
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(opts) {
          var T = dijkstra.PriorityQueue, t = {}, key;
          opts = opts || {};
          for (key in T) {
            if (T.hasOwnProperty(key)) {
              t[key] = T[key];
            }
          }
          t.queue = [];
          t.sorter = opts.sorter || T.default_sorter;
          return t;
        },
        default_sorter: function(a, b) {
          return a.cost - b.cost;
        },
        /**
         * Add a new item to the queue and ensure the highest priority element
         * is at the front of the queue.
         */
        push: function(value, cost) {
          var item = { value, cost };
          this.queue.push(item);
          this.queue.sort(this.sorter);
        },
        /**
         * Return the highest priority element in the queue.
         */
        pop: function() {
          return this.queue.shift();
        },
        empty: function() {
          return this.queue.length === 0;
        }
      }
    };
    if (typeof module2 !== "undefined") {
      module2.exports = dijkstra;
    }
  }
});

// node_modules/qrcode/lib/core/segments.js
var require_segments = __commonJS({
  "node_modules/qrcode/lib/core/segments.js"(exports2) {
    var Mode = require_mode();
    var NumericData = require_numeric_data();
    var AlphanumericData = require_alphanumeric_data();
    var ByteData = require_byte_data();
    var KanjiData = require_kanji_data();
    var Regex = require_regex();
    var Utils = require_utils();
    var dijkstra = require_dijkstra();
    function getStringByteLength(str) {
      return unescape(encodeURIComponent(str)).length;
    }
    function getSegments(regex, mode, str) {
      const segments = [];
      let result;
      while ((result = regex.exec(str)) !== null) {
        segments.push({
          data: result[0],
          index: result.index,
          mode,
          length: result[0].length
        });
      }
      return segments;
    }
    function getSegmentsFromString(dataStr) {
      const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr);
      const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr);
      let byteSegs;
      let kanjiSegs;
      if (Utils.isKanjiModeEnabled()) {
        byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr);
        kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr);
      } else {
        byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr);
        kanjiSegs = [];
      }
      const segs = numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs);
      return segs.sort(function(s1, s2) {
        return s1.index - s2.index;
      }).map(function(obj) {
        return {
          data: obj.data,
          mode: obj.mode,
          length: obj.length
        };
      });
    }
    function getSegmentBitsLength(length, mode) {
      switch (mode) {
        case Mode.NUMERIC:
          return NumericData.getBitsLength(length);
        case Mode.ALPHANUMERIC:
          return AlphanumericData.getBitsLength(length);
        case Mode.KANJI:
          return KanjiData.getBitsLength(length);
        case Mode.BYTE:
          return ByteData.getBitsLength(length);
      }
    }
    function mergeSegments(segs) {
      return segs.reduce(function(acc, curr) {
        const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null;
        if (prevSeg && prevSeg.mode === curr.mode) {
          acc[acc.length - 1].data += curr.data;
          return acc;
        }
        acc.push(curr);
        return acc;
      }, []);
    }
    function buildNodes(segs) {
      const nodes = [];
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        switch (seg.mode) {
          case Mode.NUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.ALPHANUMERIC, length: seg.length },
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.ALPHANUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.KANJI:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
            break;
          case Mode.BYTE:
            nodes.push([
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
        }
      }
      return nodes;
    }
    function buildGraph(nodes, version) {
      const table = {};
      const graph = { start: {} };
      let prevNodeIds = ["start"];
      for (let i = 0; i < nodes.length; i++) {
        const nodeGroup = nodes[i];
        const currentNodeIds = [];
        for (let j = 0; j < nodeGroup.length; j++) {
          const node = nodeGroup[j];
          const key = "" + i + j;
          currentNodeIds.push(key);
          table[key] = { node, lastCount: 0 };
          graph[key] = {};
          for (let n = 0; n < prevNodeIds.length; n++) {
            const prevNodeId = prevNodeIds[n];
            if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
              graph[prevNodeId][key] = getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) - getSegmentBitsLength(table[prevNodeId].lastCount, node.mode);
              table[prevNodeId].lastCount += node.length;
            } else {
              if (table[prevNodeId]) table[prevNodeId].lastCount = node.length;
              graph[prevNodeId][key] = getSegmentBitsLength(node.length, node.mode) + 4 + Mode.getCharCountIndicator(node.mode, version);
            }
          }
        }
        prevNodeIds = currentNodeIds;
      }
      for (let n = 0; n < prevNodeIds.length; n++) {
        graph[prevNodeIds[n]].end = 0;
      }
      return { map: graph, table };
    }
    function buildSingleSegment(data, modesHint) {
      let mode;
      const bestMode = Mode.getBestModeForData(data);
      mode = Mode.from(modesHint, bestMode);
      if (mode !== Mode.BYTE && mode.bit < bestMode.bit) {
        throw new Error('"' + data + '" cannot be encoded with mode ' + Mode.toString(mode) + ".\n Suggested mode is: " + Mode.toString(bestMode));
      }
      if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) {
        mode = Mode.BYTE;
      }
      switch (mode) {
        case Mode.NUMERIC:
          return new NumericData(data);
        case Mode.ALPHANUMERIC:
          return new AlphanumericData(data);
        case Mode.KANJI:
          return new KanjiData(data);
        case Mode.BYTE:
          return new ByteData(data);
      }
    }
    exports2.fromArray = function fromArray(array) {
      return array.reduce(function(acc, seg) {
        if (typeof seg === "string") {
          acc.push(buildSingleSegment(seg, null));
        } else if (seg.data) {
          acc.push(buildSingleSegment(seg.data, seg.mode));
        }
        return acc;
      }, []);
    };
    exports2.fromString = function fromString(data, version) {
      const segs = getSegmentsFromString(data, Utils.isKanjiModeEnabled());
      const nodes = buildNodes(segs);
      const graph = buildGraph(nodes, version);
      const path = dijkstra.find_path(graph.map, "start", "end");
      const optimizedSegs = [];
      for (let i = 1; i < path.length - 1; i++) {
        optimizedSegs.push(graph.table[path[i]].node);
      }
      return exports2.fromArray(mergeSegments(optimizedSegs));
    };
    exports2.rawSplit = function rawSplit(data) {
      return exports2.fromArray(
        getSegmentsFromString(data, Utils.isKanjiModeEnabled())
      );
    };
  }
});

// node_modules/qrcode/lib/core/qrcode.js
var require_qrcode = __commonJS({
  "node_modules/qrcode/lib/core/qrcode.js"(exports2) {
    var Utils = require_utils();
    var ECLevel = require_error_correction_level();
    var BitBuffer = require_bit_buffer();
    var BitMatrix = require_bit_matrix();
    var AlignmentPattern = require_alignment_pattern();
    var FinderPattern = require_finder_pattern();
    var MaskPattern = require_mask_pattern();
    var ECCode = require_error_correction_code();
    var ReedSolomonEncoder = require_reed_solomon_encoder();
    var Version = require_version();
    var FormatInfo = require_format_info();
    var Mode = require_mode();
    var Segments = require_segments();
    function setupFinderPattern(matrix, version) {
      const size = matrix.size;
      const pos = FinderPattern.getPositions(version);
      for (let i = 0; i < pos.length; i++) {
        const row = pos[i][0];
        const col = pos[i][1];
        for (let r = -1; r <= 7; r++) {
          if (row + r <= -1 || size <= row + r) continue;
          for (let c = -1; c <= 7; c++) {
            if (col + c <= -1 || size <= col + c) continue;
            if (r >= 0 && r <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (r === 0 || r === 6) || r >= 2 && r <= 4 && c >= 2 && c <= 4) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupTimingPattern(matrix) {
      const size = matrix.size;
      for (let r = 8; r < size - 8; r++) {
        const value = r % 2 === 0;
        matrix.set(r, 6, value, true);
        matrix.set(6, r, value, true);
      }
    }
    function setupAlignmentPattern(matrix, version) {
      const pos = AlignmentPattern.getPositions(version);
      for (let i = 0; i < pos.length; i++) {
        const row = pos[i][0];
        const col = pos[i][1];
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            if (r === -2 || r === 2 || c === -2 || c === 2 || r === 0 && c === 0) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupVersionInfo(matrix, version) {
      const size = matrix.size;
      const bits = Version.getEncodedBits(version);
      let row, col, mod;
      for (let i = 0; i < 18; i++) {
        row = Math.floor(i / 3);
        col = i % 3 + size - 8 - 3;
        mod = (bits >> i & 1) === 1;
        matrix.set(row, col, mod, true);
        matrix.set(col, row, mod, true);
      }
    }
    function setupFormatInfo(matrix, errorCorrectionLevel, maskPattern) {
      const size = matrix.size;
      const bits = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern);
      let i, mod;
      for (i = 0; i < 15; i++) {
        mod = (bits >> i & 1) === 1;
        if (i < 6) {
          matrix.set(i, 8, mod, true);
        } else if (i < 8) {
          matrix.set(i + 1, 8, mod, true);
        } else {
          matrix.set(size - 15 + i, 8, mod, true);
        }
        if (i < 8) {
          matrix.set(8, size - i - 1, mod, true);
        } else if (i < 9) {
          matrix.set(8, 15 - i - 1 + 1, mod, true);
        } else {
          matrix.set(8, 15 - i - 1, mod, true);
        }
      }
      matrix.set(size - 8, 8, 1, true);
    }
    function setupData(matrix, data) {
      const size = matrix.size;
      let inc = -1;
      let row = size - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        while (true) {
          for (let c = 0; c < 2; c++) {
            if (!matrix.isReserved(row, col - c)) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) === 1;
              }
              matrix.set(row, col - c, dark);
              bitIndex--;
              if (bitIndex === -1) {
                byteIndex++;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || size <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    }
    function createData(version, errorCorrectionLevel, segments) {
      const buffer = new BitBuffer();
      segments.forEach(function(data) {
        buffer.put(data.mode.bit, 4);
        buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version));
        data.write(buffer);
      });
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 !== 0) {
        buffer.putBit(0);
      }
      const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8;
      for (let i = 0; i < remainingByte; i++) {
        buffer.put(i % 2 ? 17 : 236, 8);
      }
      return createCodewords(buffer, version, errorCorrectionLevel);
    }
    function createCodewords(bitBuffer, version, errorCorrectionLevel) {
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewords = totalCodewords - ecTotalCodewords;
      const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel);
      const blocksInGroup2 = totalCodewords % ecTotalBlocks;
      const blocksInGroup1 = ecTotalBlocks - blocksInGroup2;
      const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
      const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;
      const rs = new ReedSolomonEncoder(ecCount);
      let offset = 0;
      const dcData = new Array(ecTotalBlocks);
      const ecData = new Array(ecTotalBlocks);
      let maxDataSize = 0;
      const buffer = new Uint8Array(bitBuffer.buffer);
      for (let b = 0; b < ecTotalBlocks; b++) {
        const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
        dcData[b] = buffer.slice(offset, offset + dataSize);
        ecData[b] = rs.encode(dcData[b]);
        offset += dataSize;
        maxDataSize = Math.max(maxDataSize, dataSize);
      }
      const data = new Uint8Array(totalCodewords);
      let index = 0;
      let i, r;
      for (i = 0; i < maxDataSize; i++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          if (i < dcData[r].length) {
            data[index++] = dcData[r][i];
          }
        }
      }
      for (i = 0; i < ecCount; i++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          data[index++] = ecData[r][i];
        }
      }
      return data;
    }
    function createSymbol(data, version, errorCorrectionLevel, maskPattern) {
      let segments;
      if (Array.isArray(data)) {
        segments = Segments.fromArray(data);
      } else if (typeof data === "string") {
        let estimatedVersion = version;
        if (!estimatedVersion) {
          const rawSegments = Segments.rawSplit(data);
          estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel);
        }
        segments = Segments.fromString(data, estimatedVersion || 40);
      } else {
        throw new Error("Invalid data");
      }
      const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel);
      if (!bestVersion) {
        throw new Error("The amount of data is too big to be stored in a QR Code");
      }
      if (!version) {
        version = bestVersion;
      } else if (version < bestVersion) {
        throw new Error(
          "\nThe chosen QR Code version cannot contain this amount of data.\nMinimum version required to store current data is: " + bestVersion + ".\n"
        );
      }
      const dataBits = createData(version, errorCorrectionLevel, segments);
      const moduleCount = Utils.getSymbolSize(version);
      const modules = new BitMatrix(moduleCount);
      setupFinderPattern(modules, version);
      setupTimingPattern(modules);
      setupAlignmentPattern(modules, version);
      setupFormatInfo(modules, errorCorrectionLevel, 0);
      if (version >= 7) {
        setupVersionInfo(modules, version);
      }
      setupData(modules, dataBits);
      if (isNaN(maskPattern)) {
        maskPattern = MaskPattern.getBestMask(
          modules,
          setupFormatInfo.bind(null, modules, errorCorrectionLevel)
        );
      }
      MaskPattern.applyMask(maskPattern, modules);
      setupFormatInfo(modules, errorCorrectionLevel, maskPattern);
      return {
        modules,
        version,
        errorCorrectionLevel,
        maskPattern,
        segments
      };
    }
    exports2.create = function create(data, options) {
      if (typeof data === "undefined" || data === "") {
        throw new Error("No input text");
      }
      let errorCorrectionLevel = ECLevel.M;
      let version;
      let mask;
      if (typeof options !== "undefined") {
        errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M);
        version = Version.from(options.version);
        mask = MaskPattern.from(options.maskPattern);
        if (options.toSJISFunc) {
          Utils.setToSJISFunction(options.toSJISFunc);
        }
      }
      return createSymbol(data, version, errorCorrectionLevel, mask);
    };
  }
});

// node_modules/pngjs/lib/chunkstream.js
var require_chunkstream = __commonJS({
  "node_modules/pngjs/lib/chunkstream.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var ChunkStream = module2.exports = function() {
      Stream.call(this);
      this._buffers = [];
      this._buffered = 0;
      this._reads = [];
      this._paused = false;
      this._encoding = "utf8";
      this.writable = true;
    };
    util.inherits(ChunkStream, Stream);
    ChunkStream.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
      process.nextTick(
        function() {
          this._process();
          if (this._paused && this._reads && this._reads.length > 0) {
            this._paused = false;
            this.emit("drain");
          }
        }.bind(this)
      );
    };
    ChunkStream.prototype.write = function(data, encoding) {
      if (!this.writable) {
        this.emit("error", new Error("Stream not writable"));
        return false;
      }
      let dataBuffer;
      if (Buffer.isBuffer(data)) {
        dataBuffer = data;
      } else {
        dataBuffer = Buffer.from(data, encoding || this._encoding);
      }
      this._buffers.push(dataBuffer);
      this._buffered += dataBuffer.length;
      this._process();
      if (this._reads && this._reads.length === 0) {
        this._paused = true;
      }
      return this.writable && !this._paused;
    };
    ChunkStream.prototype.end = function(data, encoding) {
      if (data) {
        this.write(data, encoding);
      }
      this.writable = false;
      if (!this._buffers) {
        return;
      }
      if (this._buffers.length === 0) {
        this._end();
      } else {
        this._buffers.push(null);
        this._process();
      }
    };
    ChunkStream.prototype.destroySoon = ChunkStream.prototype.end;
    ChunkStream.prototype._end = function() {
      if (this._reads.length > 0) {
        this.emit("error", new Error("Unexpected end of input"));
      }
      this.destroy();
    };
    ChunkStream.prototype.destroy = function() {
      if (!this._buffers) {
        return;
      }
      this.writable = false;
      this._reads = null;
      this._buffers = null;
      this.emit("close");
    };
    ChunkStream.prototype._processReadAllowingLess = function(read) {
      this._reads.shift();
      let smallerBuf = this._buffers[0];
      if (smallerBuf.length > read.length) {
        this._buffered -= read.length;
        this._buffers[0] = smallerBuf.slice(read.length);
        read.func.call(this, smallerBuf.slice(0, read.length));
      } else {
        this._buffered -= smallerBuf.length;
        this._buffers.shift();
        read.func.call(this, smallerBuf);
      }
    };
    ChunkStream.prototype._processRead = function(read) {
      this._reads.shift();
      let pos = 0;
      let count = 0;
      let data = Buffer.alloc(read.length);
      while (pos < read.length) {
        let buf = this._buffers[count++];
        let len = Math.min(buf.length, read.length - pos);
        buf.copy(data, pos, 0, len);
        pos += len;
        if (len !== buf.length) {
          this._buffers[--count] = buf.slice(len);
        }
      }
      if (count > 0) {
        this._buffers.splice(0, count);
      }
      this._buffered -= read.length;
      read.func.call(this, data);
    };
    ChunkStream.prototype._process = function() {
      try {
        while (this._buffered > 0 && this._reads && this._reads.length > 0) {
          let read = this._reads[0];
          if (read.allowLess) {
            this._processReadAllowingLess(read);
          } else if (this._buffered >= read.length) {
            this._processRead(read);
          } else {
            break;
          }
        }
        if (this._buffers && !this.writable) {
          this._end();
        }
      } catch (ex) {
        this.emit("error", ex);
      }
    };
  }
});

// node_modules/pngjs/lib/interlace.js
var require_interlace = __commonJS({
  "node_modules/pngjs/lib/interlace.js"(exports2) {
    "use strict";
    var imagePasses = [
      {
        // pass 1 - 1px
        x: [0],
        y: [0]
      },
      {
        // pass 2 - 1px
        x: [4],
        y: [0]
      },
      {
        // pass 3 - 2px
        x: [0, 4],
        y: [4]
      },
      {
        // pass 4 - 4px
        x: [2, 6],
        y: [0, 4]
      },
      {
        // pass 5 - 8px
        x: [0, 2, 4, 6],
        y: [2, 6]
      },
      {
        // pass 6 - 16px
        x: [1, 3, 5, 7],
        y: [0, 2, 4, 6]
      },
      {
        // pass 7 - 32px
        x: [0, 1, 2, 3, 4, 5, 6, 7],
        y: [1, 3, 5, 7]
      }
    ];
    exports2.getImagePasses = function(width, height) {
      let images = [];
      let xLeftOver = width % 8;
      let yLeftOver = height % 8;
      let xRepeats = (width - xLeftOver) / 8;
      let yRepeats = (height - yLeftOver) / 8;
      for (let i = 0; i < imagePasses.length; i++) {
        let pass = imagePasses[i];
        let passWidth = xRepeats * pass.x.length;
        let passHeight = yRepeats * pass.y.length;
        for (let j = 0; j < pass.x.length; j++) {
          if (pass.x[j] < xLeftOver) {
            passWidth++;
          } else {
            break;
          }
        }
        for (let j = 0; j < pass.y.length; j++) {
          if (pass.y[j] < yLeftOver) {
            passHeight++;
          } else {
            break;
          }
        }
        if (passWidth > 0 && passHeight > 0) {
          images.push({ width: passWidth, height: passHeight, index: i });
        }
      }
      return images;
    };
    exports2.getInterlaceIterator = function(width) {
      return function(x, y, pass) {
        let outerXLeftOver = x % imagePasses[pass].x.length;
        let outerX = (x - outerXLeftOver) / imagePasses[pass].x.length * 8 + imagePasses[pass].x[outerXLeftOver];
        let outerYLeftOver = y % imagePasses[pass].y.length;
        let outerY = (y - outerYLeftOver) / imagePasses[pass].y.length * 8 + imagePasses[pass].y[outerYLeftOver];
        return outerX * 4 + outerY * width * 4;
      };
    };
  }
});

// node_modules/pngjs/lib/paeth-predictor.js
var require_paeth_predictor = __commonJS({
  "node_modules/pngjs/lib/paeth-predictor.js"(exports2, module2) {
    "use strict";
    module2.exports = function paethPredictor(left, above, upLeft) {
      let paeth = left + above - upLeft;
      let pLeft = Math.abs(paeth - left);
      let pAbove = Math.abs(paeth - above);
      let pUpLeft = Math.abs(paeth - upLeft);
      if (pLeft <= pAbove && pLeft <= pUpLeft) {
        return left;
      }
      if (pAbove <= pUpLeft) {
        return above;
      }
      return upLeft;
    };
  }
});

// node_modules/pngjs/lib/filter-parse.js
var require_filter_parse = __commonJS({
  "node_modules/pngjs/lib/filter-parse.js"(exports2, module2) {
    "use strict";
    var interlaceUtils = require_interlace();
    var paethPredictor = require_paeth_predictor();
    function getByteWidth(width, bpp, depth) {
      let byteWidth = width * bpp;
      if (depth !== 8) {
        byteWidth = Math.ceil(byteWidth / (8 / depth));
      }
      return byteWidth;
    }
    var Filter = module2.exports = function(bitmapInfo, dependencies) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let interlace = bitmapInfo.interlace;
      let bpp = bitmapInfo.bpp;
      let depth = bitmapInfo.depth;
      this.read = dependencies.read;
      this.write = dependencies.write;
      this.complete = dependencies.complete;
      this._imageIndex = 0;
      this._images = [];
      if (interlace) {
        let passes = interlaceUtils.getImagePasses(width, height);
        for (let i = 0; i < passes.length; i++) {
          this._images.push({
            byteWidth: getByteWidth(passes[i].width, bpp, depth),
            height: passes[i].height,
            lineIndex: 0
          });
        }
      } else {
        this._images.push({
          byteWidth: getByteWidth(width, bpp, depth),
          height,
          lineIndex: 0
        });
      }
      if (depth === 8) {
        this._xComparison = bpp;
      } else if (depth === 16) {
        this._xComparison = bpp * 2;
      } else {
        this._xComparison = 1;
      }
    };
    Filter.prototype.start = function() {
      this.read(
        this._images[this._imageIndex].byteWidth + 1,
        this._reverseFilterLine.bind(this)
      );
    };
    Filter.prototype._unFilterType1 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f1Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        unfilteredLine[x] = rawByte + f1Left;
      }
    };
    Filter.prototype._unFilterType2 = function(rawData, unfilteredLine, byteWidth) {
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f2Up = lastLine ? lastLine[x] : 0;
        unfilteredLine[x] = rawByte + f2Up;
      }
    };
    Filter.prototype._unFilterType3 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f3Up = lastLine ? lastLine[x] : 0;
        let f3Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f3Add = Math.floor((f3Left + f3Up) / 2);
        unfilteredLine[x] = rawByte + f3Add;
      }
    };
    Filter.prototype._unFilterType4 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f4Up = lastLine ? lastLine[x] : 0;
        let f4Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f4UpLeft = x > xBiggerThan && lastLine ? lastLine[x - xComparison] : 0;
        let f4Add = paethPredictor(f4Left, f4Up, f4UpLeft);
        unfilteredLine[x] = rawByte + f4Add;
      }
    };
    Filter.prototype._reverseFilterLine = function(rawData) {
      let filter = rawData[0];
      let unfilteredLine;
      let currentImage = this._images[this._imageIndex];
      let byteWidth = currentImage.byteWidth;
      if (filter === 0) {
        unfilteredLine = rawData.slice(1, byteWidth + 1);
      } else {
        unfilteredLine = Buffer.alloc(byteWidth);
        switch (filter) {
          case 1:
            this._unFilterType1(rawData, unfilteredLine, byteWidth);
            break;
          case 2:
            this._unFilterType2(rawData, unfilteredLine, byteWidth);
            break;
          case 3:
            this._unFilterType3(rawData, unfilteredLine, byteWidth);
            break;
          case 4:
            this._unFilterType4(rawData, unfilteredLine, byteWidth);
            break;
          default:
            throw new Error("Unrecognised filter type - " + filter);
        }
      }
      this.write(unfilteredLine);
      currentImage.lineIndex++;
      if (currentImage.lineIndex >= currentImage.height) {
        this._lastLine = null;
        this._imageIndex++;
        currentImage = this._images[this._imageIndex];
      } else {
        this._lastLine = unfilteredLine;
      }
      if (currentImage) {
        this.read(currentImage.byteWidth + 1, this._reverseFilterLine.bind(this));
      } else {
        this._lastLine = null;
        this.complete();
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-async.js
var require_filter_parse_async = __commonJS({
  "node_modules/pngjs/lib/filter-parse-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var ChunkStream = require_chunkstream();
    var Filter = require_filter_parse();
    var FilterAsync = module2.exports = function(bitmapInfo) {
      ChunkStream.call(this);
      let buffers = [];
      let that = this;
      this._filter = new Filter(bitmapInfo, {
        read: this.read.bind(this),
        write: function(buffer) {
          buffers.push(buffer);
        },
        complete: function() {
          that.emit("complete", Buffer.concat(buffers));
        }
      });
      this._filter.start();
    };
    util.inherits(FilterAsync, ChunkStream);
  }
});

// node_modules/pngjs/lib/constants.js
var require_constants = __commonJS({
  "node_modules/pngjs/lib/constants.js"(exports2, module2) {
    "use strict";
    module2.exports = {
      PNG_SIGNATURE: [137, 80, 78, 71, 13, 10, 26, 10],
      TYPE_IHDR: 1229472850,
      TYPE_IEND: 1229278788,
      TYPE_IDAT: 1229209940,
      TYPE_PLTE: 1347179589,
      TYPE_tRNS: 1951551059,
      // eslint-disable-line camelcase
      TYPE_gAMA: 1732332865,
      // eslint-disable-line camelcase
      // color-type bits
      COLORTYPE_GRAYSCALE: 0,
      COLORTYPE_PALETTE: 1,
      COLORTYPE_COLOR: 2,
      COLORTYPE_ALPHA: 4,
      // e.g. grayscale and alpha
      // color-type combinations
      COLORTYPE_PALETTE_COLOR: 3,
      COLORTYPE_COLOR_ALPHA: 6,
      COLORTYPE_TO_BPP_MAP: {
        0: 1,
        2: 3,
        3: 1,
        4: 2,
        6: 4
      },
      GAMMA_DIVISION: 1e5
    };
  }
});

// node_modules/pngjs/lib/crc.js
var require_crc = __commonJS({
  "node_modules/pngjs/lib/crc.js"(exports2, module2) {
    "use strict";
    var crcTable = [];
    (function() {
      for (let i = 0; i < 256; i++) {
        let currentCrc = i;
        for (let j = 0; j < 8; j++) {
          if (currentCrc & 1) {
            currentCrc = 3988292384 ^ currentCrc >>> 1;
          } else {
            currentCrc = currentCrc >>> 1;
          }
        }
        crcTable[i] = currentCrc;
      }
    })();
    var CrcCalculator = module2.exports = function() {
      this._crc = -1;
    };
    CrcCalculator.prototype.write = function(data) {
      for (let i = 0; i < data.length; i++) {
        this._crc = crcTable[(this._crc ^ data[i]) & 255] ^ this._crc >>> 8;
      }
      return true;
    };
    CrcCalculator.prototype.crc32 = function() {
      return this._crc ^ -1;
    };
    CrcCalculator.crc32 = function(buf) {
      let crc = -1;
      for (let i = 0; i < buf.length; i++) {
        crc = crcTable[(crc ^ buf[i]) & 255] ^ crc >>> 8;
      }
      return crc ^ -1;
    };
  }
});

// node_modules/pngjs/lib/parser.js
var require_parser = __commonJS({
  "node_modules/pngjs/lib/parser.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    var CrcCalculator = require_crc();
    var Parser = module2.exports = function(options, dependencies) {
      this._options = options;
      options.checkCRC = options.checkCRC !== false;
      this._hasIHDR = false;
      this._hasIEND = false;
      this._emittedHeadersFinished = false;
      this._palette = [];
      this._colorType = 0;
      this._chunks = {};
      this._chunks[constants.TYPE_IHDR] = this._handleIHDR.bind(this);
      this._chunks[constants.TYPE_IEND] = this._handleIEND.bind(this);
      this._chunks[constants.TYPE_IDAT] = this._handleIDAT.bind(this);
      this._chunks[constants.TYPE_PLTE] = this._handlePLTE.bind(this);
      this._chunks[constants.TYPE_tRNS] = this._handleTRNS.bind(this);
      this._chunks[constants.TYPE_gAMA] = this._handleGAMA.bind(this);
      this.read = dependencies.read;
      this.error = dependencies.error;
      this.metadata = dependencies.metadata;
      this.gamma = dependencies.gamma;
      this.transColor = dependencies.transColor;
      this.palette = dependencies.palette;
      this.parsed = dependencies.parsed;
      this.inflateData = dependencies.inflateData;
      this.finished = dependencies.finished;
      this.simpleTransparency = dependencies.simpleTransparency;
      this.headersFinished = dependencies.headersFinished || function() {
      };
    };
    Parser.prototype.start = function() {
      this.read(constants.PNG_SIGNATURE.length, this._parseSignature.bind(this));
    };
    Parser.prototype._parseSignature = function(data) {
      let signature = constants.PNG_SIGNATURE;
      for (let i = 0; i < signature.length; i++) {
        if (data[i] !== signature[i]) {
          this.error(new Error("Invalid file signature"));
          return;
        }
      }
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._parseChunkBegin = function(data) {
      let length = data.readUInt32BE(0);
      let type = data.readUInt32BE(4);
      let name = "";
      for (let i = 4; i < 8; i++) {
        name += String.fromCharCode(data[i]);
      }
      let ancillary = Boolean(data[4] & 32);
      if (!this._hasIHDR && type !== constants.TYPE_IHDR) {
        this.error(new Error("Expected IHDR on beggining"));
        return;
      }
      this._crc = new CrcCalculator();
      this._crc.write(Buffer.from(name));
      if (this._chunks[type]) {
        return this._chunks[type](length);
      }
      if (!ancillary) {
        this.error(new Error("Unsupported critical chunk type " + name));
        return;
      }
      this.read(length + 4, this._skipChunk.bind(this));
    };
    Parser.prototype._skipChunk = function() {
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._handleChunkEnd = function() {
      this.read(4, this._parseChunkEnd.bind(this));
    };
    Parser.prototype._parseChunkEnd = function(data) {
      let fileCrc = data.readInt32BE(0);
      let calcCrc = this._crc.crc32();
      if (this._options.checkCRC && calcCrc !== fileCrc) {
        this.error(new Error("Crc error - " + fileCrc + " - " + calcCrc));
        return;
      }
      if (!this._hasIEND) {
        this.read(8, this._parseChunkBegin.bind(this));
      }
    };
    Parser.prototype._handleIHDR = function(length) {
      this.read(length, this._parseIHDR.bind(this));
    };
    Parser.prototype._parseIHDR = function(data) {
      this._crc.write(data);
      let width = data.readUInt32BE(0);
      let height = data.readUInt32BE(4);
      let depth = data[8];
      let colorType = data[9];
      let compr = data[10];
      let filter = data[11];
      let interlace = data[12];
      if (depth !== 8 && depth !== 4 && depth !== 2 && depth !== 1 && depth !== 16) {
        this.error(new Error("Unsupported bit depth " + depth));
        return;
      }
      if (!(colorType in constants.COLORTYPE_TO_BPP_MAP)) {
        this.error(new Error("Unsupported color type"));
        return;
      }
      if (compr !== 0) {
        this.error(new Error("Unsupported compression method"));
        return;
      }
      if (filter !== 0) {
        this.error(new Error("Unsupported filter method"));
        return;
      }
      if (interlace !== 0 && interlace !== 1) {
        this.error(new Error("Unsupported interlace method"));
        return;
      }
      this._colorType = colorType;
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._colorType];
      this._hasIHDR = true;
      this.metadata({
        width,
        height,
        depth,
        interlace: Boolean(interlace),
        palette: Boolean(colorType & constants.COLORTYPE_PALETTE),
        color: Boolean(colorType & constants.COLORTYPE_COLOR),
        alpha: Boolean(colorType & constants.COLORTYPE_ALPHA),
        bpp,
        colorType
      });
      this._handleChunkEnd();
    };
    Parser.prototype._handlePLTE = function(length) {
      this.read(length, this._parsePLTE.bind(this));
    };
    Parser.prototype._parsePLTE = function(data) {
      this._crc.write(data);
      let entries = Math.floor(data.length / 3);
      for (let i = 0; i < entries; i++) {
        this._palette.push([data[i * 3], data[i * 3 + 1], data[i * 3 + 2], 255]);
      }
      this.palette(this._palette);
      this._handleChunkEnd();
    };
    Parser.prototype._handleTRNS = function(length) {
      this.simpleTransparency();
      this.read(length, this._parseTRNS.bind(this));
    };
    Parser.prototype._parseTRNS = function(data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR) {
        if (this._palette.length === 0) {
          this.error(new Error("Transparency chunk must be after palette"));
          return;
        }
        if (data.length > this._palette.length) {
          this.error(new Error("More transparent colors than palette size"));
          return;
        }
        for (let i = 0; i < data.length; i++) {
          this._palette[i][3] = data[i];
        }
        this.palette(this._palette);
      }
      if (this._colorType === constants.COLORTYPE_GRAYSCALE) {
        this.transColor([data.readUInt16BE(0)]);
      }
      if (this._colorType === constants.COLORTYPE_COLOR) {
        this.transColor([
          data.readUInt16BE(0),
          data.readUInt16BE(2),
          data.readUInt16BE(4)
        ]);
      }
      this._handleChunkEnd();
    };
    Parser.prototype._handleGAMA = function(length) {
      this.read(length, this._parseGAMA.bind(this));
    };
    Parser.prototype._parseGAMA = function(data) {
      this._crc.write(data);
      this.gamma(data.readUInt32BE(0) / constants.GAMMA_DIVISION);
      this._handleChunkEnd();
    };
    Parser.prototype._handleIDAT = function(length) {
      if (!this._emittedHeadersFinished) {
        this._emittedHeadersFinished = true;
        this.headersFinished();
      }
      this.read(-length, this._parseIDAT.bind(this, length));
    };
    Parser.prototype._parseIDAT = function(length, data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR && this._palette.length === 0) {
        throw new Error("Expected palette not found");
      }
      this.inflateData(data);
      let leftOverLength = length - data.length;
      if (leftOverLength > 0) {
        this._handleIDAT(leftOverLength);
      } else {
        this._handleChunkEnd();
      }
    };
    Parser.prototype._handleIEND = function(length) {
      this.read(length, this._parseIEND.bind(this));
    };
    Parser.prototype._parseIEND = function(data) {
      this._crc.write(data);
      this._hasIEND = true;
      this._handleChunkEnd();
      if (this.finished) {
        this.finished();
      }
    };
  }
});

// node_modules/pngjs/lib/bitmapper.js
var require_bitmapper = __commonJS({
  "node_modules/pngjs/lib/bitmapper.js"(exports2) {
    "use strict";
    var interlaceUtils = require_interlace();
    var pixelBppMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos === data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = 255;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 1 >= data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = data[rawPos + 1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 2 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = 255;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 3 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = data[rawPos + 3];
      }
    ];
    var pixelBppCustomMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = maxBit;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, pixelData, pxPos) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = pixelData[1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = maxBit;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, pixelData, pxPos) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = pixelData[3];
      }
    ];
    function bitRetriever(data, depth) {
      let leftOver = [];
      let i = 0;
      function split() {
        if (i === data.length) {
          throw new Error("Ran out of data");
        }
        let byte = data[i];
        i++;
        let byte8, byte7, byte6, byte5, byte4, byte3, byte2, byte1;
        switch (depth) {
          default:
            throw new Error("unrecognised depth");
          case 16:
            byte2 = data[i];
            i++;
            leftOver.push((byte << 8) + byte2);
            break;
          case 4:
            byte2 = byte & 15;
            byte1 = byte >> 4;
            leftOver.push(byte1, byte2);
            break;
          case 2:
            byte4 = byte & 3;
            byte3 = byte >> 2 & 3;
            byte2 = byte >> 4 & 3;
            byte1 = byte >> 6 & 3;
            leftOver.push(byte1, byte2, byte3, byte4);
            break;
          case 1:
            byte8 = byte & 1;
            byte7 = byte >> 1 & 1;
            byte6 = byte >> 2 & 1;
            byte5 = byte >> 3 & 1;
            byte4 = byte >> 4 & 1;
            byte3 = byte >> 5 & 1;
            byte2 = byte >> 6 & 1;
            byte1 = byte >> 7 & 1;
            leftOver.push(byte1, byte2, byte3, byte4, byte5, byte6, byte7, byte8);
            break;
        }
      }
      return {
        get: function(count) {
          while (leftOver.length < count) {
            split();
          }
          let returner = leftOver.slice(0, count);
          leftOver = leftOver.slice(count);
          return returner;
        },
        resetAfterLine: function() {
          leftOver.length = 0;
        },
        end: function() {
          if (i !== data.length) {
            throw new Error("extra data found");
          }
        }
      };
    }
    function mapImage8Bit(image, pxData, getPxPos, bpp, data, rawPos) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppMapper[bpp](pxData, data, pxPos, rawPos);
          rawPos += bpp;
        }
      }
      return rawPos;
    }
    function mapImageCustomBit(image, pxData, getPxPos, bpp, bits, maxBit) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pixelData = bits.get(bpp);
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppCustomMapper[bpp](pxData, pixelData, pxPos, maxBit);
        }
        bits.resetAfterLine();
      }
    }
    exports2.dataToBitMap = function(data, bitmapInfo) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let depth = bitmapInfo.depth;
      let bpp = bitmapInfo.bpp;
      let interlace = bitmapInfo.interlace;
      let bits;
      if (depth !== 8) {
        bits = bitRetriever(data, depth);
      }
      let pxData;
      if (depth <= 8) {
        pxData = Buffer.alloc(width * height * 4);
      } else {
        pxData = new Uint16Array(width * height * 4);
      }
      let maxBit = Math.pow(2, depth) - 1;
      let rawPos = 0;
      let images;
      let getPxPos;
      if (interlace) {
        images = interlaceUtils.getImagePasses(width, height);
        getPxPos = interlaceUtils.getInterlaceIterator(width, height);
      } else {
        let nonInterlacedPxPos = 0;
        getPxPos = function() {
          let returner = nonInterlacedPxPos;
          nonInterlacedPxPos += 4;
          return returner;
        };
        images = [{ width, height }];
      }
      for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
        if (depth === 8) {
          rawPos = mapImage8Bit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            data,
            rawPos
          );
        } else {
          mapImageCustomBit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            bits,
            maxBit
          );
        }
      }
      if (depth === 8) {
        if (rawPos !== data.length) {
          throw new Error("extra data found");
        }
      } else {
        bits.end();
      }
      return pxData;
    };
  }
});

// node_modules/pngjs/lib/format-normaliser.js
var require_format_normaliser = __commonJS({
  "node_modules/pngjs/lib/format-normaliser.js"(exports2, module2) {
    "use strict";
    function dePalette(indata, outdata, width, height, palette) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let color = palette[indata[pxPos]];
          if (!color) {
            throw new Error("index " + indata[pxPos] + " not in palette");
          }
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = color[i];
          }
          pxPos += 4;
        }
      }
    }
    function replaceTransparentColor(indata, outdata, width, height, transColor) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let makeTrans = false;
          if (transColor.length === 1) {
            if (transColor[0] === indata[pxPos]) {
              makeTrans = true;
            }
          } else if (transColor[0] === indata[pxPos] && transColor[1] === indata[pxPos + 1] && transColor[2] === indata[pxPos + 2]) {
            makeTrans = true;
          }
          if (makeTrans) {
            for (let i = 0; i < 4; i++) {
              outdata[pxPos + i] = 0;
            }
          }
          pxPos += 4;
        }
      }
    }
    function scaleDepth(indata, outdata, width, height, depth) {
      let maxOutSample = 255;
      let maxInSample = Math.pow(2, depth) - 1;
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = Math.floor(
              indata[pxPos + i] * maxOutSample / maxInSample + 0.5
            );
          }
          pxPos += 4;
        }
      }
    }
    module2.exports = function(indata, imageData) {
      let depth = imageData.depth;
      let width = imageData.width;
      let height = imageData.height;
      let colorType = imageData.colorType;
      let transColor = imageData.transColor;
      let palette = imageData.palette;
      let outdata = indata;
      if (colorType === 3) {
        dePalette(indata, outdata, width, height, palette);
      } else {
        if (transColor) {
          replaceTransparentColor(indata, outdata, width, height, transColor);
        }
        if (depth !== 8) {
          if (depth === 16) {
            outdata = Buffer.alloc(width * height * 4);
          }
          scaleDepth(indata, outdata, width, height, depth);
        }
      }
      return outdata;
    };
  }
});

// node_modules/pngjs/lib/parser-async.js
var require_parser_async = __commonJS({
  "node_modules/pngjs/lib/parser-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var zlib = require("zlib");
    var ChunkStream = require_chunkstream();
    var FilterAsync = require_filter_parse_async();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    var ParserAsync = module2.exports = function(options) {
      ChunkStream.call(this);
      this._parser = new Parser(options, {
        read: this.read.bind(this),
        error: this._handleError.bind(this),
        metadata: this._handleMetaData.bind(this),
        gamma: this.emit.bind(this, "gamma"),
        palette: this._handlePalette.bind(this),
        transColor: this._handleTransColor.bind(this),
        finished: this._finished.bind(this),
        inflateData: this._inflateData.bind(this),
        simpleTransparency: this._simpleTransparency.bind(this),
        headersFinished: this._headersFinished.bind(this)
      });
      this._options = options;
      this.writable = true;
      this._parser.start();
    };
    util.inherits(ParserAsync, ChunkStream);
    ParserAsync.prototype._handleError = function(err) {
      this.emit("error", err);
      this.writable = false;
      this.destroy();
      if (this._inflate && this._inflate.destroy) {
        this._inflate.destroy();
      }
      if (this._filter) {
        this._filter.destroy();
        this._filter.on("error", function() {
        });
      }
      this.errord = true;
    };
    ParserAsync.prototype._inflateData = function(data) {
      if (!this._inflate) {
        if (this._bitmapInfo.interlace) {
          this._inflate = zlib.createInflate();
          this._inflate.on("error", this.emit.bind(this, "error"));
          this._filter.on("complete", this._complete.bind(this));
          this._inflate.pipe(this._filter);
        } else {
          let rowSize = (this._bitmapInfo.width * this._bitmapInfo.bpp * this._bitmapInfo.depth + 7 >> 3) + 1;
          let imageSize = rowSize * this._bitmapInfo.height;
          let chunkSize = Math.max(imageSize, zlib.Z_MIN_CHUNK);
          this._inflate = zlib.createInflate({ chunkSize });
          let leftToInflate = imageSize;
          let emitError = this.emit.bind(this, "error");
          this._inflate.on("error", function(err) {
            if (!leftToInflate) {
              return;
            }
            emitError(err);
          });
          this._filter.on("complete", this._complete.bind(this));
          let filterWrite = this._filter.write.bind(this._filter);
          this._inflate.on("data", function(chunk) {
            if (!leftToInflate) {
              return;
            }
            if (chunk.length > leftToInflate) {
              chunk = chunk.slice(0, leftToInflate);
            }
            leftToInflate -= chunk.length;
            filterWrite(chunk);
          });
          this._inflate.on("end", this._filter.end.bind(this._filter));
        }
      }
      this._inflate.write(data);
    };
    ParserAsync.prototype._handleMetaData = function(metaData) {
      this._metaData = metaData;
      this._bitmapInfo = Object.create(metaData);
      this._filter = new FilterAsync(this._bitmapInfo);
    };
    ParserAsync.prototype._handleTransColor = function(transColor) {
      this._bitmapInfo.transColor = transColor;
    };
    ParserAsync.prototype._handlePalette = function(palette) {
      this._bitmapInfo.palette = palette;
    };
    ParserAsync.prototype._simpleTransparency = function() {
      this._metaData.alpha = true;
    };
    ParserAsync.prototype._headersFinished = function() {
      this.emit("metadata", this._metaData);
    };
    ParserAsync.prototype._finished = function() {
      if (this.errord) {
        return;
      }
      if (!this._inflate) {
        this.emit("error", "No Inflate block");
      } else {
        this._inflate.end();
      }
    };
    ParserAsync.prototype._complete = function(filteredData) {
      if (this.errord) {
        return;
      }
      let normalisedBitmapData;
      try {
        let bitmapData = bitmapper.dataToBitMap(filteredData, this._bitmapInfo);
        normalisedBitmapData = formatNormaliser(bitmapData, this._bitmapInfo);
        bitmapData = null;
      } catch (ex) {
        this._handleError(ex);
        return;
      }
      this.emit("parsed", normalisedBitmapData);
    };
  }
});

// node_modules/pngjs/lib/bitpacker.js
var require_bitpacker = __commonJS({
  "node_modules/pngjs/lib/bitpacker.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    module2.exports = function(dataIn, width, height, options) {
      let outHasAlpha = [constants.COLORTYPE_COLOR_ALPHA, constants.COLORTYPE_ALPHA].indexOf(
        options.colorType
      ) !== -1;
      if (options.colorType === options.inputColorType) {
        let bigEndian = (function() {
          let buffer = new ArrayBuffer(2);
          new DataView(buffer).setInt16(
            0,
            256,
            true
            /* littleEndian */
          );
          return new Int16Array(buffer)[0] !== 256;
        })();
        if (options.bitDepth === 8 || options.bitDepth === 16 && bigEndian) {
          return dataIn;
        }
      }
      let data = options.bitDepth !== 16 ? dataIn : new Uint16Array(dataIn.buffer);
      let maxValue = 255;
      let inBpp = constants.COLORTYPE_TO_BPP_MAP[options.inputColorType];
      if (inBpp === 4 && !options.inputHasAlpha) {
        inBpp = 3;
      }
      let outBpp = constants.COLORTYPE_TO_BPP_MAP[options.colorType];
      if (options.bitDepth === 16) {
        maxValue = 65535;
        outBpp *= 2;
      }
      let outData = Buffer.alloc(width * height * outBpp);
      let inIndex = 0;
      let outIndex = 0;
      let bgColor = options.bgColor || {};
      if (bgColor.red === void 0) {
        bgColor.red = maxValue;
      }
      if (bgColor.green === void 0) {
        bgColor.green = maxValue;
      }
      if (bgColor.blue === void 0) {
        bgColor.blue = maxValue;
      }
      function getRGBA() {
        let red;
        let green;
        let blue;
        let alpha = maxValue;
        switch (options.inputColorType) {
          case constants.COLORTYPE_COLOR_ALPHA:
            alpha = data[inIndex + 3];
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_COLOR:
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_ALPHA:
            alpha = data[inIndex + 1];
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          case constants.COLORTYPE_GRAYSCALE:
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          default:
            throw new Error(
              "input color type:" + options.inputColorType + " is not supported at present"
            );
        }
        if (options.inputHasAlpha) {
          if (!outHasAlpha) {
            alpha /= maxValue;
            red = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.red + alpha * red), 0),
              maxValue
            );
            green = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.green + alpha * green), 0),
              maxValue
            );
            blue = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.blue + alpha * blue), 0),
              maxValue
            );
          }
        }
        return { red, green, blue, alpha };
      }
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let rgba = getRGBA(data, inIndex);
          switch (options.colorType) {
            case constants.COLORTYPE_COLOR_ALPHA:
            case constants.COLORTYPE_COLOR:
              if (options.bitDepth === 8) {
                outData[outIndex] = rgba.red;
                outData[outIndex + 1] = rgba.green;
                outData[outIndex + 2] = rgba.blue;
                if (outHasAlpha) {
                  outData[outIndex + 3] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(rgba.red, outIndex);
                outData.writeUInt16BE(rgba.green, outIndex + 2);
                outData.writeUInt16BE(rgba.blue, outIndex + 4);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 6);
                }
              }
              break;
            case constants.COLORTYPE_ALPHA:
            case constants.COLORTYPE_GRAYSCALE: {
              let grayscale = (rgba.red + rgba.green + rgba.blue) / 3;
              if (options.bitDepth === 8) {
                outData[outIndex] = grayscale;
                if (outHasAlpha) {
                  outData[outIndex + 1] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(grayscale, outIndex);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 2);
                }
              }
              break;
            }
            default:
              throw new Error("unrecognised color Type " + options.colorType);
          }
          inIndex += inBpp;
          outIndex += outBpp;
        }
      }
      return outData;
    };
  }
});

// node_modules/pngjs/lib/filter-pack.js
var require_filter_pack = __commonJS({
  "node_modules/pngjs/lib/filter-pack.js"(exports2, module2) {
    "use strict";
    var paethPredictor = require_paeth_predictor();
    function filterNone(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        rawData[rawPos + x] = pxData[pxPos + x];
      }
    }
    function filterSumNone(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let i = pxPos; i < length; i++) {
        sum += Math.abs(pxData[i]);
      }
      return sum;
    }
    function filterSub(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumSub(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterUp(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - up;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumUp(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let x = pxPos; x < length; x++) {
        let up = pxPos > 0 ? pxData[x - byteWidth] : 0;
        let val = pxData[x] - up;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterAvg(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumAvg(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterPaeth(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumPaeth(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        sum += Math.abs(val);
      }
      return sum;
    }
    var filters = {
      0: filterNone,
      1: filterSub,
      2: filterUp,
      3: filterAvg,
      4: filterPaeth
    };
    var filterSums = {
      0: filterSumNone,
      1: filterSumSub,
      2: filterSumUp,
      3: filterSumAvg,
      4: filterSumPaeth
    };
    module2.exports = function(pxData, width, height, options, bpp) {
      let filterTypes;
      if (!("filterType" in options) || options.filterType === -1) {
        filterTypes = [0, 1, 2, 3, 4];
      } else if (typeof options.filterType === "number") {
        filterTypes = [options.filterType];
      } else {
        throw new Error("unrecognised filter types");
      }
      if (options.bitDepth === 16) {
        bpp *= 2;
      }
      let byteWidth = width * bpp;
      let rawPos = 0;
      let pxPos = 0;
      let rawData = Buffer.alloc((byteWidth + 1) * height);
      let sel = filterTypes[0];
      for (let y = 0; y < height; y++) {
        if (filterTypes.length > 1) {
          let min = Infinity;
          for (let i = 0; i < filterTypes.length; i++) {
            let sum = filterSums[filterTypes[i]](pxData, pxPos, byteWidth, bpp);
            if (sum < min) {
              sel = filterTypes[i];
              min = sum;
            }
          }
        }
        rawData[rawPos] = sel;
        rawPos++;
        filters[sel](pxData, pxPos, byteWidth, rawData, rawPos, bpp);
        rawPos += byteWidth;
        pxPos += byteWidth;
      }
      return rawData;
    };
  }
});

// node_modules/pngjs/lib/packer.js
var require_packer = __commonJS({
  "node_modules/pngjs/lib/packer.js"(exports2, module2) {
    "use strict";
    var constants = require_constants();
    var CrcStream = require_crc();
    var bitPacker = require_bitpacker();
    var filter = require_filter_pack();
    var zlib = require("zlib");
    var Packer = module2.exports = function(options) {
      this._options = options;
      options.deflateChunkSize = options.deflateChunkSize || 32 * 1024;
      options.deflateLevel = options.deflateLevel != null ? options.deflateLevel : 9;
      options.deflateStrategy = options.deflateStrategy != null ? options.deflateStrategy : 3;
      options.inputHasAlpha = options.inputHasAlpha != null ? options.inputHasAlpha : true;
      options.deflateFactory = options.deflateFactory || zlib.createDeflate;
      options.bitDepth = options.bitDepth || 8;
      options.colorType = typeof options.colorType === "number" ? options.colorType : constants.COLORTYPE_COLOR_ALPHA;
      options.inputColorType = typeof options.inputColorType === "number" ? options.inputColorType : constants.COLORTYPE_COLOR_ALPHA;
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.colorType) === -1) {
        throw new Error(
          "option color type:" + options.colorType + " is not supported at present"
        );
      }
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.inputColorType) === -1) {
        throw new Error(
          "option input color type:" + options.inputColorType + " is not supported at present"
        );
      }
      if (options.bitDepth !== 8 && options.bitDepth !== 16) {
        throw new Error(
          "option bit depth:" + options.bitDepth + " is not supported at present"
        );
      }
    };
    Packer.prototype.getDeflateOptions = function() {
      return {
        chunkSize: this._options.deflateChunkSize,
        level: this._options.deflateLevel,
        strategy: this._options.deflateStrategy
      };
    };
    Packer.prototype.createDeflate = function() {
      return this._options.deflateFactory(this.getDeflateOptions());
    };
    Packer.prototype.filterData = function(data, width, height) {
      let packedData = bitPacker(data, width, height, this._options);
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._options.colorType];
      let filteredData = filter(packedData, width, height, this._options, bpp);
      return filteredData;
    };
    Packer.prototype._packChunk = function(type, data) {
      let len = data ? data.length : 0;
      let buf = Buffer.alloc(len + 12);
      buf.writeUInt32BE(len, 0);
      buf.writeUInt32BE(type, 4);
      if (data) {
        data.copy(buf, 8);
      }
      buf.writeInt32BE(
        CrcStream.crc32(buf.slice(4, buf.length - 4)),
        buf.length - 4
      );
      return buf;
    };
    Packer.prototype.packGAMA = function(gamma) {
      let buf = Buffer.alloc(4);
      buf.writeUInt32BE(Math.floor(gamma * constants.GAMMA_DIVISION), 0);
      return this._packChunk(constants.TYPE_gAMA, buf);
    };
    Packer.prototype.packIHDR = function(width, height) {
      let buf = Buffer.alloc(13);
      buf.writeUInt32BE(width, 0);
      buf.writeUInt32BE(height, 4);
      buf[8] = this._options.bitDepth;
      buf[9] = this._options.colorType;
      buf[10] = 0;
      buf[11] = 0;
      buf[12] = 0;
      return this._packChunk(constants.TYPE_IHDR, buf);
    };
    Packer.prototype.packIDAT = function(data) {
      return this._packChunk(constants.TYPE_IDAT, data);
    };
    Packer.prototype.packIEND = function() {
      return this._packChunk(constants.TYPE_IEND, null);
    };
  }
});

// node_modules/pngjs/lib/packer-async.js
var require_packer_async = __commonJS({
  "node_modules/pngjs/lib/packer-async.js"(exports2, module2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var constants = require_constants();
    var Packer = require_packer();
    var PackerAsync = module2.exports = function(opt) {
      Stream.call(this);
      let options = opt || {};
      this._packer = new Packer(options);
      this._deflate = this._packer.createDeflate();
      this.readable = true;
    };
    util.inherits(PackerAsync, Stream);
    PackerAsync.prototype.pack = function(data, width, height, gamma) {
      this.emit("data", Buffer.from(constants.PNG_SIGNATURE));
      this.emit("data", this._packer.packIHDR(width, height));
      if (gamma) {
        this.emit("data", this._packer.packGAMA(gamma));
      }
      let filteredData = this._packer.filterData(data, width, height);
      this._deflate.on("error", this.emit.bind(this, "error"));
      this._deflate.on(
        "data",
        function(compressedData) {
          this.emit("data", this._packer.packIDAT(compressedData));
        }.bind(this)
      );
      this._deflate.on(
        "end",
        function() {
          this.emit("data", this._packer.packIEND());
          this.emit("end");
        }.bind(this)
      );
      this._deflate.end(filteredData);
    };
  }
});

// node_modules/pngjs/lib/sync-inflate.js
var require_sync_inflate = __commonJS({
  "node_modules/pngjs/lib/sync-inflate.js"(exports2, module2) {
    "use strict";
    var assert = require("assert").ok;
    var zlib = require("zlib");
    var util = require("util");
    var kMaxLength = require("buffer").kMaxLength;
    function Inflate(opts) {
      if (!(this instanceof Inflate)) {
        return new Inflate(opts);
      }
      if (opts && opts.chunkSize < zlib.Z_MIN_CHUNK) {
        opts.chunkSize = zlib.Z_MIN_CHUNK;
      }
      zlib.Inflate.call(this, opts);
      this._offset = this._offset === void 0 ? this._outOffset : this._offset;
      this._buffer = this._buffer || this._outBuffer;
      if (opts && opts.maxLength != null) {
        this._maxLength = opts.maxLength;
      }
    }
    function createInflate(opts) {
      return new Inflate(opts);
    }
    function _close(engine, callback) {
      if (callback) {
        process.nextTick(callback);
      }
      if (!engine._handle) {
        return;
      }
      engine._handle.close();
      engine._handle = null;
    }
    Inflate.prototype._processChunk = function(chunk, flushFlag, asyncCb) {
      if (typeof asyncCb === "function") {
        return zlib.Inflate._processChunk.call(this, chunk, flushFlag, asyncCb);
      }
      let self2 = this;
      let availInBefore = chunk && chunk.length;
      let availOutBefore = this._chunkSize - this._offset;
      let leftToInflate = this._maxLength;
      let inOff = 0;
      let buffers = [];
      let nread = 0;
      let error;
      this.on("error", function(err) {
        error = err;
      });
      function handleChunk(availInAfter, availOutAfter) {
        if (self2._hadError) {
          return;
        }
        let have = availOutBefore - availOutAfter;
        assert(have >= 0, "have should not go down");
        if (have > 0) {
          let out = self2._buffer.slice(self2._offset, self2._offset + have);
          self2._offset += have;
          if (out.length > leftToInflate) {
            out = out.slice(0, leftToInflate);
          }
          buffers.push(out);
          nread += out.length;
          leftToInflate -= out.length;
          if (leftToInflate === 0) {
            return false;
          }
        }
        if (availOutAfter === 0 || self2._offset >= self2._chunkSize) {
          availOutBefore = self2._chunkSize;
          self2._offset = 0;
          self2._buffer = Buffer.allocUnsafe(self2._chunkSize);
        }
        if (availOutAfter === 0) {
          inOff += availInBefore - availInAfter;
          availInBefore = availInAfter;
          return true;
        }
        return false;
      }
      assert(this._handle, "zlib binding closed");
      let res;
      do {
        res = this._handle.writeSync(
          flushFlag,
          chunk,
          // in
          inOff,
          // in_off
          availInBefore,
          // in_len
          this._buffer,
          // out
          this._offset,
          //out_off
          availOutBefore
        );
        res = res || this._writeState;
      } while (!this._hadError && handleChunk(res[0], res[1]));
      if (this._hadError) {
        throw error;
      }
      if (nread >= kMaxLength) {
        _close(this);
        throw new RangeError(
          "Cannot create final Buffer. It would be larger than 0x" + kMaxLength.toString(16) + " bytes"
        );
      }
      let buf = Buffer.concat(buffers, nread);
      _close(this);
      return buf;
    };
    util.inherits(Inflate, zlib.Inflate);
    function zlibBufferSync(engine, buffer) {
      if (typeof buffer === "string") {
        buffer = Buffer.from(buffer);
      }
      if (!(buffer instanceof Buffer)) {
        throw new TypeError("Not a string or buffer");
      }
      let flushFlag = engine._finishFlushFlag;
      if (flushFlag == null) {
        flushFlag = zlib.Z_FINISH;
      }
      return engine._processChunk(buffer, flushFlag);
    }
    function inflateSync(buffer, opts) {
      return zlibBufferSync(new Inflate(opts), buffer);
    }
    module2.exports = exports2 = inflateSync;
    exports2.Inflate = Inflate;
    exports2.createInflate = createInflate;
    exports2.inflateSync = inflateSync;
  }
});

// node_modules/pngjs/lib/sync-reader.js
var require_sync_reader = __commonJS({
  "node_modules/pngjs/lib/sync-reader.js"(exports2, module2) {
    "use strict";
    var SyncReader = module2.exports = function(buffer) {
      this._buffer = buffer;
      this._reads = [];
    };
    SyncReader.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
    };
    SyncReader.prototype.process = function() {
      while (this._reads.length > 0 && this._buffer.length) {
        let read = this._reads[0];
        if (this._buffer.length && (this._buffer.length >= read.length || read.allowLess)) {
          this._reads.shift();
          let buf = this._buffer;
          this._buffer = buf.slice(read.length);
          read.func.call(this, buf.slice(0, read.length));
        } else {
          break;
        }
      }
      if (this._reads.length > 0) {
        return new Error("There are some read requests waitng on finished stream");
      }
      if (this._buffer.length > 0) {
        return new Error("unrecognised content at end of stream");
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-sync.js
var require_filter_parse_sync = __commonJS({
  "node_modules/pngjs/lib/filter-parse-sync.js"(exports2) {
    "use strict";
    var SyncReader = require_sync_reader();
    var Filter = require_filter_parse();
    exports2.process = function(inBuffer, bitmapInfo) {
      let outBuffers = [];
      let reader = new SyncReader(inBuffer);
      let filter = new Filter(bitmapInfo, {
        read: reader.read.bind(reader),
        write: function(bufferPart) {
          outBuffers.push(bufferPart);
        },
        complete: function() {
        }
      });
      filter.start();
      reader.process();
      return Buffer.concat(outBuffers);
    };
  }
});

// node_modules/pngjs/lib/parser-sync.js
var require_parser_sync = __commonJS({
  "node_modules/pngjs/lib/parser-sync.js"(exports2, module2) {
    "use strict";
    var hasSyncZlib = true;
    var zlib = require("zlib");
    var inflateSync = require_sync_inflate();
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var SyncReader = require_sync_reader();
    var FilterSync = require_filter_parse_sync();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    module2.exports = function(buffer, options) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let err;
      function handleError(_err_) {
        err = _err_;
      }
      let metaData;
      function handleMetaData(_metaData_) {
        metaData = _metaData_;
      }
      function handleTransColor(transColor) {
        metaData.transColor = transColor;
      }
      function handlePalette(palette) {
        metaData.palette = palette;
      }
      function handleSimpleTransparency() {
        metaData.alpha = true;
      }
      let gamma;
      function handleGamma(_gamma_) {
        gamma = _gamma_;
      }
      let inflateDataList = [];
      function handleInflateData(inflatedData2) {
        inflateDataList.push(inflatedData2);
      }
      let reader = new SyncReader(buffer);
      let parser = new Parser(options, {
        read: reader.read.bind(reader),
        error: handleError,
        metadata: handleMetaData,
        gamma: handleGamma,
        palette: handlePalette,
        transColor: handleTransColor,
        inflateData: handleInflateData,
        simpleTransparency: handleSimpleTransparency
      });
      parser.start();
      reader.process();
      if (err) {
        throw err;
      }
      let inflateData = Buffer.concat(inflateDataList);
      inflateDataList.length = 0;
      let inflatedData;
      if (metaData.interlace) {
        inflatedData = zlib.inflateSync(inflateData);
      } else {
        let rowSize = (metaData.width * metaData.bpp * metaData.depth + 7 >> 3) + 1;
        let imageSize = rowSize * metaData.height;
        inflatedData = inflateSync(inflateData, {
          chunkSize: imageSize,
          maxLength: imageSize
        });
      }
      inflateData = null;
      if (!inflatedData || !inflatedData.length) {
        throw new Error("bad png - invalid inflate data response");
      }
      let unfilteredData = FilterSync.process(inflatedData, metaData);
      inflateData = null;
      let bitmapData = bitmapper.dataToBitMap(unfilteredData, metaData);
      unfilteredData = null;
      let normalisedBitmapData = formatNormaliser(bitmapData, metaData);
      metaData.data = normalisedBitmapData;
      metaData.gamma = gamma || 0;
      return metaData;
    };
  }
});

// node_modules/pngjs/lib/packer-sync.js
var require_packer_sync = __commonJS({
  "node_modules/pngjs/lib/packer-sync.js"(exports2, module2) {
    "use strict";
    var hasSyncZlib = true;
    var zlib = require("zlib");
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var constants = require_constants();
    var Packer = require_packer();
    module2.exports = function(metaData, opt) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let options = opt || {};
      let packer = new Packer(options);
      let chunks = [];
      chunks.push(Buffer.from(constants.PNG_SIGNATURE));
      chunks.push(packer.packIHDR(metaData.width, metaData.height));
      if (metaData.gamma) {
        chunks.push(packer.packGAMA(metaData.gamma));
      }
      let filteredData = packer.filterData(
        metaData.data,
        metaData.width,
        metaData.height
      );
      let compressedData = zlib.deflateSync(
        filteredData,
        packer.getDeflateOptions()
      );
      filteredData = null;
      if (!compressedData || !compressedData.length) {
        throw new Error("bad png - invalid compressed data response");
      }
      chunks.push(packer.packIDAT(compressedData));
      chunks.push(packer.packIEND());
      return Buffer.concat(chunks);
    };
  }
});

// node_modules/pngjs/lib/png-sync.js
var require_png_sync = __commonJS({
  "node_modules/pngjs/lib/png-sync.js"(exports2) {
    "use strict";
    var parse = require_parser_sync();
    var pack = require_packer_sync();
    exports2.read = function(buffer, options) {
      return parse(buffer, options || {});
    };
    exports2.write = function(png, options) {
      return pack(png, options);
    };
  }
});

// node_modules/pngjs/lib/png.js
var require_png = __commonJS({
  "node_modules/pngjs/lib/png.js"(exports2) {
    "use strict";
    var util = require("util");
    var Stream = require("stream");
    var Parser = require_parser_async();
    var Packer = require_packer_async();
    var PNGSync = require_png_sync();
    var PNG = exports2.PNG = function(options) {
      Stream.call(this);
      options = options || {};
      this.width = options.width | 0;
      this.height = options.height | 0;
      this.data = this.width > 0 && this.height > 0 ? Buffer.alloc(4 * this.width * this.height) : null;
      if (options.fill && this.data) {
        this.data.fill(0);
      }
      this.gamma = 0;
      this.readable = this.writable = true;
      this._parser = new Parser(options);
      this._parser.on("error", this.emit.bind(this, "error"));
      this._parser.on("close", this._handleClose.bind(this));
      this._parser.on("metadata", this._metadata.bind(this));
      this._parser.on("gamma", this._gamma.bind(this));
      this._parser.on(
        "parsed",
        function(data) {
          this.data = data;
          this.emit("parsed", data);
        }.bind(this)
      );
      this._packer = new Packer(options);
      this._packer.on("data", this.emit.bind(this, "data"));
      this._packer.on("end", this.emit.bind(this, "end"));
      this._parser.on("close", this._handleClose.bind(this));
      this._packer.on("error", this.emit.bind(this, "error"));
    };
    util.inherits(PNG, Stream);
    PNG.sync = PNGSync;
    PNG.prototype.pack = function() {
      if (!this.data || !this.data.length) {
        this.emit("error", "No data provided");
        return this;
      }
      process.nextTick(
        function() {
          this._packer.pack(this.data, this.width, this.height, this.gamma);
        }.bind(this)
      );
      return this;
    };
    PNG.prototype.parse = function(data, callback) {
      if (callback) {
        let onParsed, onError;
        onParsed = function(parsedData) {
          this.removeListener("error", onError);
          this.data = parsedData;
          callback(null, this);
        }.bind(this);
        onError = function(err) {
          this.removeListener("parsed", onParsed);
          callback(err, null);
        }.bind(this);
        this.once("parsed", onParsed);
        this.once("error", onError);
      }
      this.end(data);
      return this;
    };
    PNG.prototype.write = function(data) {
      this._parser.write(data);
      return true;
    };
    PNG.prototype.end = function(data) {
      this._parser.end(data);
    };
    PNG.prototype._metadata = function(metadata) {
      this.width = metadata.width;
      this.height = metadata.height;
      this.emit("metadata", metadata);
    };
    PNG.prototype._gamma = function(gamma) {
      this.gamma = gamma;
    };
    PNG.prototype._handleClose = function() {
      if (!this._parser.writable && !this._packer.readable) {
        this.emit("close");
      }
    };
    PNG.bitblt = function(src, dst, srcX, srcY, width, height, deltaX, deltaY) {
      srcX |= 0;
      srcY |= 0;
      width |= 0;
      height |= 0;
      deltaX |= 0;
      deltaY |= 0;
      if (srcX > src.width || srcY > src.height || srcX + width > src.width || srcY + height > src.height) {
        throw new Error("bitblt reading outside image");
      }
      if (deltaX > dst.width || deltaY > dst.height || deltaX + width > dst.width || deltaY + height > dst.height) {
        throw new Error("bitblt writing outside image");
      }
      for (let y = 0; y < height; y++) {
        src.data.copy(
          dst.data,
          (deltaY + y) * dst.width + deltaX << 2,
          (srcY + y) * src.width + srcX << 2,
          (srcY + y) * src.width + srcX + width << 2
        );
      }
    };
    PNG.prototype.bitblt = function(dst, srcX, srcY, width, height, deltaX, deltaY) {
      PNG.bitblt(this, dst, srcX, srcY, width, height, deltaX, deltaY);
      return this;
    };
    PNG.adjustGamma = function(src) {
      if (src.gamma) {
        for (let y = 0; y < src.height; y++) {
          for (let x = 0; x < src.width; x++) {
            let idx = src.width * y + x << 2;
            for (let i = 0; i < 3; i++) {
              let sample = src.data[idx + i] / 255;
              sample = Math.pow(sample, 1 / 2.2 / src.gamma);
              src.data[idx + i] = Math.round(sample * 255);
            }
          }
        }
        src.gamma = 0;
      }
    };
    PNG.prototype.adjustGamma = function() {
      PNG.adjustGamma(this);
    };
  }
});

// node_modules/qrcode/lib/renderer/utils.js
var require_utils2 = __commonJS({
  "node_modules/qrcode/lib/renderer/utils.js"(exports2) {
    function hex2rgba(hex) {
      if (typeof hex === "number") {
        hex = hex.toString();
      }
      if (typeof hex !== "string") {
        throw new Error("Color should be defined as hex string");
      }
      let hexCode = hex.slice().replace("#", "").split("");
      if (hexCode.length < 3 || hexCode.length === 5 || hexCode.length > 8) {
        throw new Error("Invalid hex color: " + hex);
      }
      if (hexCode.length === 3 || hexCode.length === 4) {
        hexCode = Array.prototype.concat.apply([], hexCode.map(function(c) {
          return [c, c];
        }));
      }
      if (hexCode.length === 6) hexCode.push("F", "F");
      const hexValue = parseInt(hexCode.join(""), 16);
      return {
        r: hexValue >> 24 & 255,
        g: hexValue >> 16 & 255,
        b: hexValue >> 8 & 255,
        a: hexValue & 255,
        hex: "#" + hexCode.slice(0, 6).join("")
      };
    }
    exports2.getOptions = function getOptions(options) {
      if (!options) options = {};
      if (!options.color) options.color = {};
      const margin = typeof options.margin === "undefined" || options.margin === null || options.margin < 0 ? 4 : options.margin;
      const width = options.width && options.width >= 21 ? options.width : void 0;
      const scale = options.scale || 4;
      return {
        width,
        scale: width ? 4 : scale,
        margin,
        color: {
          dark: hex2rgba(options.color.dark || "#000000ff"),
          light: hex2rgba(options.color.light || "#ffffffff")
        },
        type: options.type,
        rendererOpts: options.rendererOpts || {}
      };
    };
    exports2.getScale = function getScale(qrSize, opts) {
      return opts.width && opts.width >= qrSize + opts.margin * 2 ? opts.width / (qrSize + opts.margin * 2) : opts.scale;
    };
    exports2.getImageWidth = function getImageWidth(qrSize, opts) {
      const scale = exports2.getScale(qrSize, opts);
      return Math.floor((qrSize + opts.margin * 2) * scale);
    };
    exports2.qrToImageData = function qrToImageData(imgData, qr, opts) {
      const size = qr.modules.size;
      const data = qr.modules.data;
      const scale = exports2.getScale(size, opts);
      const symbolSize = Math.floor((size + opts.margin * 2) * scale);
      const scaledMargin = opts.margin * scale;
      const palette = [opts.color.light, opts.color.dark];
      for (let i = 0; i < symbolSize; i++) {
        for (let j = 0; j < symbolSize; j++) {
          let posDst = (i * symbolSize + j) * 4;
          let pxColor = opts.color.light;
          if (i >= scaledMargin && j >= scaledMargin && i < symbolSize - scaledMargin && j < symbolSize - scaledMargin) {
            const iSrc = Math.floor((i - scaledMargin) / scale);
            const jSrc = Math.floor((j - scaledMargin) / scale);
            pxColor = palette[data[iSrc * size + jSrc] ? 1 : 0];
          }
          imgData[posDst++] = pxColor.r;
          imgData[posDst++] = pxColor.g;
          imgData[posDst++] = pxColor.b;
          imgData[posDst] = pxColor.a;
        }
      }
    };
  }
});

// node_modules/qrcode/lib/renderer/png.js
var require_png2 = __commonJS({
  "node_modules/qrcode/lib/renderer/png.js"(exports2) {
    var fs = require("fs");
    var PNG = require_png().PNG;
    var Utils = require_utils2();
    exports2.render = function render(qrData, options) {
      const opts = Utils.getOptions(options);
      const pngOpts = opts.rendererOpts;
      const size = Utils.getImageWidth(qrData.modules.size, opts);
      pngOpts.width = size;
      pngOpts.height = size;
      const pngImage = new PNG(pngOpts);
      Utils.qrToImageData(pngImage.data, qrData, opts);
      return pngImage;
    };
    exports2.renderToDataURL = function renderToDataURL(qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      exports2.renderToBuffer(qrData, options, function(err, output) {
        if (err) cb(err);
        let url = "data:image/png;base64,";
        url += output.toString("base64");
        cb(null, url);
      });
    };
    exports2.renderToBuffer = function renderToBuffer(qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      const png = exports2.render(qrData, options);
      const buffer = [];
      png.on("error", cb);
      png.on("data", function(data) {
        buffer.push(data);
      });
      png.on("end", function() {
        cb(null, Buffer.concat(buffer));
      });
      png.pack();
    };
    exports2.renderToFile = function renderToFile(path, qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      let called = false;
      const done = (...args) => {
        if (called) return;
        called = true;
        cb.apply(null, args);
      };
      const stream = fs.createWriteStream(path);
      stream.on("error", done);
      stream.on("close", done);
      exports2.renderToFileStream(stream, qrData, options);
    };
    exports2.renderToFileStream = function renderToFileStream(stream, qrData, options) {
      const png = exports2.render(qrData, options);
      png.pack().pipe(stream);
    };
  }
});

// node_modules/qrcode/lib/renderer/utf8.js
var require_utf8 = __commonJS({
  "node_modules/qrcode/lib/renderer/utf8.js"(exports2) {
    var Utils = require_utils2();
    var BLOCK_CHAR = {
      WW: " ",
      WB: "\u2584",
      BB: "\u2588",
      BW: "\u2580"
    };
    var INVERTED_BLOCK_CHAR = {
      BB: " ",
      BW: "\u2584",
      WW: "\u2588",
      WB: "\u2580"
    };
    function getBlockChar(top, bottom, blocks) {
      if (top && bottom) return blocks.BB;
      if (top && !bottom) return blocks.BW;
      if (!top && bottom) return blocks.WB;
      return blocks.WW;
    }
    exports2.render = function(qrData, options, cb) {
      const opts = Utils.getOptions(options);
      let blocks = BLOCK_CHAR;
      if (opts.color.dark.hex === "#ffffff" || opts.color.light.hex === "#000000") {
        blocks = INVERTED_BLOCK_CHAR;
      }
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      let output = "";
      let hMargin = Array(size + opts.margin * 2 + 1).join(blocks.WW);
      hMargin = Array(opts.margin / 2 + 1).join(hMargin + "\n");
      const vMargin = Array(opts.margin + 1).join(blocks.WW);
      output += hMargin;
      for (let i = 0; i < size; i += 2) {
        output += vMargin;
        for (let j = 0; j < size; j++) {
          const topModule = data[i * size + j];
          const bottomModule = data[(i + 1) * size + j];
          output += getBlockChar(topModule, bottomModule, blocks);
        }
        output += vMargin + "\n";
      }
      output += hMargin.slice(0, -1);
      if (typeof cb === "function") {
        cb(null, output);
      }
      return output;
    };
    exports2.renderToFile = function renderToFile(path, qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      const fs = require("fs");
      const utf8 = exports2.render(qrData, options);
      fs.writeFile(path, utf8, cb);
    };
  }
});

// node_modules/qrcode/lib/renderer/terminal/terminal.js
var require_terminal = __commonJS({
  "node_modules/qrcode/lib/renderer/terminal/terminal.js"(exports2) {
    exports2.render = function(qrData, options, cb) {
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      const black = "\x1B[40m  \x1B[0m";
      const white = "\x1B[47m  \x1B[0m";
      let output = "";
      const hMargin = Array(size + 3).join(white);
      const vMargin = Array(2).join(white);
      output += hMargin + "\n";
      for (let i = 0; i < size; ++i) {
        output += white;
        for (let j = 0; j < size; j++) {
          output += data[i * size + j] ? black : white;
        }
        output += vMargin + "\n";
      }
      output += hMargin + "\n";
      if (typeof cb === "function") {
        cb(null, output);
      }
      return output;
    };
  }
});

// node_modules/qrcode/lib/renderer/terminal/terminal-small.js
var require_terminal_small = __commonJS({
  "node_modules/qrcode/lib/renderer/terminal/terminal-small.js"(exports2) {
    var backgroundWhite = "\x1B[47m";
    var backgroundBlack = "\x1B[40m";
    var foregroundWhite = "\x1B[37m";
    var foregroundBlack = "\x1B[30m";
    var reset = "\x1B[0m";
    var lineSetupNormal = backgroundWhite + foregroundBlack;
    var lineSetupInverse = backgroundBlack + foregroundWhite;
    var createPalette = function(lineSetup, foregroundWhite2, foregroundBlack2) {
      return {
        // 1 ... white, 2 ... black, 0 ... transparent (default)
        "00": reset + " " + lineSetup,
        "01": reset + foregroundWhite2 + "\u2584" + lineSetup,
        "02": reset + foregroundBlack2 + "\u2584" + lineSetup,
        10: reset + foregroundWhite2 + "\u2580" + lineSetup,
        11: " ",
        12: "\u2584",
        20: reset + foregroundBlack2 + "\u2580" + lineSetup,
        21: "\u2580",
        22: "\u2588"
      };
    };
    var mkCodePixel = function(modules, size, x, y) {
      const sizePlus = size + 1;
      if (x >= sizePlus || y >= sizePlus || y < -1 || x < -1) return "0";
      if (x >= size || y >= size || y < 0 || x < 0) return "1";
      const idx = y * size + x;
      return modules[idx] ? "2" : "1";
    };
    var mkCode = function(modules, size, x, y) {
      return mkCodePixel(modules, size, x, y) + mkCodePixel(modules, size, x, y + 1);
    };
    exports2.render = function(qrData, options, cb) {
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      const inverse = !!(options && options.inverse);
      const lineSetup = options && options.inverse ? lineSetupInverse : lineSetupNormal;
      const white = inverse ? foregroundBlack : foregroundWhite;
      const black = inverse ? foregroundWhite : foregroundBlack;
      const palette = createPalette(lineSetup, white, black);
      const newLine = reset + "\n" + lineSetup;
      let output = lineSetup;
      for (let y = -1; y < size + 1; y += 2) {
        for (let x = -1; x < size; x++) {
          output += palette[mkCode(data, size, x, y)];
        }
        output += palette[mkCode(data, size, size, y)] + newLine;
      }
      output += reset;
      if (typeof cb === "function") {
        cb(null, output);
      }
      return output;
    };
  }
});

// node_modules/qrcode/lib/renderer/terminal.js
var require_terminal2 = __commonJS({
  "node_modules/qrcode/lib/renderer/terminal.js"(exports2) {
    var big = require_terminal();
    var small = require_terminal_small();
    exports2.render = function(qrData, options, cb) {
      if (options && options.small) {
        return small.render(qrData, options, cb);
      }
      return big.render(qrData, options, cb);
    };
  }
});

// node_modules/qrcode/lib/renderer/svg-tag.js
var require_svg_tag = __commonJS({
  "node_modules/qrcode/lib/renderer/svg-tag.js"(exports2) {
    var Utils = require_utils2();
    function getColorAttrib(color, attrib) {
      const alpha = color.a / 255;
      const str = attrib + '="' + color.hex + '"';
      return alpha < 1 ? str + " " + attrib + '-opacity="' + alpha.toFixed(2).slice(1) + '"' : str;
    }
    function svgCmd(cmd, x, y) {
      let str = cmd + x;
      if (typeof y !== "undefined") str += " " + y;
      return str;
    }
    function qrToPath(data, size, margin) {
      let path = "";
      let moveBy = 0;
      let newRow = false;
      let lineLength = 0;
      for (let i = 0; i < data.length; i++) {
        const col = Math.floor(i % size);
        const row = Math.floor(i / size);
        if (!col && !newRow) newRow = true;
        if (data[i]) {
          lineLength++;
          if (!(i > 0 && col > 0 && data[i - 1])) {
            path += newRow ? svgCmd("M", col + margin, 0.5 + row + margin) : svgCmd("m", moveBy, 0);
            moveBy = 0;
            newRow = false;
          }
          if (!(col + 1 < size && data[i + 1])) {
            path += svgCmd("h", lineLength);
            lineLength = 0;
          }
        } else {
          moveBy++;
        }
      }
      return path;
    }
    exports2.render = function render(qrData, options, cb) {
      const opts = Utils.getOptions(options);
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      const qrcodesize = size + opts.margin * 2;
      const bg = !opts.color.light.a ? "" : "<path " + getColorAttrib(opts.color.light, "fill") + ' d="M0 0h' + qrcodesize + "v" + qrcodesize + 'H0z"/>';
      const path = "<path " + getColorAttrib(opts.color.dark, "stroke") + ' d="' + qrToPath(data, size, opts.margin) + '"/>';
      const viewBox = 'viewBox="0 0 ' + qrcodesize + " " + qrcodesize + '"';
      const width = !opts.width ? "" : 'width="' + opts.width + '" height="' + opts.width + '" ';
      const svgTag = '<svg xmlns="http://www.w3.org/2000/svg" ' + width + viewBox + ' shape-rendering="crispEdges">' + bg + path + "</svg>\n";
      if (typeof cb === "function") {
        cb(null, svgTag);
      }
      return svgTag;
    };
  }
});

// node_modules/qrcode/lib/renderer/svg.js
var require_svg = __commonJS({
  "node_modules/qrcode/lib/renderer/svg.js"(exports2) {
    var svgTagRenderer = require_svg_tag();
    exports2.render = svgTagRenderer.render;
    exports2.renderToFile = function renderToFile(path, qrData, options, cb) {
      if (typeof cb === "undefined") {
        cb = options;
        options = void 0;
      }
      const fs = require("fs");
      const svgTag = exports2.render(qrData, options);
      const xmlStr = '<?xml version="1.0" encoding="utf-8"?><!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">' + svgTag;
      fs.writeFile(path, xmlStr, cb);
    };
  }
});

// node_modules/qrcode/lib/renderer/canvas.js
var require_canvas = __commonJS({
  "node_modules/qrcode/lib/renderer/canvas.js"(exports2) {
    var Utils = require_utils2();
    function clearCanvas(ctx, canvas, size) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!canvas.style) canvas.style = {};
      canvas.height = size;
      canvas.width = size;
      canvas.style.height = size + "px";
      canvas.style.width = size + "px";
    }
    function getCanvasElement() {
      try {
        return document.createElement("canvas");
      } catch (e) {
        throw new Error("You need to specify a canvas element");
      }
    }
    exports2.render = function render(qrData, canvas, options) {
      let opts = options;
      let canvasEl = canvas;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!canvas) {
        canvasEl = getCanvasElement();
      }
      opts = Utils.getOptions(opts);
      const size = Utils.getImageWidth(qrData.modules.size, opts);
      const ctx = canvasEl.getContext("2d");
      const image = ctx.createImageData(size, size);
      Utils.qrToImageData(image.data, qrData, opts);
      clearCanvas(ctx, canvasEl, size);
      ctx.putImageData(image, 0, 0);
      return canvasEl;
    };
    exports2.renderToDataURL = function renderToDataURL(qrData, canvas, options) {
      let opts = options;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!opts) opts = {};
      const canvasEl = exports2.render(qrData, canvas, opts);
      const type = opts.type || "image/png";
      const rendererOpts = opts.rendererOpts || {};
      return canvasEl.toDataURL(type, rendererOpts.quality);
    };
  }
});

// node_modules/qrcode/lib/browser.js
var require_browser = __commonJS({
  "node_modules/qrcode/lib/browser.js"(exports2) {
    var canPromise = require_can_promise();
    var QRCode2 = require_qrcode();
    var CanvasRenderer = require_canvas();
    var SvgRenderer = require_svg_tag();
    function renderCanvas(renderFunc, canvas, text, opts, cb) {
      const args = [].slice.call(arguments, 1);
      const argsNum = args.length;
      const isLastArgCb = typeof args[argsNum - 1] === "function";
      if (!isLastArgCb && !canPromise()) {
        throw new Error("Callback required as last argument");
      }
      if (isLastArgCb) {
        if (argsNum < 2) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 2) {
          cb = text;
          text = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 3) {
          if (canvas.getContext && typeof cb === "undefined") {
            cb = opts;
            opts = void 0;
          } else {
            cb = opts;
            opts = text;
            text = canvas;
            canvas = void 0;
          }
        }
      } else {
        if (argsNum < 1) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 1) {
          text = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 2 && !canvas.getContext) {
          opts = text;
          text = canvas;
          canvas = void 0;
        }
        return new Promise(function(resolve, reject) {
          try {
            const data = QRCode2.create(text, opts);
            resolve(renderFunc(data, canvas, opts));
          } catch (e) {
            reject(e);
          }
        });
      }
      try {
        const data = QRCode2.create(text, opts);
        cb(null, renderFunc(data, canvas, opts));
      } catch (e) {
        cb(e);
      }
    }
    exports2.create = QRCode2.create;
    exports2.toCanvas = renderCanvas.bind(null, CanvasRenderer.render);
    exports2.toDataURL = renderCanvas.bind(null, CanvasRenderer.renderToDataURL);
    exports2.toString = renderCanvas.bind(null, function(data, _, opts) {
      return SvgRenderer.render(data, opts);
    });
  }
});

// node_modules/qrcode/lib/server.js
var require_server = __commonJS({
  "node_modules/qrcode/lib/server.js"(exports2) {
    var canPromise = require_can_promise();
    var QRCode2 = require_qrcode();
    var PngRenderer = require_png2();
    var Utf8Renderer = require_utf8();
    var TerminalRenderer = require_terminal2();
    var SvgRenderer = require_svg();
    function checkParams(text, opts, cb) {
      if (typeof text === "undefined") {
        throw new Error("String required as first argument");
      }
      if (typeof cb === "undefined") {
        cb = opts;
        opts = {};
      }
      if (typeof cb !== "function") {
        if (!canPromise()) {
          throw new Error("Callback required as last argument");
        } else {
          opts = cb || {};
          cb = null;
        }
      }
      return {
        opts,
        cb
      };
    }
    function getTypeFromFilename(path) {
      return path.slice((path.lastIndexOf(".") - 1 >>> 0) + 2).toLowerCase();
    }
    function getRendererFromType(type) {
      switch (type) {
        case "svg":
          return SvgRenderer;
        case "txt":
        case "utf8":
          return Utf8Renderer;
        case "png":
        case "image/png":
        default:
          return PngRenderer;
      }
    }
    function getStringRendererFromType(type) {
      switch (type) {
        case "svg":
          return SvgRenderer;
        case "terminal":
          return TerminalRenderer;
        case "utf8":
        default:
          return Utf8Renderer;
      }
    }
    function render(renderFunc, text, params) {
      if (!params.cb) {
        return new Promise(function(resolve, reject) {
          try {
            const data = QRCode2.create(text, params.opts);
            return renderFunc(data, params.opts, function(err, data2) {
              return err ? reject(err) : resolve(data2);
            });
          } catch (e) {
            reject(e);
          }
        });
      }
      try {
        const data = QRCode2.create(text, params.opts);
        return renderFunc(data, params.opts, params.cb);
      } catch (e) {
        params.cb(e);
      }
    }
    exports2.create = QRCode2.create;
    exports2.toCanvas = require_browser().toCanvas;
    exports2.toString = function toString(text, opts, cb) {
      const params = checkParams(text, opts, cb);
      const type = params.opts ? params.opts.type : void 0;
      const renderer = getStringRendererFromType(type);
      return render(renderer.render, text, params);
    };
    exports2.toDataURL = function toDataURL(text, opts, cb) {
      const params = checkParams(text, opts, cb);
      const renderer = getRendererFromType(params.opts.type);
      return render(renderer.renderToDataURL, text, params);
    };
    exports2.toBuffer = function toBuffer(text, opts, cb) {
      const params = checkParams(text, opts, cb);
      const renderer = getRendererFromType(params.opts.type);
      return render(renderer.renderToBuffer, text, params);
    };
    exports2.toFile = function toFile(path, text, opts, cb) {
      if (typeof path !== "string" || !(typeof text === "string" || typeof text === "object")) {
        throw new Error("Invalid argument");
      }
      if (arguments.length < 3 && !canPromise()) {
        throw new Error("Too few arguments provided");
      }
      const params = checkParams(text, opts, cb);
      const type = params.opts.type || getTypeFromFilename(path);
      const renderer = getRendererFromType(type);
      const renderToFile = renderer.renderToFile.bind(null, path);
      return render(renderToFile, text, params);
    };
    exports2.toFileStream = function toFileStream(stream, text, opts) {
      if (arguments.length < 2) {
        throw new Error("Too few arguments provided");
      }
      const params = checkParams(text, opts, stream.emit.bind(stream, "error"));
      const renderer = getRendererFromType("png");
      const renderToFileStream = renderer.renderToFileStream.bind(null, stream);
      render(renderToFileStream, text, params);
    };
  }
});

// node_modules/qrcode/lib/index.js
var require_lib = __commonJS({
  "node_modules/qrcode/lib/index.js"(exports2, module2) {
    module2.exports = require_server();
  }
});

// node_modules/crypto-js/core.js
var require_core = __commonJS({
  "node_modules/crypto-js/core.js"(exports2, module2) {
    (function(root, factory) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory();
      } else if (typeof define === "function" && define.amd) {
        define([], factory);
      } else {
        root.CryptoJS = factory();
      }
    })(exports2, function() {
      var CryptoJS = CryptoJS || (function(Math2, undefined2) {
        var crypto;
        if (typeof window !== "undefined" && window.crypto) {
          crypto = window.crypto;
        }
        if (typeof self !== "undefined" && self.crypto) {
          crypto = self.crypto;
        }
        if (typeof globalThis !== "undefined" && globalThis.crypto) {
          crypto = globalThis.crypto;
        }
        if (!crypto && typeof window !== "undefined" && window.msCrypto) {
          crypto = window.msCrypto;
        }
        if (!crypto && typeof global !== "undefined" && global.crypto) {
          crypto = global.crypto;
        }
        if (!crypto && typeof require === "function") {
          try {
            crypto = require("crypto");
          } catch (err) {
          }
        }
        var cryptoSecureRandomInt = function() {
          if (crypto) {
            if (typeof crypto.getRandomValues === "function") {
              try {
                return crypto.getRandomValues(new Uint32Array(1))[0];
              } catch (err) {
              }
            }
            if (typeof crypto.randomBytes === "function") {
              try {
                return crypto.randomBytes(4).readInt32LE();
              } catch (err) {
              }
            }
          }
          throw new Error("Native crypto module could not be used to get secure random number.");
        };
        var create = Object.create || /* @__PURE__ */ (function() {
          function F() {
          }
          return function(obj) {
            var subtype;
            F.prototype = obj;
            subtype = new F();
            F.prototype = null;
            return subtype;
          };
        })();
        var C = {};
        var C_lib = C.lib = {};
        var Base = C_lib.Base = /* @__PURE__ */ (function() {
          return {
            /**
             * Creates a new object that inherits from this object.
             *
             * @param {Object} overrides Properties to copy into the new object.
             *
             * @return {Object} The new object.
             *
             * @static
             *
             * @example
             *
             *     var MyType = CryptoJS.lib.Base.extend({
             *         field: 'value',
             *
             *         method: function () {
             *         }
             *     });
             */
            extend: function(overrides) {
              var subtype = create(this);
              if (overrides) {
                subtype.mixIn(overrides);
              }
              if (!subtype.hasOwnProperty("init") || this.init === subtype.init) {
                subtype.init = function() {
                  subtype.$super.init.apply(this, arguments);
                };
              }
              subtype.init.prototype = subtype;
              subtype.$super = this;
              return subtype;
            },
            /**
             * Extends this object and runs the init method.
             * Arguments to create() will be passed to init().
             *
             * @return {Object} The new object.
             *
             * @static
             *
             * @example
             *
             *     var instance = MyType.create();
             */
            create: function() {
              var instance = this.extend();
              instance.init.apply(instance, arguments);
              return instance;
            },
            /**
             * Initializes a newly created object.
             * Override this method to add some logic when your objects are created.
             *
             * @example
             *
             *     var MyType = CryptoJS.lib.Base.extend({
             *         init: function () {
             *             // ...
             *         }
             *     });
             */
            init: function() {
            },
            /**
             * Copies properties into this object.
             *
             * @param {Object} properties The properties to mix in.
             *
             * @example
             *
             *     MyType.mixIn({
             *         field: 'value'
             *     });
             */
            mixIn: function(properties) {
              for (var propertyName in properties) {
                if (properties.hasOwnProperty(propertyName)) {
                  this[propertyName] = properties[propertyName];
                }
              }
              if (properties.hasOwnProperty("toString")) {
                this.toString = properties.toString;
              }
            },
            /**
             * Creates a copy of this object.
             *
             * @return {Object} The clone.
             *
             * @example
             *
             *     var clone = instance.clone();
             */
            clone: function() {
              return this.init.prototype.extend(this);
            }
          };
        })();
        var WordArray = C_lib.WordArray = Base.extend({
          /**
           * Initializes a newly created word array.
           *
           * @param {Array} words (Optional) An array of 32-bit words.
           * @param {number} sigBytes (Optional) The number of significant bytes in the words.
           *
           * @example
           *
           *     var wordArray = CryptoJS.lib.WordArray.create();
           *     var wordArray = CryptoJS.lib.WordArray.create([0x00010203, 0x04050607]);
           *     var wordArray = CryptoJS.lib.WordArray.create([0x00010203, 0x04050607], 6);
           */
          init: function(words, sigBytes) {
            words = this.words = words || [];
            if (sigBytes != undefined2) {
              this.sigBytes = sigBytes;
            } else {
              this.sigBytes = words.length * 4;
            }
          },
          /**
           * Converts this word array to a string.
           *
           * @param {Encoder} encoder (Optional) The encoding strategy to use. Default: CryptoJS.enc.Hex
           *
           * @return {string} The stringified word array.
           *
           * @example
           *
           *     var string = wordArray + '';
           *     var string = wordArray.toString();
           *     var string = wordArray.toString(CryptoJS.enc.Utf8);
           */
          toString: function(encoder) {
            return (encoder || Hex).stringify(this);
          },
          /**
           * Concatenates a word array to this word array.
           *
           * @param {WordArray} wordArray The word array to append.
           *
           * @return {WordArray} This word array.
           *
           * @example
           *
           *     wordArray1.concat(wordArray2);
           */
          concat: function(wordArray) {
            var thisWords = this.words;
            var thatWords = wordArray.words;
            var thisSigBytes = this.sigBytes;
            var thatSigBytes = wordArray.sigBytes;
            this.clamp();
            if (thisSigBytes % 4) {
              for (var i = 0; i < thatSigBytes; i++) {
                var thatByte = thatWords[i >>> 2] >>> 24 - i % 4 * 8 & 255;
                thisWords[thisSigBytes + i >>> 2] |= thatByte << 24 - (thisSigBytes + i) % 4 * 8;
              }
            } else {
              for (var j = 0; j < thatSigBytes; j += 4) {
                thisWords[thisSigBytes + j >>> 2] = thatWords[j >>> 2];
              }
            }
            this.sigBytes += thatSigBytes;
            return this;
          },
          /**
           * Removes insignificant bits.
           *
           * @example
           *
           *     wordArray.clamp();
           */
          clamp: function() {
            var words = this.words;
            var sigBytes = this.sigBytes;
            words[sigBytes >>> 2] &= 4294967295 << 32 - sigBytes % 4 * 8;
            words.length = Math2.ceil(sigBytes / 4);
          },
          /**
           * Creates a copy of this word array.
           *
           * @return {WordArray} The clone.
           *
           * @example
           *
           *     var clone = wordArray.clone();
           */
          clone: function() {
            var clone = Base.clone.call(this);
            clone.words = this.words.slice(0);
            return clone;
          },
          /**
           * Creates a word array filled with random bytes.
           *
           * @param {number} nBytes The number of random bytes to generate.
           *
           * @return {WordArray} The random word array.
           *
           * @static
           *
           * @example
           *
           *     var wordArray = CryptoJS.lib.WordArray.random(16);
           */
          random: function(nBytes) {
            var words = [];
            for (var i = 0; i < nBytes; i += 4) {
              words.push(cryptoSecureRandomInt());
            }
            return new WordArray.init(words, nBytes);
          }
        });
        var C_enc = C.enc = {};
        var Hex = C_enc.Hex = {
          /**
           * Converts a word array to a hex string.
           *
           * @param {WordArray} wordArray The word array.
           *
           * @return {string} The hex string.
           *
           * @static
           *
           * @example
           *
           *     var hexString = CryptoJS.enc.Hex.stringify(wordArray);
           */
          stringify: function(wordArray) {
            var words = wordArray.words;
            var sigBytes = wordArray.sigBytes;
            var hexChars = [];
            for (var i = 0; i < sigBytes; i++) {
              var bite = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
              hexChars.push((bite >>> 4).toString(16));
              hexChars.push((bite & 15).toString(16));
            }
            return hexChars.join("");
          },
          /**
           * Converts a hex string to a word array.
           *
           * @param {string} hexStr The hex string.
           *
           * @return {WordArray} The word array.
           *
           * @static
           *
           * @example
           *
           *     var wordArray = CryptoJS.enc.Hex.parse(hexString);
           */
          parse: function(hexStr) {
            var hexStrLength = hexStr.length;
            var words = [];
            for (var i = 0; i < hexStrLength; i += 2) {
              words[i >>> 3] |= parseInt(hexStr.substr(i, 2), 16) << 24 - i % 8 * 4;
            }
            return new WordArray.init(words, hexStrLength / 2);
          }
        };
        var Latin12 = C_enc.Latin1 = {
          /**
           * Converts a word array to a Latin1 string.
           *
           * @param {WordArray} wordArray The word array.
           *
           * @return {string} The Latin1 string.
           *
           * @static
           *
           * @example
           *
           *     var latin1String = CryptoJS.enc.Latin1.stringify(wordArray);
           */
          stringify: function(wordArray) {
            var words = wordArray.words;
            var sigBytes = wordArray.sigBytes;
            var latin1Chars = [];
            for (var i = 0; i < sigBytes; i++) {
              var bite = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
              latin1Chars.push(String.fromCharCode(bite));
            }
            return latin1Chars.join("");
          },
          /**
           * Converts a Latin1 string to a word array.
           *
           * @param {string} latin1Str The Latin1 string.
           *
           * @return {WordArray} The word array.
           *
           * @static
           *
           * @example
           *
           *     var wordArray = CryptoJS.enc.Latin1.parse(latin1String);
           */
          parse: function(latin1Str) {
            var latin1StrLength = latin1Str.length;
            var words = [];
            for (var i = 0; i < latin1StrLength; i++) {
              words[i >>> 2] |= (latin1Str.charCodeAt(i) & 255) << 24 - i % 4 * 8;
            }
            return new WordArray.init(words, latin1StrLength);
          }
        };
        var Utf8 = C_enc.Utf8 = {
          /**
           * Converts a word array to a UTF-8 string.
           *
           * @param {WordArray} wordArray The word array.
           *
           * @return {string} The UTF-8 string.
           *
           * @static
           *
           * @example
           *
           *     var utf8String = CryptoJS.enc.Utf8.stringify(wordArray);
           */
          stringify: function(wordArray) {
            try {
              return decodeURIComponent(escape(Latin12.stringify(wordArray)));
            } catch (e) {
              throw new Error("Malformed UTF-8 data");
            }
          },
          /**
           * Converts a UTF-8 string to a word array.
           *
           * @param {string} utf8Str The UTF-8 string.
           *
           * @return {WordArray} The word array.
           *
           * @static
           *
           * @example
           *
           *     var wordArray = CryptoJS.enc.Utf8.parse(utf8String);
           */
          parse: function(utf8Str) {
            return Latin12.parse(unescape(encodeURIComponent(utf8Str)));
          }
        };
        var BufferedBlockAlgorithm = C_lib.BufferedBlockAlgorithm = Base.extend({
          /**
           * Resets this block algorithm's data buffer to its initial state.
           *
           * @example
           *
           *     bufferedBlockAlgorithm.reset();
           */
          reset: function() {
            this._data = new WordArray.init();
            this._nDataBytes = 0;
          },
          /**
           * Adds new data to this block algorithm's buffer.
           *
           * @param {WordArray|string} data The data to append. Strings are converted to a WordArray using UTF-8.
           *
           * @example
           *
           *     bufferedBlockAlgorithm._append('data');
           *     bufferedBlockAlgorithm._append(wordArray);
           */
          _append: function(data) {
            if (typeof data == "string") {
              data = Utf8.parse(data);
            }
            this._data.concat(data);
            this._nDataBytes += data.sigBytes;
          },
          /**
           * Processes available data blocks.
           *
           * This method invokes _doProcessBlock(offset), which must be implemented by a concrete subtype.
           *
           * @param {boolean} doFlush Whether all blocks and partial blocks should be processed.
           *
           * @return {WordArray} The processed data.
           *
           * @example
           *
           *     var processedData = bufferedBlockAlgorithm._process();
           *     var processedData = bufferedBlockAlgorithm._process(!!'flush');
           */
          _process: function(doFlush) {
            var processedWords;
            var data = this._data;
            var dataWords = data.words;
            var dataSigBytes = data.sigBytes;
            var blockSize = this.blockSize;
            var blockSizeBytes = blockSize * 4;
            var nBlocksReady = dataSigBytes / blockSizeBytes;
            if (doFlush) {
              nBlocksReady = Math2.ceil(nBlocksReady);
            } else {
              nBlocksReady = Math2.max((nBlocksReady | 0) - this._minBufferSize, 0);
            }
            var nWordsReady = nBlocksReady * blockSize;
            var nBytesReady = Math2.min(nWordsReady * 4, dataSigBytes);
            if (nWordsReady) {
              for (var offset = 0; offset < nWordsReady; offset += blockSize) {
                this._doProcessBlock(dataWords, offset);
              }
              processedWords = dataWords.splice(0, nWordsReady);
              data.sigBytes -= nBytesReady;
            }
            return new WordArray.init(processedWords, nBytesReady);
          },
          /**
           * Creates a copy of this object.
           *
           * @return {Object} The clone.
           *
           * @example
           *
           *     var clone = bufferedBlockAlgorithm.clone();
           */
          clone: function() {
            var clone = Base.clone.call(this);
            clone._data = this._data.clone();
            return clone;
          },
          _minBufferSize: 0
        });
        var Hasher = C_lib.Hasher = BufferedBlockAlgorithm.extend({
          /**
           * Configuration options.
           */
          cfg: Base.extend(),
          /**
           * Initializes a newly created hasher.
           *
           * @param {Object} cfg (Optional) The configuration options to use for this hash computation.
           *
           * @example
           *
           *     var hasher = CryptoJS.algo.SHA256.create();
           */
          init: function(cfg) {
            this.cfg = this.cfg.extend(cfg);
            this.reset();
          },
          /**
           * Resets this hasher to its initial state.
           *
           * @example
           *
           *     hasher.reset();
           */
          reset: function() {
            BufferedBlockAlgorithm.reset.call(this);
            this._doReset();
          },
          /**
           * Updates this hasher with a message.
           *
           * @param {WordArray|string} messageUpdate The message to append.
           *
           * @return {Hasher} This hasher.
           *
           * @example
           *
           *     hasher.update('message');
           *     hasher.update(wordArray);
           */
          update: function(messageUpdate) {
            this._append(messageUpdate);
            this._process();
            return this;
          },
          /**
           * Finalizes the hash computation.
           * Note that the finalize operation is effectively a destructive, read-once operation.
           *
           * @param {WordArray|string} messageUpdate (Optional) A final message update.
           *
           * @return {WordArray} The hash.
           *
           * @example
           *
           *     var hash = hasher.finalize();
           *     var hash = hasher.finalize('message');
           *     var hash = hasher.finalize(wordArray);
           */
          finalize: function(messageUpdate) {
            if (messageUpdate) {
              this._append(messageUpdate);
            }
            var hash = this._doFinalize();
            return hash;
          },
          blockSize: 512 / 32,
          /**
           * Creates a shortcut function to a hasher's object interface.
           *
           * @param {Hasher} hasher The hasher to create a helper for.
           *
           * @return {Function} The shortcut function.
           *
           * @static
           *
           * @example
           *
           *     var SHA256 = CryptoJS.lib.Hasher._createHelper(CryptoJS.algo.SHA256);
           */
          _createHelper: function(hasher) {
            return function(message, cfg) {
              return new hasher.init(cfg).finalize(message);
            };
          },
          /**
           * Creates a shortcut function to the HMAC's object interface.
           *
           * @param {Hasher} hasher The hasher to use in this HMAC helper.
           *
           * @return {Function} The shortcut function.
           *
           * @static
           *
           * @example
           *
           *     var HmacSHA256 = CryptoJS.lib.Hasher._createHmacHelper(CryptoJS.algo.SHA256);
           */
          _createHmacHelper: function(hasher) {
            return function(message, key) {
              return new C_algo.HMAC.init(hasher, key).finalize(message);
            };
          }
        });
        var C_algo = C.algo = {};
        return C;
      })(Math);
      return CryptoJS;
    });
  }
});

// node_modules/crypto-js/enc-base64.js
var require_enc_base64 = __commonJS({
  "node_modules/crypto-js/enc-base64.js"(exports2, module2) {
    (function(root, factory) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory(require_core());
      } else if (typeof define === "function" && define.amd) {
        define(["./core"], factory);
      } else {
        factory(root.CryptoJS);
      }
    })(exports2, function(CryptoJS) {
      (function() {
        var C = CryptoJS;
        var C_lib = C.lib;
        var WordArray = C_lib.WordArray;
        var C_enc = C.enc;
        var Base64 = C_enc.Base64 = {
          /**
           * Converts a word array to a Base64 string.
           *
           * @param {WordArray} wordArray The word array.
           *
           * @return {string} The Base64 string.
           *
           * @static
           *
           * @example
           *
           *     var base64String = CryptoJS.enc.Base64.stringify(wordArray);
           */
          stringify: function(wordArray) {
            var words = wordArray.words;
            var sigBytes = wordArray.sigBytes;
            var map = this._map;
            wordArray.clamp();
            var base64Chars = [];
            for (var i = 0; i < sigBytes; i += 3) {
              var byte1 = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
              var byte2 = words[i + 1 >>> 2] >>> 24 - (i + 1) % 4 * 8 & 255;
              var byte3 = words[i + 2 >>> 2] >>> 24 - (i + 2) % 4 * 8 & 255;
              var triplet = byte1 << 16 | byte2 << 8 | byte3;
              for (var j = 0; j < 4 && i + j * 0.75 < sigBytes; j++) {
                base64Chars.push(map.charAt(triplet >>> 6 * (3 - j) & 63));
              }
            }
            var paddingChar = map.charAt(64);
            if (paddingChar) {
              while (base64Chars.length % 4) {
                base64Chars.push(paddingChar);
              }
            }
            return base64Chars.join("");
          },
          /**
           * Converts a Base64 string to a word array.
           *
           * @param {string} base64Str The Base64 string.
           *
           * @return {WordArray} The word array.
           *
           * @static
           *
           * @example
           *
           *     var wordArray = CryptoJS.enc.Base64.parse(base64String);
           */
          parse: function(base64Str) {
            var base64StrLength = base64Str.length;
            var map = this._map;
            var reverseMap = this._reverseMap;
            if (!reverseMap) {
              reverseMap = this._reverseMap = [];
              for (var j = 0; j < map.length; j++) {
                reverseMap[map.charCodeAt(j)] = j;
              }
            }
            var paddingChar = map.charAt(64);
            if (paddingChar) {
              var paddingIndex = base64Str.indexOf(paddingChar);
              if (paddingIndex !== -1) {
                base64StrLength = paddingIndex;
              }
            }
            return parseLoop(base64Str, base64StrLength, reverseMap);
          },
          _map: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/="
        };
        function parseLoop(base64Str, base64StrLength, reverseMap) {
          var words = [];
          var nBytes = 0;
          for (var i = 0; i < base64StrLength; i++) {
            if (i % 4) {
              var bits1 = reverseMap[base64Str.charCodeAt(i - 1)] << i % 4 * 2;
              var bits2 = reverseMap[base64Str.charCodeAt(i)] >>> 6 - i % 4 * 2;
              var bitsCombined = bits1 | bits2;
              words[nBytes >>> 2] |= bitsCombined << 24 - nBytes % 4 * 8;
              nBytes++;
            }
          }
          return WordArray.create(words, nBytes);
        }
      })();
      return CryptoJS.enc.Base64;
    });
  }
});

// node_modules/crypto-js/md5.js
var require_md5 = __commonJS({
  "node_modules/crypto-js/md5.js"(exports2, module2) {
    (function(root, factory) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory(require_core());
      } else if (typeof define === "function" && define.amd) {
        define(["./core"], factory);
      } else {
        factory(root.CryptoJS);
      }
    })(exports2, function(CryptoJS) {
      (function(Math2) {
        var C = CryptoJS;
        var C_lib = C.lib;
        var WordArray = C_lib.WordArray;
        var Hasher = C_lib.Hasher;
        var C_algo = C.algo;
        var T = [];
        (function() {
          for (var i = 0; i < 64; i++) {
            T[i] = Math2.abs(Math2.sin(i + 1)) * 4294967296 | 0;
          }
        })();
        var MD5 = C_algo.MD5 = Hasher.extend({
          _doReset: function() {
            this._hash = new WordArray.init([
              1732584193,
              4023233417,
              2562383102,
              271733878
            ]);
          },
          _doProcessBlock: function(M, offset) {
            for (var i = 0; i < 16; i++) {
              var offset_i = offset + i;
              var M_offset_i = M[offset_i];
              M[offset_i] = (M_offset_i << 8 | M_offset_i >>> 24) & 16711935 | (M_offset_i << 24 | M_offset_i >>> 8) & 4278255360;
            }
            var H = this._hash.words;
            var M_offset_0 = M[offset + 0];
            var M_offset_1 = M[offset + 1];
            var M_offset_2 = M[offset + 2];
            var M_offset_3 = M[offset + 3];
            var M_offset_4 = M[offset + 4];
            var M_offset_5 = M[offset + 5];
            var M_offset_6 = M[offset + 6];
            var M_offset_7 = M[offset + 7];
            var M_offset_8 = M[offset + 8];
            var M_offset_9 = M[offset + 9];
            var M_offset_10 = M[offset + 10];
            var M_offset_11 = M[offset + 11];
            var M_offset_12 = M[offset + 12];
            var M_offset_13 = M[offset + 13];
            var M_offset_14 = M[offset + 14];
            var M_offset_15 = M[offset + 15];
            var a = H[0];
            var b = H[1];
            var c = H[2];
            var d = H[3];
            a = FF(a, b, c, d, M_offset_0, 7, T[0]);
            d = FF(d, a, b, c, M_offset_1, 12, T[1]);
            c = FF(c, d, a, b, M_offset_2, 17, T[2]);
            b = FF(b, c, d, a, M_offset_3, 22, T[3]);
            a = FF(a, b, c, d, M_offset_4, 7, T[4]);
            d = FF(d, a, b, c, M_offset_5, 12, T[5]);
            c = FF(c, d, a, b, M_offset_6, 17, T[6]);
            b = FF(b, c, d, a, M_offset_7, 22, T[7]);
            a = FF(a, b, c, d, M_offset_8, 7, T[8]);
            d = FF(d, a, b, c, M_offset_9, 12, T[9]);
            c = FF(c, d, a, b, M_offset_10, 17, T[10]);
            b = FF(b, c, d, a, M_offset_11, 22, T[11]);
            a = FF(a, b, c, d, M_offset_12, 7, T[12]);
            d = FF(d, a, b, c, M_offset_13, 12, T[13]);
            c = FF(c, d, a, b, M_offset_14, 17, T[14]);
            b = FF(b, c, d, a, M_offset_15, 22, T[15]);
            a = GG(a, b, c, d, M_offset_1, 5, T[16]);
            d = GG(d, a, b, c, M_offset_6, 9, T[17]);
            c = GG(c, d, a, b, M_offset_11, 14, T[18]);
            b = GG(b, c, d, a, M_offset_0, 20, T[19]);
            a = GG(a, b, c, d, M_offset_5, 5, T[20]);
            d = GG(d, a, b, c, M_offset_10, 9, T[21]);
            c = GG(c, d, a, b, M_offset_15, 14, T[22]);
            b = GG(b, c, d, a, M_offset_4, 20, T[23]);
            a = GG(a, b, c, d, M_offset_9, 5, T[24]);
            d = GG(d, a, b, c, M_offset_14, 9, T[25]);
            c = GG(c, d, a, b, M_offset_3, 14, T[26]);
            b = GG(b, c, d, a, M_offset_8, 20, T[27]);
            a = GG(a, b, c, d, M_offset_13, 5, T[28]);
            d = GG(d, a, b, c, M_offset_2, 9, T[29]);
            c = GG(c, d, a, b, M_offset_7, 14, T[30]);
            b = GG(b, c, d, a, M_offset_12, 20, T[31]);
            a = HH(a, b, c, d, M_offset_5, 4, T[32]);
            d = HH(d, a, b, c, M_offset_8, 11, T[33]);
            c = HH(c, d, a, b, M_offset_11, 16, T[34]);
            b = HH(b, c, d, a, M_offset_14, 23, T[35]);
            a = HH(a, b, c, d, M_offset_1, 4, T[36]);
            d = HH(d, a, b, c, M_offset_4, 11, T[37]);
            c = HH(c, d, a, b, M_offset_7, 16, T[38]);
            b = HH(b, c, d, a, M_offset_10, 23, T[39]);
            a = HH(a, b, c, d, M_offset_13, 4, T[40]);
            d = HH(d, a, b, c, M_offset_0, 11, T[41]);
            c = HH(c, d, a, b, M_offset_3, 16, T[42]);
            b = HH(b, c, d, a, M_offset_6, 23, T[43]);
            a = HH(a, b, c, d, M_offset_9, 4, T[44]);
            d = HH(d, a, b, c, M_offset_12, 11, T[45]);
            c = HH(c, d, a, b, M_offset_15, 16, T[46]);
            b = HH(b, c, d, a, M_offset_2, 23, T[47]);
            a = II(a, b, c, d, M_offset_0, 6, T[48]);
            d = II(d, a, b, c, M_offset_7, 10, T[49]);
            c = II(c, d, a, b, M_offset_14, 15, T[50]);
            b = II(b, c, d, a, M_offset_5, 21, T[51]);
            a = II(a, b, c, d, M_offset_12, 6, T[52]);
            d = II(d, a, b, c, M_offset_3, 10, T[53]);
            c = II(c, d, a, b, M_offset_10, 15, T[54]);
            b = II(b, c, d, a, M_offset_1, 21, T[55]);
            a = II(a, b, c, d, M_offset_8, 6, T[56]);
            d = II(d, a, b, c, M_offset_15, 10, T[57]);
            c = II(c, d, a, b, M_offset_6, 15, T[58]);
            b = II(b, c, d, a, M_offset_13, 21, T[59]);
            a = II(a, b, c, d, M_offset_4, 6, T[60]);
            d = II(d, a, b, c, M_offset_11, 10, T[61]);
            c = II(c, d, a, b, M_offset_2, 15, T[62]);
            b = II(b, c, d, a, M_offset_9, 21, T[63]);
            H[0] = H[0] + a | 0;
            H[1] = H[1] + b | 0;
            H[2] = H[2] + c | 0;
            H[3] = H[3] + d | 0;
          },
          _doFinalize: function() {
            var data = this._data;
            var dataWords = data.words;
            var nBitsTotal = this._nDataBytes * 8;
            var nBitsLeft = data.sigBytes * 8;
            dataWords[nBitsLeft >>> 5] |= 128 << 24 - nBitsLeft % 32;
            var nBitsTotalH = Math2.floor(nBitsTotal / 4294967296);
            var nBitsTotalL = nBitsTotal;
            dataWords[(nBitsLeft + 64 >>> 9 << 4) + 15] = (nBitsTotalH << 8 | nBitsTotalH >>> 24) & 16711935 | (nBitsTotalH << 24 | nBitsTotalH >>> 8) & 4278255360;
            dataWords[(nBitsLeft + 64 >>> 9 << 4) + 14] = (nBitsTotalL << 8 | nBitsTotalL >>> 24) & 16711935 | (nBitsTotalL << 24 | nBitsTotalL >>> 8) & 4278255360;
            data.sigBytes = (dataWords.length + 1) * 4;
            this._process();
            var hash = this._hash;
            var H = hash.words;
            for (var i = 0; i < 4; i++) {
              var H_i = H[i];
              H[i] = (H_i << 8 | H_i >>> 24) & 16711935 | (H_i << 24 | H_i >>> 8) & 4278255360;
            }
            return hash;
          },
          clone: function() {
            var clone = Hasher.clone.call(this);
            clone._hash = this._hash.clone();
            return clone;
          }
        });
        function FF(a, b, c, d, x, s, t) {
          var n = a + (b & c | ~b & d) + x + t;
          return (n << s | n >>> 32 - s) + b;
        }
        function GG(a, b, c, d, x, s, t) {
          var n = a + (b & d | c & ~d) + x + t;
          return (n << s | n >>> 32 - s) + b;
        }
        function HH(a, b, c, d, x, s, t) {
          var n = a + (b ^ c ^ d) + x + t;
          return (n << s | n >>> 32 - s) + b;
        }
        function II(a, b, c, d, x, s, t) {
          var n = a + (c ^ (b | ~d)) + x + t;
          return (n << s | n >>> 32 - s) + b;
        }
        C.MD5 = Hasher._createHelper(MD5);
        C.HmacMD5 = Hasher._createHmacHelper(MD5);
      })(Math);
      return CryptoJS.MD5;
    });
  }
});

// node_modules/crypto-js/sha1.js
var require_sha1 = __commonJS({
  "node_modules/crypto-js/sha1.js"(exports2, module2) {
    (function(root, factory) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory(require_core());
      } else if (typeof define === "function" && define.amd) {
        define(["./core"], factory);
      } else {
        factory(root.CryptoJS);
      }
    })(exports2, function(CryptoJS) {
      (function() {
        var C = CryptoJS;
        var C_lib = C.lib;
        var WordArray = C_lib.WordArray;
        var Hasher = C_lib.Hasher;
        var C_algo = C.algo;
        var W = [];
        var SHA1 = C_algo.SHA1 = Hasher.extend({
          _doReset: function() {
            this._hash = new WordArray.init([
              1732584193,
              4023233417,
              2562383102,
              271733878,
              3285377520
            ]);
          },
          _doProcessBlock: function(M, offset) {
            var H = this._hash.words;
            var a = H[0];
            var b = H[1];
            var c = H[2];
            var d = H[3];
            var e = H[4];
            for (var i = 0; i < 80; i++) {
              if (i < 16) {
                W[i] = M[offset + i] | 0;
              } else {
                var n = W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16];
                W[i] = n << 1 | n >>> 31;
              }
              var t = (a << 5 | a >>> 27) + e + W[i];
              if (i < 20) {
                t += (b & c | ~b & d) + 1518500249;
              } else if (i < 40) {
                t += (b ^ c ^ d) + 1859775393;
              } else if (i < 60) {
                t += (b & c | b & d | c & d) - 1894007588;
              } else {
                t += (b ^ c ^ d) - 899497514;
              }
              e = d;
              d = c;
              c = b << 30 | b >>> 2;
              b = a;
              a = t;
            }
            H[0] = H[0] + a | 0;
            H[1] = H[1] + b | 0;
            H[2] = H[2] + c | 0;
            H[3] = H[3] + d | 0;
            H[4] = H[4] + e | 0;
          },
          _doFinalize: function() {
            var data = this._data;
            var dataWords = data.words;
            var nBitsTotal = this._nDataBytes * 8;
            var nBitsLeft = data.sigBytes * 8;
            dataWords[nBitsLeft >>> 5] |= 128 << 24 - nBitsLeft % 32;
            dataWords[(nBitsLeft + 64 >>> 9 << 4) + 14] = Math.floor(nBitsTotal / 4294967296);
            dataWords[(nBitsLeft + 64 >>> 9 << 4) + 15] = nBitsTotal;
            data.sigBytes = dataWords.length * 4;
            this._process();
            return this._hash;
          },
          clone: function() {
            var clone = Hasher.clone.call(this);
            clone._hash = this._hash.clone();
            return clone;
          }
        });
        C.SHA1 = Hasher._createHelper(SHA1);
        C.HmacSHA1 = Hasher._createHmacHelper(SHA1);
      })();
      return CryptoJS.SHA1;
    });
  }
});

// node_modules/crypto-js/hmac.js
var require_hmac = __commonJS({
  "node_modules/crypto-js/hmac.js"(exports2, module2) {
    (function(root, factory) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory(require_core());
      } else if (typeof define === "function" && define.amd) {
        define(["./core"], factory);
      } else {
        factory(root.CryptoJS);
      }
    })(exports2, function(CryptoJS) {
      (function() {
        var C = CryptoJS;
        var C_lib = C.lib;
        var Base = C_lib.Base;
        var C_enc = C.enc;
        var Utf8 = C_enc.Utf8;
        var C_algo = C.algo;
        var HMAC = C_algo.HMAC = Base.extend({
          /**
           * Initializes a newly created HMAC.
           *
           * @param {Hasher} hasher The hash algorithm to use.
           * @param {WordArray|string} key The secret key.
           *
           * @example
           *
           *     var hmacHasher = CryptoJS.algo.HMAC.create(CryptoJS.algo.SHA256, key);
           */
          init: function(hasher, key) {
            hasher = this._hasher = new hasher.init();
            if (typeof key == "string") {
              key = Utf8.parse(key);
            }
            var hasherBlockSize = hasher.blockSize;
            var hasherBlockSizeBytes = hasherBlockSize * 4;
            if (key.sigBytes > hasherBlockSizeBytes) {
              key = hasher.finalize(key);
            }
            key.clamp();
            var oKey = this._oKey = key.clone();
            var iKey = this._iKey = key.clone();
            var oKeyWords = oKey.words;
            var iKeyWords = iKey.words;
            for (var i = 0; i < hasherBlockSize; i++) {
              oKeyWords[i] ^= 1549556828;
              iKeyWords[i] ^= 909522486;
            }
            oKey.sigBytes = iKey.sigBytes = hasherBlockSizeBytes;
            this.reset();
          },
          /**
           * Resets this HMAC to its initial state.
           *
           * @example
           *
           *     hmacHasher.reset();
           */
          reset: function() {
            var hasher = this._hasher;
            hasher.reset();
            hasher.update(this._iKey);
          },
          /**
           * Updates this HMAC with a message.
           *
           * @param {WordArray|string} messageUpdate The message to append.
           *
           * @return {HMAC} This HMAC instance.
           *
           * @example
           *
           *     hmacHasher.update('message');
           *     hmacHasher.update(wordArray);
           */
          update: function(messageUpdate) {
            this._hasher.update(messageUpdate);
            return this;
          },
          /**
           * Finalizes the HMAC computation.
           * Note that the finalize operation is effectively a destructive, read-once operation.
           *
           * @param {WordArray|string} messageUpdate (Optional) A final message update.
           *
           * @return {WordArray} The HMAC.
           *
           * @example
           *
           *     var hmac = hmacHasher.finalize();
           *     var hmac = hmacHasher.finalize('message');
           *     var hmac = hmacHasher.finalize(wordArray);
           */
          finalize: function(messageUpdate) {
            var hasher = this._hasher;
            var innerHash = hasher.finalize(messageUpdate);
            hasher.reset();
            var hmac = hasher.finalize(this._oKey.clone().concat(innerHash));
            return hmac;
          }
        });
      })();
    });
  }
});

// node_modules/crypto-js/evpkdf.js
var require_evpkdf = __commonJS({
  "node_modules/crypto-js/evpkdf.js"(exports2, module2) {
    (function(root, factory, undef) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory(require_core(), require_sha1(), require_hmac());
      } else if (typeof define === "function" && define.amd) {
        define(["./core", "./sha1", "./hmac"], factory);
      } else {
        factory(root.CryptoJS);
      }
    })(exports2, function(CryptoJS) {
      (function() {
        var C = CryptoJS;
        var C_lib = C.lib;
        var Base = C_lib.Base;
        var WordArray = C_lib.WordArray;
        var C_algo = C.algo;
        var MD5 = C_algo.MD5;
        var EvpKDF = C_algo.EvpKDF = Base.extend({
          /**
           * Configuration options.
           *
           * @property {number} keySize The key size in words to generate. Default: 4 (128 bits)
           * @property {Hasher} hasher The hash algorithm to use. Default: MD5
           * @property {number} iterations The number of iterations to perform. Default: 1
           */
          cfg: Base.extend({
            keySize: 128 / 32,
            hasher: MD5,
            iterations: 1
          }),
          /**
           * Initializes a newly created key derivation function.
           *
           * @param {Object} cfg (Optional) The configuration options to use for the derivation.
           *
           * @example
           *
           *     var kdf = CryptoJS.algo.EvpKDF.create();
           *     var kdf = CryptoJS.algo.EvpKDF.create({ keySize: 8 });
           *     var kdf = CryptoJS.algo.EvpKDF.create({ keySize: 8, iterations: 1000 });
           */
          init: function(cfg) {
            this.cfg = this.cfg.extend(cfg);
          },
          /**
           * Derives a key from a password.
           *
           * @param {WordArray|string} password The password.
           * @param {WordArray|string} salt A salt.
           *
           * @return {WordArray} The derived key.
           *
           * @example
           *
           *     var key = kdf.compute(password, salt);
           */
          compute: function(password, salt) {
            var block;
            var cfg = this.cfg;
            var hasher = cfg.hasher.create();
            var derivedKey = WordArray.create();
            var derivedKeyWords = derivedKey.words;
            var keySize = cfg.keySize;
            var iterations = cfg.iterations;
            while (derivedKeyWords.length < keySize) {
              if (block) {
                hasher.update(block);
              }
              block = hasher.update(password).finalize(salt);
              hasher.reset();
              for (var i = 1; i < iterations; i++) {
                block = hasher.finalize(block);
                hasher.reset();
              }
              derivedKey.concat(block);
            }
            derivedKey.sigBytes = keySize * 4;
            return derivedKey;
          }
        });
        C.EvpKDF = function(password, salt, cfg) {
          return EvpKDF.create(cfg).compute(password, salt);
        };
      })();
      return CryptoJS.EvpKDF;
    });
  }
});

// node_modules/crypto-js/cipher-core.js
var require_cipher_core = __commonJS({
  "node_modules/crypto-js/cipher-core.js"(exports2, module2) {
    (function(root, factory, undef) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory(require_core(), require_evpkdf());
      } else if (typeof define === "function" && define.amd) {
        define(["./core", "./evpkdf"], factory);
      } else {
        factory(root.CryptoJS);
      }
    })(exports2, function(CryptoJS) {
      CryptoJS.lib.Cipher || (function(undefined2) {
        var C = CryptoJS;
        var C_lib = C.lib;
        var Base = C_lib.Base;
        var WordArray = C_lib.WordArray;
        var BufferedBlockAlgorithm = C_lib.BufferedBlockAlgorithm;
        var C_enc = C.enc;
        var Utf8 = C_enc.Utf8;
        var Base64 = C_enc.Base64;
        var C_algo = C.algo;
        var EvpKDF = C_algo.EvpKDF;
        var Cipher = C_lib.Cipher = BufferedBlockAlgorithm.extend({
          /**
           * Configuration options.
           *
           * @property {WordArray} iv The IV to use for this operation.
           */
          cfg: Base.extend(),
          /**
           * Creates this cipher in encryption mode.
           *
           * @param {WordArray} key The key.
           * @param {Object} cfg (Optional) The configuration options to use for this operation.
           *
           * @return {Cipher} A cipher instance.
           *
           * @static
           *
           * @example
           *
           *     var cipher = CryptoJS.algo.AES.createEncryptor(keyWordArray, { iv: ivWordArray });
           */
          createEncryptor: function(key, cfg) {
            return this.create(this._ENC_XFORM_MODE, key, cfg);
          },
          /**
           * Creates this cipher in decryption mode.
           *
           * @param {WordArray} key The key.
           * @param {Object} cfg (Optional) The configuration options to use for this operation.
           *
           * @return {Cipher} A cipher instance.
           *
           * @static
           *
           * @example
           *
           *     var cipher = CryptoJS.algo.AES.createDecryptor(keyWordArray, { iv: ivWordArray });
           */
          createDecryptor: function(key, cfg) {
            return this.create(this._DEC_XFORM_MODE, key, cfg);
          },
          /**
           * Initializes a newly created cipher.
           *
           * @param {number} xformMode Either the encryption or decryption transormation mode constant.
           * @param {WordArray} key The key.
           * @param {Object} cfg (Optional) The configuration options to use for this operation.
           *
           * @example
           *
           *     var cipher = CryptoJS.algo.AES.create(CryptoJS.algo.AES._ENC_XFORM_MODE, keyWordArray, { iv: ivWordArray });
           */
          init: function(xformMode, key, cfg) {
            this.cfg = this.cfg.extend(cfg);
            this._xformMode = xformMode;
            this._key = key;
            this.reset();
          },
          /**
           * Resets this cipher to its initial state.
           *
           * @example
           *
           *     cipher.reset();
           */
          reset: function() {
            BufferedBlockAlgorithm.reset.call(this);
            this._doReset();
          },
          /**
           * Adds data to be encrypted or decrypted.
           *
           * @param {WordArray|string} dataUpdate The data to encrypt or decrypt.
           *
           * @return {WordArray} The data after processing.
           *
           * @example
           *
           *     var encrypted = cipher.process('data');
           *     var encrypted = cipher.process(wordArray);
           */
          process: function(dataUpdate) {
            this._append(dataUpdate);
            return this._process();
          },
          /**
           * Finalizes the encryption or decryption process.
           * Note that the finalize operation is effectively a destructive, read-once operation.
           *
           * @param {WordArray|string} dataUpdate The final data to encrypt or decrypt.
           *
           * @return {WordArray} The data after final processing.
           *
           * @example
           *
           *     var encrypted = cipher.finalize();
           *     var encrypted = cipher.finalize('data');
           *     var encrypted = cipher.finalize(wordArray);
           */
          finalize: function(dataUpdate) {
            if (dataUpdate) {
              this._append(dataUpdate);
            }
            var finalProcessedData = this._doFinalize();
            return finalProcessedData;
          },
          keySize: 128 / 32,
          ivSize: 128 / 32,
          _ENC_XFORM_MODE: 1,
          _DEC_XFORM_MODE: 2,
          /**
           * Creates shortcut functions to a cipher's object interface.
           *
           * @param {Cipher} cipher The cipher to create a helper for.
           *
           * @return {Object} An object with encrypt and decrypt shortcut functions.
           *
           * @static
           *
           * @example
           *
           *     var AES = CryptoJS.lib.Cipher._createHelper(CryptoJS.algo.AES);
           */
          _createHelper: /* @__PURE__ */ (function() {
            function selectCipherStrategy(key) {
              if (typeof key == "string") {
                return PasswordBasedCipher;
              } else {
                return SerializableCipher;
              }
            }
            return function(cipher) {
              return {
                encrypt: function(message, key, cfg) {
                  return selectCipherStrategy(key).encrypt(cipher, message, key, cfg);
                },
                decrypt: function(ciphertext, key, cfg) {
                  return selectCipherStrategy(key).decrypt(cipher, ciphertext, key, cfg);
                }
              };
            };
          })()
        });
        var StreamCipher = C_lib.StreamCipher = Cipher.extend({
          _doFinalize: function() {
            var finalProcessedBlocks = this._process(true);
            return finalProcessedBlocks;
          },
          blockSize: 1
        });
        var C_mode = C.mode = {};
        var BlockCipherMode = C_lib.BlockCipherMode = Base.extend({
          /**
           * Creates this mode for encryption.
           *
           * @param {Cipher} cipher A block cipher instance.
           * @param {Array} iv The IV words.
           *
           * @static
           *
           * @example
           *
           *     var mode = CryptoJS.mode.CBC.createEncryptor(cipher, iv.words);
           */
          createEncryptor: function(cipher, iv) {
            return this.Encryptor.create(cipher, iv);
          },
          /**
           * Creates this mode for decryption.
           *
           * @param {Cipher} cipher A block cipher instance.
           * @param {Array} iv The IV words.
           *
           * @static
           *
           * @example
           *
           *     var mode = CryptoJS.mode.CBC.createDecryptor(cipher, iv.words);
           */
          createDecryptor: function(cipher, iv) {
            return this.Decryptor.create(cipher, iv);
          },
          /**
           * Initializes a newly created mode.
           *
           * @param {Cipher} cipher A block cipher instance.
           * @param {Array} iv The IV words.
           *
           * @example
           *
           *     var mode = CryptoJS.mode.CBC.Encryptor.create(cipher, iv.words);
           */
          init: function(cipher, iv) {
            this._cipher = cipher;
            this._iv = iv;
          }
        });
        var CBC = C_mode.CBC = (function() {
          var CBC2 = BlockCipherMode.extend();
          CBC2.Encryptor = CBC2.extend({
            /**
             * Processes the data block at offset.
             *
             * @param {Array} words The data words to operate on.
             * @param {number} offset The offset where the block starts.
             *
             * @example
             *
             *     mode.processBlock(data.words, offset);
             */
            processBlock: function(words, offset) {
              var cipher = this._cipher;
              var blockSize = cipher.blockSize;
              xorBlock.call(this, words, offset, blockSize);
              cipher.encryptBlock(words, offset);
              this._prevBlock = words.slice(offset, offset + blockSize);
            }
          });
          CBC2.Decryptor = CBC2.extend({
            /**
             * Processes the data block at offset.
             *
             * @param {Array} words The data words to operate on.
             * @param {number} offset The offset where the block starts.
             *
             * @example
             *
             *     mode.processBlock(data.words, offset);
             */
            processBlock: function(words, offset) {
              var cipher = this._cipher;
              var blockSize = cipher.blockSize;
              var thisBlock = words.slice(offset, offset + blockSize);
              cipher.decryptBlock(words, offset);
              xorBlock.call(this, words, offset, blockSize);
              this._prevBlock = thisBlock;
            }
          });
          function xorBlock(words, offset, blockSize) {
            var block;
            var iv = this._iv;
            if (iv) {
              block = iv;
              this._iv = undefined2;
            } else {
              block = this._prevBlock;
            }
            for (var i = 0; i < blockSize; i++) {
              words[offset + i] ^= block[i];
            }
          }
          return CBC2;
        })();
        var C_pad = C.pad = {};
        var Pkcs7 = C_pad.Pkcs7 = {
          /**
           * Pads data using the algorithm defined in PKCS #5/7.
           *
           * @param {WordArray} data The data to pad.
           * @param {number} blockSize The multiple that the data should be padded to.
           *
           * @static
           *
           * @example
           *
           *     CryptoJS.pad.Pkcs7.pad(wordArray, 4);
           */
          pad: function(data, blockSize) {
            var blockSizeBytes = blockSize * 4;
            var nPaddingBytes = blockSizeBytes - data.sigBytes % blockSizeBytes;
            var paddingWord = nPaddingBytes << 24 | nPaddingBytes << 16 | nPaddingBytes << 8 | nPaddingBytes;
            var paddingWords = [];
            for (var i = 0; i < nPaddingBytes; i += 4) {
              paddingWords.push(paddingWord);
            }
            var padding = WordArray.create(paddingWords, nPaddingBytes);
            data.concat(padding);
          },
          /**
           * Unpads data that had been padded using the algorithm defined in PKCS #5/7.
           *
           * @param {WordArray} data The data to unpad.
           *
           * @static
           *
           * @example
           *
           *     CryptoJS.pad.Pkcs7.unpad(wordArray);
           */
          unpad: function(data) {
            var nPaddingBytes = data.words[data.sigBytes - 1 >>> 2] & 255;
            data.sigBytes -= nPaddingBytes;
          }
        };
        var BlockCipher = C_lib.BlockCipher = Cipher.extend({
          /**
           * Configuration options.
           *
           * @property {Mode} mode The block mode to use. Default: CBC
           * @property {Padding} padding The padding strategy to use. Default: Pkcs7
           */
          cfg: Cipher.cfg.extend({
            mode: CBC,
            padding: Pkcs7
          }),
          reset: function() {
            var modeCreator;
            Cipher.reset.call(this);
            var cfg = this.cfg;
            var iv = cfg.iv;
            var mode = cfg.mode;
            if (this._xformMode == this._ENC_XFORM_MODE) {
              modeCreator = mode.createEncryptor;
            } else {
              modeCreator = mode.createDecryptor;
              this._minBufferSize = 1;
            }
            if (this._mode && this._mode.__creator == modeCreator) {
              this._mode.init(this, iv && iv.words);
            } else {
              this._mode = modeCreator.call(mode, this, iv && iv.words);
              this._mode.__creator = modeCreator;
            }
          },
          _doProcessBlock: function(words, offset) {
            this._mode.processBlock(words, offset);
          },
          _doFinalize: function() {
            var finalProcessedBlocks;
            var padding = this.cfg.padding;
            if (this._xformMode == this._ENC_XFORM_MODE) {
              padding.pad(this._data, this.blockSize);
              finalProcessedBlocks = this._process(true);
            } else {
              finalProcessedBlocks = this._process(true);
              padding.unpad(finalProcessedBlocks);
            }
            return finalProcessedBlocks;
          },
          blockSize: 128 / 32
        });
        var CipherParams = C_lib.CipherParams = Base.extend({
          /**
           * Initializes a newly created cipher params object.
           *
           * @param {Object} cipherParams An object with any of the possible cipher parameters.
           *
           * @example
           *
           *     var cipherParams = CryptoJS.lib.CipherParams.create({
           *         ciphertext: ciphertextWordArray,
           *         key: keyWordArray,
           *         iv: ivWordArray,
           *         salt: saltWordArray,
           *         algorithm: CryptoJS.algo.AES,
           *         mode: CryptoJS.mode.CBC,
           *         padding: CryptoJS.pad.PKCS7,
           *         blockSize: 4,
           *         formatter: CryptoJS.format.OpenSSL
           *     });
           */
          init: function(cipherParams) {
            this.mixIn(cipherParams);
          },
          /**
           * Converts this cipher params object to a string.
           *
           * @param {Format} formatter (Optional) The formatting strategy to use.
           *
           * @return {string} The stringified cipher params.
           *
           * @throws Error If neither the formatter nor the default formatter is set.
           *
           * @example
           *
           *     var string = cipherParams + '';
           *     var string = cipherParams.toString();
           *     var string = cipherParams.toString(CryptoJS.format.OpenSSL);
           */
          toString: function(formatter) {
            return (formatter || this.formatter).stringify(this);
          }
        });
        var C_format = C.format = {};
        var OpenSSLFormatter = C_format.OpenSSL = {
          /**
           * Converts a cipher params object to an OpenSSL-compatible string.
           *
           * @param {CipherParams} cipherParams The cipher params object.
           *
           * @return {string} The OpenSSL-compatible string.
           *
           * @static
           *
           * @example
           *
           *     var openSSLString = CryptoJS.format.OpenSSL.stringify(cipherParams);
           */
          stringify: function(cipherParams) {
            var wordArray;
            var ciphertext = cipherParams.ciphertext;
            var salt = cipherParams.salt;
            if (salt) {
              wordArray = WordArray.create([1398893684, 1701076831]).concat(salt).concat(ciphertext);
            } else {
              wordArray = ciphertext;
            }
            return wordArray.toString(Base64);
          },
          /**
           * Converts an OpenSSL-compatible string to a cipher params object.
           *
           * @param {string} openSSLStr The OpenSSL-compatible string.
           *
           * @return {CipherParams} The cipher params object.
           *
           * @static
           *
           * @example
           *
           *     var cipherParams = CryptoJS.format.OpenSSL.parse(openSSLString);
           */
          parse: function(openSSLStr) {
            var salt;
            var ciphertext = Base64.parse(openSSLStr);
            var ciphertextWords = ciphertext.words;
            if (ciphertextWords[0] == 1398893684 && ciphertextWords[1] == 1701076831) {
              salt = WordArray.create(ciphertextWords.slice(2, 4));
              ciphertextWords.splice(0, 4);
              ciphertext.sigBytes -= 16;
            }
            return CipherParams.create({ ciphertext, salt });
          }
        };
        var SerializableCipher = C_lib.SerializableCipher = Base.extend({
          /**
           * Configuration options.
           *
           * @property {Formatter} format The formatting strategy to convert cipher param objects to and from a string. Default: OpenSSL
           */
          cfg: Base.extend({
            format: OpenSSLFormatter
          }),
          /**
           * Encrypts a message.
           *
           * @param {Cipher} cipher The cipher algorithm to use.
           * @param {WordArray|string} message The message to encrypt.
           * @param {WordArray} key The key.
           * @param {Object} cfg (Optional) The configuration options to use for this operation.
           *
           * @return {CipherParams} A cipher params object.
           *
           * @static
           *
           * @example
           *
           *     var ciphertextParams = CryptoJS.lib.SerializableCipher.encrypt(CryptoJS.algo.AES, message, key);
           *     var ciphertextParams = CryptoJS.lib.SerializableCipher.encrypt(CryptoJS.algo.AES, message, key, { iv: iv });
           *     var ciphertextParams = CryptoJS.lib.SerializableCipher.encrypt(CryptoJS.algo.AES, message, key, { iv: iv, format: CryptoJS.format.OpenSSL });
           */
          encrypt: function(cipher, message, key, cfg) {
            cfg = this.cfg.extend(cfg);
            var encryptor = cipher.createEncryptor(key, cfg);
            var ciphertext = encryptor.finalize(message);
            var cipherCfg = encryptor.cfg;
            return CipherParams.create({
              ciphertext,
              key,
              iv: cipherCfg.iv,
              algorithm: cipher,
              mode: cipherCfg.mode,
              padding: cipherCfg.padding,
              blockSize: cipher.blockSize,
              formatter: cfg.format
            });
          },
          /**
           * Decrypts serialized ciphertext.
           *
           * @param {Cipher} cipher The cipher algorithm to use.
           * @param {CipherParams|string} ciphertext The ciphertext to decrypt.
           * @param {WordArray} key The key.
           * @param {Object} cfg (Optional) The configuration options to use for this operation.
           *
           * @return {WordArray} The plaintext.
           *
           * @static
           *
           * @example
           *
           *     var plaintext = CryptoJS.lib.SerializableCipher.decrypt(CryptoJS.algo.AES, formattedCiphertext, key, { iv: iv, format: CryptoJS.format.OpenSSL });
           *     var plaintext = CryptoJS.lib.SerializableCipher.decrypt(CryptoJS.algo.AES, ciphertextParams, key, { iv: iv, format: CryptoJS.format.OpenSSL });
           */
          decrypt: function(cipher, ciphertext, key, cfg) {
            cfg = this.cfg.extend(cfg);
            ciphertext = this._parse(ciphertext, cfg.format);
            var plaintext = cipher.createDecryptor(key, cfg).finalize(ciphertext.ciphertext);
            return plaintext;
          },
          /**
           * Converts serialized ciphertext to CipherParams,
           * else assumed CipherParams already and returns ciphertext unchanged.
           *
           * @param {CipherParams|string} ciphertext The ciphertext.
           * @param {Formatter} format The formatting strategy to use to parse serialized ciphertext.
           *
           * @return {CipherParams} The unserialized ciphertext.
           *
           * @static
           *
           * @example
           *
           *     var ciphertextParams = CryptoJS.lib.SerializableCipher._parse(ciphertextStringOrParams, format);
           */
          _parse: function(ciphertext, format) {
            if (typeof ciphertext == "string") {
              return format.parse(ciphertext, this);
            } else {
              return ciphertext;
            }
          }
        });
        var C_kdf = C.kdf = {};
        var OpenSSLKdf = C_kdf.OpenSSL = {
          /**
           * Derives a key and IV from a password.
           *
           * @param {string} password The password to derive from.
           * @param {number} keySize The size in words of the key to generate.
           * @param {number} ivSize The size in words of the IV to generate.
           * @param {WordArray|string} salt (Optional) A 64-bit salt to use. If omitted, a salt will be generated randomly.
           *
           * @return {CipherParams} A cipher params object with the key, IV, and salt.
           *
           * @static
           *
           * @example
           *
           *     var derivedParams = CryptoJS.kdf.OpenSSL.execute('Password', 256/32, 128/32);
           *     var derivedParams = CryptoJS.kdf.OpenSSL.execute('Password', 256/32, 128/32, 'saltsalt');
           */
          execute: function(password, keySize, ivSize, salt, hasher) {
            if (!salt) {
              salt = WordArray.random(64 / 8);
            }
            if (!hasher) {
              var key = EvpKDF.create({ keySize: keySize + ivSize }).compute(password, salt);
            } else {
              var key = EvpKDF.create({ keySize: keySize + ivSize, hasher }).compute(password, salt);
            }
            var iv = WordArray.create(key.words.slice(keySize), ivSize * 4);
            key.sigBytes = keySize * 4;
            return CipherParams.create({ key, iv, salt });
          }
        };
        var PasswordBasedCipher = C_lib.PasswordBasedCipher = SerializableCipher.extend({
          /**
           * Configuration options.
           *
           * @property {KDF} kdf The key derivation function to use to generate a key and IV from a password. Default: OpenSSL
           */
          cfg: SerializableCipher.cfg.extend({
            kdf: OpenSSLKdf
          }),
          /**
           * Encrypts a message using a password.
           *
           * @param {Cipher} cipher The cipher algorithm to use.
           * @param {WordArray|string} message The message to encrypt.
           * @param {string} password The password.
           * @param {Object} cfg (Optional) The configuration options to use for this operation.
           *
           * @return {CipherParams} A cipher params object.
           *
           * @static
           *
           * @example
           *
           *     var ciphertextParams = CryptoJS.lib.PasswordBasedCipher.encrypt(CryptoJS.algo.AES, message, 'password');
           *     var ciphertextParams = CryptoJS.lib.PasswordBasedCipher.encrypt(CryptoJS.algo.AES, message, 'password', { format: CryptoJS.format.OpenSSL });
           */
          encrypt: function(cipher, message, password, cfg) {
            cfg = this.cfg.extend(cfg);
            var derivedParams = cfg.kdf.execute(password, cipher.keySize, cipher.ivSize, cfg.salt, cfg.hasher);
            cfg.iv = derivedParams.iv;
            var ciphertext = SerializableCipher.encrypt.call(this, cipher, message, derivedParams.key, cfg);
            ciphertext.mixIn(derivedParams);
            return ciphertext;
          },
          /**
           * Decrypts serialized ciphertext using a password.
           *
           * @param {Cipher} cipher The cipher algorithm to use.
           * @param {CipherParams|string} ciphertext The ciphertext to decrypt.
           * @param {string} password The password.
           * @param {Object} cfg (Optional) The configuration options to use for this operation.
           *
           * @return {WordArray} The plaintext.
           *
           * @static
           *
           * @example
           *
           *     var plaintext = CryptoJS.lib.PasswordBasedCipher.decrypt(CryptoJS.algo.AES, formattedCiphertext, 'password', { format: CryptoJS.format.OpenSSL });
           *     var plaintext = CryptoJS.lib.PasswordBasedCipher.decrypt(CryptoJS.algo.AES, ciphertextParams, 'password', { format: CryptoJS.format.OpenSSL });
           */
          decrypt: function(cipher, ciphertext, password, cfg) {
            cfg = this.cfg.extend(cfg);
            ciphertext = this._parse(ciphertext, cfg.format);
            var derivedParams = cfg.kdf.execute(password, cipher.keySize, cipher.ivSize, ciphertext.salt, cfg.hasher);
            cfg.iv = derivedParams.iv;
            var plaintext = SerializableCipher.decrypt.call(this, cipher, ciphertext, derivedParams.key, cfg);
            return plaintext;
          }
        });
      })();
    });
  }
});

// node_modules/crypto-js/rc4.js
var require_rc4 = __commonJS({
  "node_modules/crypto-js/rc4.js"(exports2, module2) {
    (function(root, factory, undef) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory(require_core(), require_enc_base64(), require_md5(), require_evpkdf(), require_cipher_core());
      } else if (typeof define === "function" && define.amd) {
        define(["./core", "./enc-base64", "./md5", "./evpkdf", "./cipher-core"], factory);
      } else {
        factory(root.CryptoJS);
      }
    })(exports2, function(CryptoJS) {
      (function() {
        var C = CryptoJS;
        var C_lib = C.lib;
        var StreamCipher = C_lib.StreamCipher;
        var C_algo = C.algo;
        var RC42 = C_algo.RC4 = StreamCipher.extend({
          _doReset: function() {
            var key = this._key;
            var keyWords = key.words;
            var keySigBytes = key.sigBytes;
            var S2 = this._S = [];
            for (var i = 0; i < 256; i++) {
              S2[i] = i;
            }
            for (var i = 0, j = 0; i < 256; i++) {
              var keyByteIndex = i % keySigBytes;
              var keyByte = keyWords[keyByteIndex >>> 2] >>> 24 - keyByteIndex % 4 * 8 & 255;
              j = (j + S2[i] + keyByte) % 256;
              var t = S2[i];
              S2[i] = S2[j];
              S2[j] = t;
            }
            this._i = this._j = 0;
          },
          _doProcessBlock: function(M, offset) {
            M[offset] ^= generateKeystreamWord.call(this);
          },
          keySize: 256 / 32,
          ivSize: 0
        });
        function generateKeystreamWord() {
          var S2 = this._S;
          var i = this._i;
          var j = this._j;
          var keystreamWord = 0;
          for (var n = 0; n < 4; n++) {
            i = (i + 1) % 256;
            j = (j + S2[i]) % 256;
            var t = S2[i];
            S2[i] = S2[j];
            S2[j] = t;
            keystreamWord |= S2[(S2[i] + S2[j]) % 256] << 24 - n * 8;
          }
          this._i = i;
          this._j = j;
          return keystreamWord;
        }
        C.RC4 = StreamCipher._createHelper(RC42);
        var RC4Drop = C_algo.RC4Drop = RC42.extend({
          /**
           * Configuration options.
           *
           * @property {number} drop The number of keystream words to drop. Default 192
           */
          cfg: RC42.cfg.extend({
            drop: 192
          }),
          _doReset: function() {
            RC42._doReset.call(this);
            for (var i = this.cfg.drop; i > 0; i--) {
              generateKeystreamWord.call(this);
            }
          }
        });
        C.RC4Drop = StreamCipher._createHelper(RC4Drop);
      })();
      return CryptoJS.RC4;
    });
  }
});

// node_modules/crypto-js/enc-latin1.js
var require_enc_latin1 = __commonJS({
  "node_modules/crypto-js/enc-latin1.js"(exports2, module2) {
    (function(root, factory) {
      if (typeof exports2 === "object") {
        module2.exports = exports2 = factory(require_core());
      } else if (typeof define === "function" && define.amd) {
        define(["./core"], factory);
      } else {
        factory(root.CryptoJS);
      }
    })(exports2, function(CryptoJS) {
      return CryptoJS.enc.Latin1;
    });
  }
});

// src/main.mjs
var main_exports = {};
__export(main_exports, {
  default: () => XhsBiliSyncPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var import_qrcode = __toESM(require_lib(), 1);

// src/schedule.mjs
var MINUTE = 6e4;
var HOUR = 36e5;
var SCHEDULE_TRIGGER_LABEL = {
  startup: "\u542F\u52A8\u540E",
  interval: "\u6BCF\u9694",
  daily: "\u6BCF\u5929"
};
function parseClock(text) {
  const matched = /^(\d{1,2}):(\d{1,2})$/.exec(String(text || "").trim());
  if (!matched) return null;
  const hours = Number(matched[1]);
  const minutes = Number(matched[2]);
  if (hours > 23 || minutes > 59) return null;
  return { hours, minutes };
}
function formatClock(hours, minutes) {
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}
function schedulePlatforms(settings = {}) {
  const platforms = [];
  if (settings.scheduleXhs) platforms.push("xhs");
  if (settings.scheduleBili) platforms.push("bili");
  return platforms;
}
function hasScheduleTrigger(settings = {}) {
  return Boolean(
    settings.scheduleOnStartup || settings.scheduleOnInterval || settings.scheduleOnDaily
  );
}
function describeSchedule(settings = {}) {
  if (!settings.scheduleEnabled) return "\u672A\u5F00\u542F";
  const parts = [];
  if (settings.scheduleOnStartup) parts.push(`\u542F\u52A8 Obsidian \u540E ${settings.scheduleStartupMinutes} \u5206\u949F`);
  if (settings.scheduleOnInterval) parts.push(`\u6BCF\u9694 ${settings.scheduleIntervalHours} \u5C0F\u65F6`);
  if (settings.scheduleOnDaily) {
    const clock = parseClock(settings.scheduleDailyTime);
    parts.push(`\u6BCF\u5929 ${clock ? formatClock(clock.hours, clock.minutes) : settings.scheduleDailyTime}`);
  }
  if (parts.length === 0) return "\u5DF2\u5F00\u542F\uFF0C\u4F46\u8FD8\u6CA1\u6709\u9009\u62E9\u4EFB\u4F55\u89E6\u53D1\u65B9\u5F0F";
  const platforms = schedulePlatforms(settings).map((item) => item === "xhs" ? "\u5C0F\u7EA2\u4E66" : "B \u7AD9");
  if (platforms.length === 0) return `${parts.join("\uFF1B")}\uFF08\u672A\u9009\u62E9\u540C\u6B65\u5E73\u53F0\uFF0C\u4E0D\u4F1A\u8FD0\u884C\uFF09`;
  return `${parts.join("\uFF1B")} \xB7 \u540C\u6B65${platforms.join(" + ")}`;
}
function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
function createScheduleState(now = Date.now()) {
  return { startedAt: now, startupFired: false, lastIntervalAt: 0, lastDaily: "" };
}
function dueTriggers(settings = {}, state, now = Date.now()) {
  if (!settings.scheduleEnabled) return [];
  if (!hasScheduleTrigger(settings)) return [];
  if (schedulePlatforms(settings).length === 0) return [];
  const current = state || createScheduleState(now);
  const reasons = [];
  if (settings.scheduleOnStartup && !current.startupFired) {
    const waitMs = Math.max(0, Number(settings.scheduleStartupMinutes) || 0) * MINUTE;
    if (now - current.startedAt >= waitMs) reasons.push("startup");
  }
  if (settings.scheduleOnInterval) {
    const hours = Math.max(0, Number(settings.scheduleIntervalHours) || 0);
    if (hours > 0 && (!current.lastIntervalAt || now - current.lastIntervalAt >= hours * HOUR)) {
      reasons.push("interval");
    }
  }
  if (settings.scheduleOnDaily) {
    const clock = parseClock(settings.scheduleDailyTime);
    if (clock) {
      const date = new Date(now);
      const target = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        clock.hours,
        clock.minutes,
        0,
        0
      ).getTime();
      if (now >= target && current.lastDaily !== dayKey(date)) reasons.push("daily");
    }
  }
  return reasons;
}
function markTriggers(settings = {}, state, triggers = [], now = Date.now()) {
  const current = state || createScheduleState(now);
  if (triggers.includes("startup")) current.startupFired = true;
  if (triggers.includes("interval")) current.lastIntervalAt = now;
  if (triggers.includes("daily")) current.lastDaily = dayKey(new Date(now));
  return current;
}

// src/settings.mjs
var DEFAULT_SETTINGS = {
  xhsCookie: "",
  biliCookie: "",
  rootDir: "\u5185\u5BB9\u540C\u6B65",
  xhsDirName: "\u5C0F\u7EA2\u4E66",
  biliDirName: "B\u7AD9",
  dateRangeMode: "all",
  dateRangeStart: "",
  dateRangeEnd: "",
  syncXhsBookmarks: true,
  syncXhsLikes: false,
  syncXhsPosts: true,
  syncXhsComments: false,
  xhsCommentLimit: 10,
  downloadXhsVideo: false,
  syncBiliFavorites: true,
  syncBiliToView: true,
  syncBiliSubtitle: false,
  biliFolderIds: [],
  biliFolderNone: false,
  xhsAlbumIds: [],
  xhsAlbumNone: false,
  xhsDelayMin: 2e3,
  xhsDelayMax: 4e3,
  biliDelayMin: 600,
  biliDelayMax: 1200,
  batchSize: 10,
  batchCooldownMin: 0,
  batchCooldownMax: 0,
  forceResync: false,
  detectUpdates: false,
  maxMediaMB: 20,
  reportEnabled: true,
  scheduleEnabled: false,
  scheduleOnStartup: false,
  scheduleStartupMinutes: 5,
  scheduleOnInterval: false,
  scheduleIntervalHours: 6,
  scheduleOnDaily: false,
  scheduleDailyTime: "09:00",
  scheduleXhs: true,
  scheduleBili: true,
  buyLinkLifetime: "",
  buyLinkBoost: "",
  buyLinkTrial: ""
};
function num(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
function normalizeSettings(raw = {}) {
  const settings = { ...DEFAULT_SETTINGS, ...raw };
  for (const key of [
    "xhsDelayMin",
    "xhsDelayMax",
    "biliDelayMin",
    "biliDelayMax",
    "batchSize",
    "batchCooldownMin",
    "batchCooldownMax",
    "xhsCommentLimit",
    "maxMediaMB",
    "scheduleStartupMinutes",
    "scheduleIntervalHours"
  ]) {
    settings[key] = num(settings[key], DEFAULT_SETTINGS[key]);
  }
  for (const key of [
    "syncXhsBookmarks",
    "syncXhsLikes",
    "syncXhsPosts",
    "syncXhsComments",
    "downloadXhsVideo",
    "syncBiliFavorites",
    "syncBiliToView",
    "syncBiliSubtitle",
    "biliFolderNone",
    "xhsAlbumNone",
    "forceResync",
    "detectUpdates",
    "reportEnabled",
    "scheduleEnabled",
    "scheduleOnStartup",
    "scheduleOnInterval",
    "scheduleOnDaily",
    "scheduleXhs",
    "scheduleBili"
  ]) {
    settings[key] = Boolean(settings[key]);
  }
  if (!Array.isArray(settings.biliFolderIds)) {
    settings.biliFolderIds = String(settings.biliFolderIds || "").split(/[,，\s]+/).map((item) => Number(item)).filter((item) => Number.isFinite(item) && item > 0);
  }
  if (!Array.isArray(settings.xhsAlbumIds)) {
    settings.xhsAlbumIds = String(settings.xhsAlbumIds || "").split(/[,，\s]+/).map((item) => item.trim()).filter(Boolean);
  }
  settings.xhsAlbumIds = settings.xhsAlbumIds.map((item) => String(item)).filter(Boolean);
  settings.rootDir = String(settings.rootDir || DEFAULT_SETTINGS.rootDir).replace(/^\/+|\/+$/g, "");
  const validModes = ["all", "last7", "last30", "last90", "custom"];
  if (!validModes.includes(settings.dateRangeMode)) settings.dateRangeMode = "all";
  settings.dateRangeStart = String(settings.dateRangeStart || "").slice(0, 10);
  settings.dateRangeEnd = String(settings.dateRangeEnd || "").slice(0, 10);
  for (const key of ["buyLinkLifetime", "buyLinkBoost", "buyLinkTrial"]) {
    settings[key] = String(settings[key] || "").trim();
  }
  settings.maxMediaMB = Math.max(0, Math.min(1024, Math.round(settings.maxMediaMB)));
  settings.scheduleStartupMinutes = Math.max(0, Math.min(1440, Math.round(settings.scheduleStartupMinutes)));
  settings.scheduleIntervalHours = Math.max(0, Math.min(168, settings.scheduleIntervalHours));
  const clock = parseClock(settings.scheduleDailyTime);
  settings.scheduleDailyTime = clock ? formatClock(clock.hours, clock.minutes) : DEFAULT_SETTINGS.scheduleDailyTime;
  return settings;
}

// src/date-range.mjs
var DATE_RANGE_MODE_LABEL = {
  all: "\u5168\u90E8\u65F6\u95F4",
  last7: "\u8FD1 7 \u5929",
  last30: "\u8FD1 30 \u5929",
  last90: "\u8FD1 90 \u5929",
  custom: "\u81EA\u5B9A\u4E49\u533A\u95F4"
};
var LAST_DAYS = { last7: 7, last30: 30, last90: 90 };
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}
function endOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}
function parseDay(text) {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(text || "").trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}
function formatDay(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
function toMs(value) {
  const num2 = Number(value);
  if (!Number.isFinite(num2) || num2 <= 0) return 0;
  return num2 < 1e12 ? Math.round(num2 * 1e3) : Math.round(num2);
}
function resolveDateRange(settings = {}, now = /* @__PURE__ */ new Date()) {
  const mode = settings.dateRangeMode || "all";
  if (mode === "all") return null;
  const todayEnd = endOfDay(now).getTime();
  const days = LAST_DAYS[mode];
  if (days) {
    const start = startOfDay(now);
    start.setDate(start.getDate() - (days - 1));
    return {
      startMs: start.getTime(),
      endMs: todayEnd,
      label: `${formatDay(start)} ~ ${formatDay(now)}`
    };
  }
  const startDay = parseDay(settings.dateRangeStart);
  const endDay = parseDay(settings.dateRangeEnd);
  if (!startDay && !endDay) return null;
  let startMs = startDay ? startDay.getTime() : 0;
  let endMs = endDay ? endOfDay(endDay).getTime() : todayEnd;
  if (startMs > endMs) {
    const swap = startMs;
    startMs = endMs;
    endMs = swap;
  }
  return {
    startMs,
    endMs,
    label: `${startDay ? formatDay(startDay) : "\u4E0D\u9650"} ~ ${endDay ? formatDay(endDay) : formatDay(now)}`
  };
}
function inDateRange(timestamp, range) {
  if (!range) return true;
  const ms = toMs(timestamp);
  if (!ms) return true;
  return ms >= range.startMs && ms <= range.endMs;
}

// src/crypto.mjs
var K = [
  3614090360,
  3905402710,
  606105819,
  3250441966,
  4118548399,
  1200080426,
  2821735955,
  4249261313,
  1770035416,
  2336552879,
  4294925233,
  2304563134,
  1804603682,
  4254626195,
  2792965006,
  1236535329,
  4129170786,
  3225465664,
  643717713,
  3921069994,
  3593408605,
  38016083,
  3634488961,
  3889429448,
  568446438,
  3275163606,
  4107603335,
  1163531501,
  2850285829,
  4243563512,
  1735328473,
  2368359562,
  4294588738,
  2272392833,
  1839030562,
  4259657740,
  2763975236,
  1272893353,
  4139469664,
  3200236656,
  681279174,
  3936430074,
  3572445317,
  76029189,
  3654602809,
  3873151461,
  530742520,
  3299628645,
  4096336452,
  1126891415,
  2878612391,
  4237533241,
  1700485571,
  2399980690,
  4293915773,
  2240044497,
  1873313359,
  4264355552,
  2734768916,
  1309151649,
  4149444226,
  3174756917,
  718787259,
  3951481745
];
var S = [
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21
];
function rotl(x, n) {
  return (x << n | x >>> 32 - n) >>> 0;
}
function toHexLE(word) {
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += (word >>> i * 8 & 255).toString(16).padStart(2, "0");
  }
  return out;
}
function md5(input) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  const len = bytes.length;
  const bitLen = len * 8;
  const total = ((len + 8 >> 6) + 1) * 64;
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[len] = 128;
  const view = new DataView(buf.buffer);
  view.setUint32(total - 8, bitLen >>> 0, true);
  view.setUint32(total - 4, Math.floor(bitLen / 4294967296), true);
  let a0 = 1732584193;
  let b0 = 4023233417;
  let c0 = 2562383102;
  let d0 = 271733878;
  const M = new Uint32Array(16);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) M[i] = view.getUint32(off + i * 4, true);
    let a = a0;
    let b = b0;
    let c = c0;
    let d = d0;
    for (let i = 0; i < 64; i++) {
      let f;
      let g;
      if (i < 16) {
        f = b & c | ~b & d;
        g = i;
      } else if (i < 32) {
        f = d & b | ~d & c;
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = b ^ c ^ d;
        g = (3 * i + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        g = 7 * i % 16;
      }
      const tmp = d;
      d = c;
      c = b;
      const sum = a + f + K[i] + M[g] >>> 0;
      b = b + rotl(sum, S[i]) >>> 0;
      a = tmp;
    }
    a0 = a0 + a >>> 0;
    b0 = b0 + b >>> 0;
    c0 = c0 + c >>> 0;
    d0 = d0 + d >>> 0;
  }
  return toHexLE(a0) + toHexLE(b0) + toHexLE(c0) + toHexLE(d0);
}

// src/quota.mjs
var TRIAL_LIMIT = 30;
var EXTRA_BATCH = 100;
var LICENSE_SALT = "xhs-bili-inbox-sync|2026-12|8f2c41d7b9";
var ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var BODY_REGEX = /^XHS([LB])([0-9A-HJKMNP-TV-Z]{8})([0-9A-HJKMNP-TV-Z]{8})$/;
var LIFETIME_PLAN = {
  id: "lifetime",
  title: "\u6C38\u4E45\u4E70\u65AD",
  price: "\xA59.9",
  originalLabel: "\u540E\u7EED\u6062\u590D\u4EF7 \xA529",
  priceLabel: "\u65E9\u9E1F\u4EF7 \xA59.9 \xB7 \u4E00\u6B21\u4E70\u65AD",
  detail: "\u4E00\u6B21\u4E70\u65AD\uFF0C\u540C\u7248\u672C\u4E0D\u6DA8\u4EF7\uFF1B\u4E0D\u9650\u6761\u6570\uFF0C\u4E24\u4E2A\u5E73\u53F0\u901A\u7528",
  badge: "\u6700\u5212\u7B97",
  linkKey: "buyLinkLifetime",
  featured: true
};
var TRIAL_PLAN = {
  id: "trial",
  title: "\u514D\u8D39\u8BD5\u7528",
  price: "\xA50",
  detail: `${TRIAL_LIMIT} \u6761\uFF0C\u4E24\u5E73\u53F0\u5408\u8BA1\uFF1B\u6C38\u4E45\u6709\u6548\uFF0C\u4E0D\u6309\u6B21\u91CD\u7F6E`,
  linkKey: "buyLinkTrial",
  featured: false
};
var BOOST_PLAN = {
  id: "boost",
  title: "\u52A0\u6CB9\u5305",
  price: "\xA55",
  detail: `+${EXTRA_BATCH} \u6761\uFF0C\u53EF\u53E0\u52A0\uFF1B\u53EA\u8865\u91CF\uFF0C\u4E0D\u7B49\u4E8E\u4E70\u65AD`,
  linkKey: "buyLinkBoost",
  featured: false
};
var UPGRADE_HINT = "\u518D\u52A0 \xA54.9 \u5C31\u662F\u6C38\u4E45\u4E0D\u9650\u91CF";
function normalizeBuyLink(raw) {
  const url = String(raw || "").trim();
  return /^https?:\/\/\S+$/i.test(url) ? url : "";
}
var QuotaExceededError = class extends Error {
  constructor(message = `\u514D\u8D39\u8BD5\u7528\u989D\u5EA6\u5DF2\u7528\u5B8C\uFF08${TRIAL_LIMIT} \u6761\uFF09`) {
    super(message);
    this.name = "QuotaExceededError";
    this.kind = "quota";
  }
};
function checksum(body) {
  const hex = md5(`${LICENSE_SALT}|${body}`) + md5(`${body}|${LICENSE_SALT}|${body.length}`);
  let out = "";
  for (let i = 0; i < 8; i += 1) {
    out += ALPHABET[parseInt(hex.slice(i * 3, i * 3 + 3), 16) % 32];
  }
  return out;
}
function parseLicenseCode(input) {
  const cleaned = String(input || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
  const matched = BODY_REGEX.exec(cleaned);
  if (!matched) return { ok: false, reason: "format" };
  const [, letter, payload, check] = matched;
  if (checksum(letter + payload) !== check) return { ok: false, reason: "checksum" };
  return { ok: true, type: letter === "L" ? "lifetime" : "extra", payload };
}
function normalizeUsage(raw) {
  const used = Number(raw?.used);
  const bonus = Number(raw?.bonus);
  return {
    used: Number.isFinite(used) && used > 0 ? Math.floor(used) : 0,
    bonus: Number.isFinite(bonus) && bonus > 0 ? Math.floor(bonus) : 0,
    lifetime: raw?.lifetime === true,
    redeemed: Array.isArray(raw?.redeemed) ? raw.redeemed.filter((item) => typeof item === "string") : [],
    activatedAt: typeof raw?.activatedAt === "string" ? raw.activatedAt : ""
  };
}
function remainingQuota(usage) {
  if (usage.lifetime) return Infinity;
  return Math.max(0, TRIAL_LIMIT + usage.bonus - usage.used);
}
function createQuotaGuard({ usage, persist }) {
  return {
    get unlimited() {
      return usage.lifetime === true;
    },
    get used() {
      return usage.used;
    },
    get remaining() {
      return remainingQuota(usage);
    },
    async consume() {
      if (usage.lifetime) return Infinity;
      usage.used += 1;
      if (persist) await persist();
      return remainingQuota(usage);
    }
  };
}
function redeemLicense(usage, code) {
  const parsed = parseLicenseCode(code);
  if (!parsed.ok) return { ok: false, reason: parsed.reason, usage };
  if (usage.redeemed.includes(parsed.payload)) return { ok: false, reason: "used", usage };
  const next = normalizeUsage(usage);
  next.redeemed = [...next.redeemed, parsed.payload];
  next.activatedAt = (/* @__PURE__ */ new Date()).toISOString();
  if (parsed.type === "lifetime") next.lifetime = true;
  else next.bonus += EXTRA_BATCH;
  return { ok: true, type: parsed.type, usage: next };
}
function describeQuota(usage) {
  if (usage.lifetime) {
    return `\u6C38\u4E45\u4E0D\u9650\u91CF\uFF08\u5DF2\u7D2F\u8BA1\u5165\u5E93 ${usage.used} \u6761\uFF09`;
  }
  return `\u5269\u4F59 ${remainingQuota(usage)} \u6761\uFF08\u8BD5\u7528 ${TRIAL_LIMIT} + \u52A0\u91CF ${usage.bonus} \u2212 \u5DF2\u7528 ${usage.used}\uFF09`;
}

// node_modules/xhshow-js/dist/index.js
var import_crypto2 = require("crypto");
var import_rc4 = __toESM(require_rc4(), 1);
var import_enc_latin1 = __toESM(require_enc_latin1(), 1);
var MAX_32BIT = 4294967295;
var CUSTOM_BASE64_ALPHABET = "ZmserbBoHQtNP+wOcza/LpngG8yJq42KWYj0DSfdikx3VT16IlUAFM97hECvuRX5";
var X3_BASE64_ALPHABET = "MfgqrsbcyzPQRStuvC7mn501HIJBo2DEFTKdeNOwxWXYZap89+/A4UVLhijkl63G";
var HEX_KEY = "71a302257793271ddd273bcee3e4b98d9d7935e1da33f5765e2ea8afb6dc77a51a499d23b67c20660025860cbf13d4540d92497f58686c574e508f46e1956344f39139bf4faf22a3eef120b79258145b2feb5193b6478669961298e79bedca646e1a693a926154a5a7a1bd1cf0dedb742f917a747a1e388b234f2277";
var SEQUENCE_VALUE_MIN = 15;
var SEQUENCE_VALUE_MAX = 50;
var WINDOW_PROPS_LENGTH_MIN = 900;
var WINDOW_PROPS_LENGTH_MAX = 1200;
var CHECKSUM_VERSION = 1;
var CHECKSUM_XOR_KEY = 115;
var ENV_FINGERPRINT_XOR_KEY = 41;
var ENV_FINGERPRINT_TIME_OFFSET_MIN = 10;
var ENV_FINGERPRINT_TIME_OFFSET_MAX = 50;
var X3_PREFIX = "mns0301_";
var XYS_PREFIX = "XYS_";
var HEX_CHARS = "abcdef0123456789";
var XRAY_TRACEID_SEQ_MAX = 8388607;
var XRAY_TRACEID_TIMESTAMP_SHIFT = 23;
var B3_TRACEID_LENGTH = 16;
var VERSION_BYTES = [119, 104, 96, 41];
var CHECKSUM_FIXED_TAIL = [249, 65, 103, 103, 201, 181, 131, 99, 94, 7, 68, 250, 132, 21];
function newSignatureData() {
  return {
    x0: "4.2.6",
    x1: "xhs-pc-web",
    x2: "Windows",
    x3: "",
    x4: ""
  };
}
var B1_SECRET_KEY = "xhswebmplfbt";
var PUBLIC_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0";
function encodeCustomBase64(data) {
  return encodeBase64WithAlphabet(data, CUSTOM_BASE64_ALPHABET);
}
function decodeCustomBase64(data) {
  return decodeBase64WithAlphabet(data, CUSTOM_BASE64_ALPHABET);
}
function encodeX3Base64(data) {
  return encodeBase64WithAlphabet(data, X3_BASE64_ALPHABET);
}
function decodeX3Base64(data) {
  return decodeBase64WithAlphabet(data, X3_BASE64_ALPHABET);
}
function encodeBase64WithAlphabet(data, alphabet) {
  const standardAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let binary = "";
  for (let i = 0; i < data.length; i++) {
    binary += String.fromCharCode(data[i]);
  }
  let base64 = btoa(binary);
  let result = "";
  for (let i = 0; i < base64.length; i++) {
    const char = base64[i];
    const idx = standardAlphabet.indexOf(char);
    if (idx !== -1) {
      result += alphabet[idx];
    } else {
      result += char;
    }
  }
  return result;
}
function decodeBase64WithAlphabet(data, alphabet) {
  const standardAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let standardBase64 = "";
  for (let i = 0; i < data.length; i++) {
    const char = data[i];
    const idx = alphabet.indexOf(char);
    if (idx !== -1) {
      standardBase64 += standardAlphabet[idx];
    } else {
      standardBase64 += char;
    }
  }
  const binary = atob(standardBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
function generateRandomInt() {
  return Math.floor(Math.random() * (MAX_32BIT + 1));
}
function generateRandomByteInRange(minVal, maxVal) {
  return Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;
}
function generateB3TraceId() {
  let result = "";
  for (let i = 0; i < B3_TRACEID_LENGTH; i++) {
    result += HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
  }
  return result;
}
function generateXrayTraceId(timestamp, seq) {
  const ts = timestamp || Date.now();
  const s = seq !== void 0 && seq !== -1 ? seq : Math.floor(Math.random() * (XRAY_TRACEID_SEQ_MAX + 1));
  const part1Val = BigInt(ts) << BigInt(XRAY_TRACEID_TIMESTAMP_SHIFT) | BigInt(s);
  const part1 = part1Val.toString(16).padStart(16, "0");
  let part2 = "";
  for (let i = 0; i < 16; i++) {
    part2 += HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
  }
  return part1 + part2;
}
function intToLeBytes(val, length) {
  const arr = [];
  for (let i = 0; i < length; i++) {
    arr.push(val & 255);
    val >>= 8;
  }
  return arr;
}
function readUInt32LE(buffer, offset) {
  return (buffer[offset] | buffer[offset + 1] << 8 | buffer[offset + 2] << 16 | buffer[offset + 3] << 24) >>> 0;
}
function readUInt64LE(buffer, offset) {
  const low = buffer[offset] | buffer[offset + 1] << 8 | buffer[offset + 2] << 16 | buffer[offset + 3] << 24;
  const high = buffer[offset + 4] | buffer[offset + 5] << 8 | buffer[offset + 6] << 16 | buffer[offset + 7] << 24;
  return BigInt(high) << 32n | BigInt(low >>> 0);
}
function xorTransformArray(sourceIntegers) {
  const resultBytes = new Uint8Array(sourceIntegers.length);
  const keyBytes = Buffer.from(HEX_KEY, "hex");
  const keyLength = keyBytes.length;
  for (let index = 0; index < sourceIntegers.length; index++) {
    if (index < keyLength) {
      resultBytes[index] = (sourceIntegers[index] ^ keyBytes[index]) & 255;
    } else {
      resultBytes[index] = sourceIntegers[index] & 255;
    }
  }
  return resultBytes;
}
function envFingerprintA(ts, xorKey) {
  const buf = Buffer.allocUnsafe(8);
  buf.writeBigUInt64LE(BigInt(ts));
  let sum1 = 0;
  for (let i = 1; i < 5; i++) {
    sum1 += buf[i];
  }
  let sum2 = 0;
  for (let i = 5; i < 8; i++) {
    sum2 += buf[i];
  }
  const mark = (sum1 & 255) + sum2 & 255;
  buf[0] = mark;
  const res = [];
  for (let i = 0; i < 8; i++) {
    res.push(buf[i] ^ xorKey);
  }
  return res;
}
function envFingerprintB(ts) {
  const buf = Buffer.allocUnsafe(8);
  buf.writeBigUInt64LE(BigInt(ts));
  const res = [];
  for (let i = 0; i < 8; i++) {
    res.push(buf[i]);
  }
  return res;
}
function buildPayloadArray(hexParameter, a1Value, appIdentifier, stringParam, timestamp) {
  const payload = [];
  payload.push(...VERSION_BYTES);
  const seed = generateRandomInt();
  const seedBytes = intToLeBytes(seed, 4);
  payload.push(...seedBytes);
  const seedByte0 = seedBytes[0];
  const ts = timestamp || Date.now();
  const tsMillis = Math.floor(ts);
  const fpA = envFingerprintA(tsMillis, ENV_FINGERPRINT_XOR_KEY);
  payload.push(...fpA);
  const timeOffset = generateRandomByteInRange(
    ENV_FINGERPRINT_TIME_OFFSET_MIN,
    ENV_FINGERPRINT_TIME_OFFSET_MAX
  );
  const tsOffsetMillis = Math.floor(ts - timeOffset);
  const fpB = envFingerprintB(tsOffsetMillis);
  payload.push(...fpB);
  const seqVal = generateRandomByteInRange(SEQUENCE_VALUE_MIN, SEQUENCE_VALUE_MAX);
  const seqBytes = intToLeBytes(seqVal, 4);
  payload.push(...seqBytes);
  const winLen = generateRandomByteInRange(WINDOW_PROPS_LENGTH_MIN, WINDOW_PROPS_LENGTH_MAX);
  const winBytes = intToLeBytes(winLen, 4);
  payload.push(...winBytes);
  const uriLen = stringParam.length;
  const uriLenBytes = intToLeBytes(uriLen, 4);
  payload.push(...uriLenBytes);
  const md5Bytes = Buffer.from(hexParameter, "hex");
  for (let i = 0; i < 8; i++) {
    payload.push(md5Bytes[i] ^ seedByte0);
  }
  payload.push(52);
  const a1Bytes = Buffer.from(a1Value, "utf8");
  const a1Padded = Buffer.alloc(52);
  a1Bytes.copy(a1Padded, 0, 0, Math.min(a1Bytes.length, 52));
  for (let i = 0; i < 52; i++) {
    payload.push(a1Padded[i]);
  }
  payload.push(10);
  const srcBytes = Buffer.from(appIdentifier, "utf8");
  const srcPadded = Buffer.alloc(10);
  srcBytes.copy(srcPadded, 0, 0, Math.min(srcBytes.length, 10));
  for (let i = 0; i < 10; i++) {
    payload.push(srcPadded[i]);
  }
  payload.push(1);
  payload.push(CHECKSUM_VERSION);
  payload.push(seedByte0 ^ CHECKSUM_XOR_KEY);
  payload.push(...CHECKSUM_FIXED_TAIL);
  return payload;
}
function crc32JsInt(data) {
  let crc = 4294967295;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = crc >>> 1 ^ 3988292384 & -(crc & 1);
    }
  }
  const c = (crc ^ 4294967295) >>> 0;
  const poly = 3988292384;
  const u = (4294967295 ^ c ^ poly) >>> 0;
  return u | 0;
}
var GPU_VENDORS = [
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics 400 (0x00000166) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics 4400 (0x00001112) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics 4600 (0x00000412) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics 520 (0x1912) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics 530 (0x00001912) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics 550 (0x00001512) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics 6000 (0x1606) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris(TM) Graphics 540 (0x1912) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris(TM) Graphics 550 (0x1913) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris(TM) Plus Graphics 640 (0x161C) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) UHD Graphics 600 (0x3E80) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00003EA0) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E9B) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) UHD Graphics 655 (0x00009BC8) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x000046A8) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris(R) Xe MAX Graphics (0x00009BC0) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel Arc A370M (0x0000AF51) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel Arc A380 (0x0000AF41) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel Arc A380M (0x0000AF5E) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel Arc A550 (0x0000AF42) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel Arc A770 (0x0000AF43) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel Arc A770M (0x0000AF50) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Mesa Intel(R) Graphics (RPL\u2011P GT1) (0x0000A702) OpenGL 4.6)",
  "Google Inc. (Intel)|ANGLE (Intel, Mesa Intel(R) UHD Graphics 770 (0x00004680) OpenGL 4.6)",
  "Google Inc. (Intel)|ANGLE (Intel, Mesa Intel(R) HD Graphics 4400 (0x00001122) OpenGL 4.6)",
  "Google Inc. (Intel)|ANGLE (Intel, Mesa Intel(R) Graphics (ADL\u2011S GT1) (0x0000A0A1) OpenGL 4.6)",
  "Google Inc. (Intel)|ANGLE (Intel, Mesa Intel(R) Graphics (RKL GT1) (0x0000A9A1) OpenGL 4.6)",
  "Google Inc. (Intel)|ANGLE (Intel, Mesa Intel(R) UHD Graphics (CML GT2) (0x00009A14) OpenGL 4.6)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics 3000 (0x00001022) Direct3D9Ex vs_3_0 ps_3_0, igdumd64.dll)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) HD Graphics Family (0x00000A16) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris Pro OpenGL Engine, OpenGL 4.1)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris(TM) Plus Graphics 645 (0x1616) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) Iris(TM) Plus Graphics 655 (0x161E) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) UHD Graphics 730 (0x0000A100) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Intel)|ANGLE (Intel, Intel(R) UHD Graphics 805 (0x0000B0A0) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon Vega 3 Graphics (0x000015E0) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon Vega 8 Graphics (0x000015D8) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon Vega 11 Graphics (0x000015DD) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon Graphics (0x00001636) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 5500 XT Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 560 (0x000067EF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 570 (0x000067DF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 580 2048SP (0x00006FDF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 590 (0x000067FF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 6600 (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 6600 XT (0x000073FF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 6650 XT Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 6700 XT (0x000073DF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 6800 (0x000073BF) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 6900 XT (0x000073C2) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon RX 7700 XT Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon Pro 5300M OpenGL Engine, OpenGL 4.1)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon Pro 5500 XT OpenGL Engine, OpenGL 4.1)",
  "Google Inc. (AMD)|ANGLE (AMD, AMD Radeon R7 370 Series (0x00006811) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (AMD)|ANGLE (AMD, ATI Technologies Inc. AMD Radeon RX Vega 64 OpenGL Engine, OpenGL 4.1)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce GTX 1050 (0x00001C81) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce GTX 1050 Ti (0x00001C8C) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce GTX 1060 6GB (0x000010DE) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce GTX 1070 (0x00001B81) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 (0x00001B80) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 2060 (0x00001F06) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 2060 SUPER (0x00001F06) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 2070 (0x00001F10) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 2070 SUPER (0x00001F10) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x0000250F) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Ti (0x00002489) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 (0x00002488) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Ti (0x000028A5) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 (0x00002206) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Ti (0x00002208) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 3090 (0x00002204) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 (0x00002882) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Ti (0x00002803) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 (0x00002786) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Ti (0x00002857) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 4080 (0x00002819) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA GeForce RTX 4090 (0x00002684) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA Quadro RTX 5000 Ada Generation (0x000026B2) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (NVIDIA)|ANGLE (NVIDIA, NVIDIA Quadro P400 (0x00001CB3) Direct3D11 vs_5_0 ps_5_0, D3D11)",
  "Google Inc. (Google)|ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)",
  "Google Inc. (Google)|ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)",
  "Google Inc. (Google)|ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)"
];
var SCREEN_RESOLUTIONS = {
  resolutions: ["1366;768", "1600;900", "1920;1080", "2560;1440", "3840;2160", "7680;4320"],
  weights: [0.25, 0.15, 0.35, 0.15, 0.08, 0.02]
};
var COLOR_DEPTH_OPTIONS = {
  values: [16, 24, 30, 32],
  weights: [0.05, 0.6, 0.05, 0.3]
};
var DEVICE_MEMORY_OPTIONS = {
  values: [1, 2, 4, 8, 12, 16],
  weights: [0.1, 0.25, 0.4, 0.2, 0.03, 0.01]
};
var CORE_OPTIONS = {
  values: [2, 4, 6, 8, 12, 16, 24, 32],
  weights: [0.1, 0.4, 0.2, 0.15, 0.08, 0.04, 0.02, 0.01]
};
var BROWSER_PLUGINS = "PDF Viewer,Chrome PDF Viewer,Chromium PDF Viewer,Microsoft Edge PDF Viewer,WebKit built-in PDF";
var CANVAS_HASH = "742cc32c";
var VOICE_HASH_OPTIONS = "10311144241322244122";
var FONTS = 'system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", -apple-system, "Segoe UI", Roboto, Ubuntu, Cantarell, "Noto Sans", sans-serif, BlinkMacSystemFont, "Helvetica Neue", Arial, "PingFang SC", "PingFang TC", "PingFang HK", "Microsoft Yahei", "Microsoft JhengHei"';
function weightedRandomChoice(options, weights) {
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let r = Math.random() * totalWeight;
  let idx = -1;
  let currentWeight = 0;
  for (let i = 0; i < weights.length; i++) {
    currentWeight += weights[i];
    if (r <= currentWeight) {
      idx = i;
      break;
    }
  }
  if (idx === -1) {
    idx = weights.length - 1;
  }
  return options[idx];
}
function getRendererInfo() {
  const rendererStr = GPU_VENDORS[Math.floor(Math.random() * GPU_VENDORS.length)];
  const parts = rendererStr.split("|");
  return {
    vendor: parts[0],
    renderer: parts.length >= 2 ? parts[1] : ""
  };
}
function getScreenConfig() {
  const resStr = weightedRandomChoice(SCREEN_RESOLUTIONS.resolutions, SCREEN_RESOLUTIONS.weights);
  const parts = resStr.split(";");
  const width = parseInt(parts[0], 10);
  const height = parseInt(parts[1], 10);
  let availWidth;
  let availHeight;
  if (Math.random() < 0.5) {
    const deduction = weightedRandomChoice([0, 30, 60, 80], [0.1, 0.4, 0.3, 0.2]);
    availWidth = width - deduction;
    availHeight = height;
  } else {
    const deduction = weightedRandomChoice([30, 60, 80, 100], [0.2, 0.5, 0.2, 0.1]);
    availWidth = width;
    availHeight = height - deduction;
  }
  return {
    width,
    height,
    availWidth,
    availHeight
  };
}
function generateCanvasHash() {
  return CANVAS_HASH;
}
function generateWebglHash() {
  const bytes = (0, import_crypto2.randomBytes)(32);
  const hash = (0, import_crypto2.createHash)("md5").update(bytes).digest("hex");
  return hash;
}
var FingerprintGenerator = class {
  constructor() {
  }
  /**
   * 自定义 URL 编码 (实现 urllib.parse.quote(s, safe="!*'()~_-"))
   */
  customQuote(s) {
    const safeChars = "!*'()~_-";
    let buf = "";
    for (let i = 0; i < s.length; i++) {
      const b = s.charCodeAt(i);
      const char = s[i];
      if (b >= 97 && b <= 122 || // a-z
      b >= 65 && b <= 90 || // A-Z
      b >= 48 && b <= 57 || // 0-9
      char === ".") {
        buf += char;
      } else if (safeChars.includes(char)) {
        buf += char;
      } else {
        buf += "%" + b.toString(16).toUpperCase().padStart(2, "0");
      }
    }
    return buf;
  }
  /**
   * 生成 B1 签名
   */
  generateB1(fp) {
    const keys = [
      "x33",
      "x34",
      "x35",
      "x36",
      "x37",
      "x38",
      "x39",
      "x42",
      "x43",
      "x44",
      "x45",
      "x46",
      "x48",
      "x49",
      "x50",
      "x51",
      "x52",
      "x82"
    ];
    const b1Fp = {};
    for (const k of keys) {
      if (k in fp) {
        b1Fp[k] = fp[k];
      }
    }
    const jsonStr = JSON.stringify(b1Fp);
    const encrypted = import_rc4.default.encrypt(jsonStr, B1_SECRET_KEY);
    const ciphertext = encrypted.ciphertext;
    const ciphertextStr = import_enc_latin1.default.stringify(ciphertext);
    const encodedUrl = this.customQuote(ciphertextStr);
    const parts = encodedUrl.split("%");
    const b = [];
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i];
      if (part.length < 2) {
        continue;
      }
      const hexStr = part.substring(0, 2);
      const val = parseInt(hexStr, 16);
      if (!isNaN(val)) {
        b.push(val);
      }
      for (let j = 2; j < part.length; j++) {
        b.push(part.charCodeAt(j));
      }
    }
    return encodeCustomBase64(new Uint8Array(b));
  }
  /**
   * 生成完整指纹
   */
  generate(cookies, userAgent) {
    const cookieParts = [];
    for (const [k, v] of Object.entries(cookies)) {
      cookieParts.push(`${k}=${v}`);
    }
    const cookieString = cookieParts.join("; ");
    const screen = getScreenConfig();
    const isIncognito = weightedRandomChoice(["true", "false"], [0.95, 0.05]);
    const { vendor, renderer } = getRendererInfo();
    const x78_y = Math.floor(Math.random() * 101) + 2350;
    const token = (0, import_crypto2.randomBytes)(32);
    const x53Hash = (0, import_crypto2.createHash)("md5").update(token).digest("hex");
    const x53 = x53Hash;
    const x36 = (Math.floor(Math.random() * 20) + 1).toString();
    const x44 = Date.now().toString();
    const fp = {
      x1: userAgent,
      x2: "false",
      x3: "zh-CN",
      x4: weightedRandomChoice(COLOR_DEPTH_OPTIONS.values, COLOR_DEPTH_OPTIONS.weights),
      x5: weightedRandomChoice(DEVICE_MEMORY_OPTIONS.values, DEVICE_MEMORY_OPTIONS.weights),
      x6: "24",
      x7: `${vendor},${renderer}`,
      x8: weightedRandomChoice(CORE_OPTIONS.values, CORE_OPTIONS.weights),
      x9: `${screen.width};${screen.height}`,
      x10: `${screen.availWidth};${screen.availHeight}`,
      x11: "-480",
      x12: "Asia/Shanghai",
      x13: isIncognito,
      x14: isIncognito,
      x15: isIncognito,
      x16: "false",
      x17: "false",
      x18: "un",
      x19: "Win32",
      x20: "",
      x21: BROWSER_PLUGINS,
      x22: generateWebglHash(),
      x23: "false",
      x24: "false",
      x25: "false",
      x26: "false",
      x27: "false",
      x28: "0,false,false",
      x29: "4,7,8",
      x30: "swf object not loaded",
      x33: "0",
      x34: "0",
      x35: "0",
      x36,
      x37: "0|0|0|0|0|0|0|0|0|1|0|0|0|0|0|0|0|0|1|0|0|0|0|0",
      x38: "0|0|1|0|1|0|0|0|0|0|1|0|1|0|1|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0",
      x39: 0,
      x40: "0",
      x41: "0",
      x42: "3.4.4",
      x43: generateCanvasHash(),
      x44,
      x45: "__SEC_CAV__1-1-1-1-1|__SEC_WSA__|",
      x46: "false",
      x47: "1|0|0|0|0|0",
      x48: "",
      x49: "{list:[],type:}",
      x50: "",
      x51: "",
      x52: "",
      x55: "380,380,360,400,380,400,420,380,400,400,360,360,440,420",
      x56: `${vendor}|${renderer}|${generateWebglHash()}|35`,
      x57: cookieString,
      x58: "180",
      x59: "2",
      x60: "63",
      x61: "1291",
      x62: "2047",
      x63: "0",
      x64: "0",
      x65: "0",
      x66: {
        referer: "",
        location: "https://www.xiaohongshu.com/explore",
        frame: 0
      },
      x67: "1|0",
      x68: "0",
      x69: "326|1292|30",
      x70: ["location"],
      x71: "true",
      x72: "complete",
      x73: "1191",
      x74: "0|0|0",
      x75: "Google Inc.",
      x76: "true",
      x77: "1|1|1|1|1|1|1|1|1|1",
      x78: {
        x: 0,
        y: x78_y,
        left: 0,
        right: 290.828125,
        bottom: x78_y + 18,
        height: 18,
        top: x78_y,
        width: 290.828125,
        font: FONTS
      },
      x82: "_0x17a2|_0x1954",
      x31: "124.04347527516074",
      x79: "144|599565058866",
      x53,
      x54: VOICE_HASH_OPTIONS,
      x80: "1|[object FileSystemDirectoryHandle]"
    };
    return fp;
  }
};
var XsCommonSigner = class {
  constructor() {
    this.fpGenerator = new FingerprintGenerator();
  }
  /**
   * 生成 x-s-common 签名
   */
  sign(cookieDict) {
    const fp = this.fpGenerator.generate(cookieDict, PUBLIC_USER_AGENT);
    const b1 = this.fpGenerator.generateB1(fp);
    const x9 = crc32JsInt(Buffer.from(b1, "utf8"));
    if (!cookieDict.a1) {
      throw new Error("missing 'a1' in cookieDict");
    }
    const a1Str = String(cookieDict.a1);
    const sig = {
      s0: 5,
      s1: "",
      x0: "1",
      x1: "4.2.6",
      x2: "Windows",
      x3: "xhs-pc-web",
      x4: "4.86.0",
      x5: a1Str,
      x6: "",
      x7: "",
      x8: b1,
      x9,
      x10: 0,
      x11: "normal"
    };
    const jsonBytes = Buffer.from(JSON.stringify(sig), "utf8");
    return encodeCustomBase64(jsonBytes);
  }
};
var Client = class {
  constructor() {
    this.xsCommonSigner = new XsCommonSigner();
  }
  /**
   * 获取 x-t 头部值（毫秒级 Unix 时间戳）
   */
  getXT(timestamp) {
    const ts = timestamp !== void 0 ? timestamp : Date.now() / 1e3;
    return Math.floor(ts * 1e3);
  }
  /**
   * 获取 x-b3-traceid
   */
  getB3TraceId() {
    return generateB3TraceId();
  }
  /**
   * 获取 x-xray-traceid
   */
  getXrayTraceId(timestamp, seq) {
    return generateXrayTraceId(timestamp, seq);
  }
  /**
   * 生成 x-s-common 签名
   */
  signXSCommon(cookies) {
    return this.xsCommonSigner.sign(cookies);
  }
  /**
   * 生成请求签名 (x-s)
   */
  signXS(method, uri, a1Value, xsecAppId = "xhs-pc-web", payload = {}, timestamp) {
    const cleanUri = this.extractUri(uri);
    const contentString = this.buildContentString(method, cleanUri, payload);
    const dValue = this.generateDValue(contentString);
    const ts = timestamp !== void 0 ? timestamp : Date.now();
    const sig = this.buildSignature(dValue, a1Value, xsecAppId, contentString, ts);
    const sigData = newSignatureData();
    sigData.x3 = X3_PREFIX + sig;
    const jsonBytes = Buffer.from(JSON.stringify(sigData), "utf8");
    const finalSig = XYS_PREFIX + encodeCustomBase64(jsonBytes);
    return finalSig;
  }
  /**
   * 构建内容字符串
   */
  buildContentString(method, uri, payload) {
    method = method.toUpperCase();
    if (method === "POST") {
      const jsonStr = JSON.stringify(payload);
      return uri + jsonStr;
    } else {
      if (Object.keys(payload).length === 0) {
        return uri;
      }
      const keys = Object.keys(payload).sort();
      const params = [];
      for (const k of keys) {
        const val = payload[k];
        let valStr;
        if (Array.isArray(val)) {
          valStr = val.map((v) => String(v)).join(",");
        } else {
          valStr = String(val);
        }
        const encodedVal = this.pythonQuote(valStr);
        params.push(`${k}=${encodedVal}`);
      }
      return `${uri}?${params.join("&")}`;
    }
  }
  /**
   * 生成 D 值（MD5 哈希）
   */
  generateDValue(content) {
    const hash = (0, import_crypto2.createHash)("md5").update(content, "utf8").digest("hex");
    return hash;
  }
  /**
   * 构建签名
   */
  buildSignature(dValue, a1Value, xsecAppId, stringParam, timestamp) {
    const payloadArray = buildPayloadArray(dValue, a1Value, xsecAppId, stringParam, timestamp);
    const xorResult = xorTransformArray(payloadArray);
    const truncated = xorResult.length > 124 ? xorResult.slice(0, 124) : xorResult;
    return encodeX3Base64(truncated);
  }
  /**
   * 提取 URI 路径
   */
  extractUri(u) {
    u = u.trim();
    if (u.startsWith("/")) {
      const idx = u.indexOf("?");
      if (idx !== -1) {
        return u.substring(0, idx);
      }
      return u;
    }
    try {
      const url = new URL(u);
      return url.pathname || "/";
    } catch (e) {
      throw new Error(`cannot extract valid URI path from URL: ${u}`);
    }
  }
  /**
   * Python 风格的 quote (safe=",")
   */
  pythonQuote(s) {
    let res = encodeURIComponent(s);
    res = res.replace(/%2C/g, ",");
    return res;
  }
  /**
   * 解密完整的 XYS 签名
   */
  decodeXS(xsSignature) {
    let sig = xsSignature;
    if (sig.startsWith(XYS_PREFIX)) {
      sig = sig.substring(XYS_PREFIX.length);
    }
    const jsonBytes = decodeCustomBase64(sig);
    const sigData = JSON.parse(Buffer.from(jsonBytes).toString("utf8"));
    return sigData;
  }
  /**
   * 解密 x3 签名
   */
  decodeX3(x3Signature) {
    let sig = x3Signature;
    if (sig.startsWith(X3_PREFIX)) {
      sig = sig.substring(X3_PREFIX.length);
    }
    const decodedBytes = decodeX3Base64(sig);
    const intArr = Array.from(decodedBytes);
    const xorResult = xorTransformArray(intArr);
    return xorResult;
  }
  /**
   * 解析 X3 Payload
   */
  parseX3Payload(payload) {
    if (payload.length < 124) {
      throw new Error(`payload too short: ${payload.length} < 124`);
    }
    const res = {
      version: [],
      seed: 0,
      timestampRaw: 0,
      sequence: 0,
      windowPropsLen: 0,
      uriLen: 0,
      md5Hex: "",
      a1: "",
      source: ""
    };
    res.version = Array.from(payload.slice(0, 4));
    res.seed = readUInt32LE(payload, 4);
    const seedByte0 = payload[4];
    res.timestampRaw = Number(readUInt64LE(payload, 16));
    res.sequence = readUInt32LE(payload, 24);
    res.windowPropsLen = readUInt32LE(payload, 28);
    res.uriLen = readUInt32LE(payload, 32);
    const md5Bytes = new Uint8Array(8);
    for (let i = 0; i < 8; i++) {
      md5Bytes[i] = payload[36 + i] ^ seedByte0;
    }
    res.md5Hex = Buffer.from(md5Bytes).toString("hex");
    const a1Bytes = payload.slice(45, 97);
    const a1End = a1Bytes.indexOf(0);
    res.a1 = Buffer.from(a1Bytes.slice(0, a1End === -1 ? a1Bytes.length : a1End)).toString("utf8");
    const srcBytes = payload.slice(98, 108);
    const srcEnd = srcBytes.indexOf(0);
    res.source = Buffer.from(srcBytes.slice(0, srcEnd === -1 ? srcBytes.length : srcEnd)).toString(
      "utf8"
    );
    return res;
  }
};

// src/xhs-headers.mjs
var signer = new Client();
var XSEC_APP_ID = "xhs-pc-web";
function buildXhsHeaders({ method = "GET", uri, params = {}, cookie = {} }) {
  const upper = String(method).toUpperCase();
  const a1 = cookie.a1 || "";
  const timestamp = Date.now();
  return {
    "x-s": signer.signXS(upper, uri, a1, XSEC_APP_ID, params, timestamp),
    "x-t": String(signer.getXT(timestamp / 1e3)),
    "x-s-common": signer.signXSCommon({ a1, webId: cookie.webId || "" }),
    "x-b3-traceid": signer.getB3TraceId(),
    "x-xray-traceid": signer.getXrayTraceId()
  };
}

// src/util.mjs
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function randomInt(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}
function safeFileName(text, fallback = "\u672A\u547D\u540D") {
  const cleaned = String(text || "").replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ").replace(/[#^[\]]/g, " ").replace(/\s+/g, " ").trim().replace(/[. ]+$/, "");
  if (!cleaned) return fallback;
  return cleaned.length > 80 ? cleaned.slice(0, 80).trim() : cleaned;
}
function parseCount(value) {
  if (typeof value === "number") return value;
  if (!value) return 0;
  const text = String(value).replace(/,/g, "").trim();
  const match = text.match(/^([\d.]+)\s*(万|w|W|亿)?$/);
  if (!match) return 0;
  const num2 = Number(match[1]);
  if (!Number.isFinite(num2)) return 0;
  const unit = match[2];
  if (unit === "\u4EBF") return Math.round(num2 * 1e8);
  if (unit) return Math.round(num2 * 1e4);
  return Math.round(num2);
}
function toIso(value) {
  if (value === void 0 || value === null || value === "") return "";
  let ms = Number(value);
  if (!Number.isFinite(ms) || ms <= 0) return "";
  if (ms < 1e12) ms *= 1e3;
  return new Date(ms).toISOString();
}
function secondsToClock(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor(total % 3600 / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}
function joinPath(...parts) {
  return parts.filter((part) => part !== void 0 && part !== null && part !== "").map((part) => String(part).replace(/^[\\/]+|[\\/]+$/g, "")).filter(Boolean).join("/");
}
function parseCookie(cookie) {
  const dict = {};
  for (const part of String(cookie || "").split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const index = trimmed.indexOf("=");
    if (index <= 0) continue;
    dict[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim();
  }
  return dict;
}
function stringifyCookie(dict) {
  return Object.entries(dict || {}).filter(([key, value]) => key && value !== void 0 && value !== null && value !== "").map(([key, value]) => `${key}=${value}`).join("; ");
}
function parseSetCookie(headers) {
  const result = {};
  if (!headers) return result;
  const raw = headers["set-cookie"] || headers["Set-Cookie"] || [];
  const list = Array.isArray(raw) ? raw : String(raw).split(/\n|,(?=\s*[A-Za-z0-9_-]+=)/);
  for (const item of list) {
    const first = String(item).split(";")[0].trim();
    const index = first.indexOf("=");
    if (index <= 0) continue;
    result[first.slice(0, index).trim()] = first.slice(index + 1).trim();
  }
  return result;
}
function safeTag(text) {
  return String(text || "").replace(/[#,\s]+/g, "-").replace(/[<>:"/\\|?*[\]^]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase();
}
function extFromUrl(url, fallback = "jpg") {
  const clean = String(url || "").split("?")[0].split("#")[0];
  const match = clean.match(/\.([a-zA-Z0-9]{2,5})$/);
  if (!match) return fallback;
  const ext = match[1].toLowerCase();
  return ["jpg", "jpeg", "png", "webp", "gif", "avif", "mp4", "m4a"].includes(ext) ? ext : fallback;
}

// src/errors.mjs
var ERROR_KIND_LABEL = {
  auth: "\u767B\u5F55\u5931\u6548",
  captcha: "\u5B89\u5168\u9A8C\u8BC1",
  ratelimit: "\u89E6\u53D1\u9650\u6D41",
  notfound: "\u5185\u5BB9\u4E0D\u5B58\u5728",
  parse: "\u89E3\u6790\u5931\u8D25",
  network: "\u7F51\u7EDC\u5F02\u5E38",
  quota: "\u989D\u5EA6\u7528\u5B8C",
  api: "\u63A5\u53E3\u9519\u8BEF"
};
var ERROR_KIND_HINT = {
  auth: "\u91CD\u65B0\u626B\u7801\u767B\u5F55\u6216\u7C98\u8D34\u65B0\u7684 Cookie \u540E\u518D\u540C\u6B65",
  captcha: "\u5E73\u53F0\u8981\u6C42\u4EBA\u673A\u9A8C\u8BC1\uFF0C\u8BF7\u95F4\u9694\u4E00\u6BB5\u65F6\u95F4\u518D\u540C\u6B65\uFF0C\u5FC5\u8981\u65F6\u91CD\u65B0\u767B\u5F55",
  ratelimit: "\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u5DF2\u81EA\u52A8\u653E\u6162\u5E76\u91CD\u8BD5\uFF0C\u5EFA\u8BAE\u62C9\u5927\u8BF7\u6C42\u95F4\u9694",
  notfound: "\u539F\u6587\u5DF2\u88AB\u5220\u9664\u6216\u4E0D\u53EF\u89C1\uFF0C\u5DF2\u8DF3\u8FC7",
  parse: "\u9875\u9762/\u63A5\u53E3\u7ED3\u6784\u53D8\u5316\u5BFC\u81F4\u89E3\u6790\u5931\u8D25\uFF0C\u5DF2\u8BB0\u5F55\uFF0C\u53EF\u7A0D\u540E\u91CD\u8BD5",
  network: "\u68C0\u67E5\u7F51\u7EDC\u6216\u4EE3\u7406\u540E\u91CD\u8BD5",
  quota: "\u5728\u8BBE\u7F6E\u9875\u8F93\u5165\u6388\u6743\u7801\u5373\u53EF\u7EE7\u7EED",
  api: "\u5E73\u53F0\u63A5\u53E3\u8FD4\u56DE\u9519\u8BEF\uFF0C\u53EF\u7A0D\u540E\u91CD\u8BD5"
};
var RETRYABLE = /* @__PURE__ */ new Set(["network", "parse"]);
function classifyError(error) {
  const kind = error?.kind;
  if (kind && ERROR_KIND_LABEL[kind]) return kind;
  const status = Number(error?.status) || 0;
  if (status === 429) return "ratelimit";
  if (status === 401 || status === 403) return "auth";
  if (status === 404) return "notfound";
  if (error?.name === "TypeError" && /fetch|network/i.test(String(error.message || ""))) return "network";
  return "api";
}
function isRetryable(error) {
  return RETRYABLE.has(classifyError(error));
}
function describeError(error) {
  const kind = classifyError(error);
  const message = String(error?.message || "\u672A\u77E5\u9519\u8BEF");
  const hint = ERROR_KIND_HINT[kind];
  return hint ? `${ERROR_KIND_LABEL[kind]}\uFF1A${message}\uFF08${hint}\uFF09` : message;
}
async function withRetry(task, { retries = 1, waitMs = 400, onRetry } = {}) {
  let attempt = 0;
  for (; ; ) {
    try {
      return await task(attempt);
    } catch (error) {
      if (attempt >= retries || !isRetryable(error)) throw error;
      attempt += 1;
      if (typeof onRetry === "function") onRetry(error, attempt);
      if (waitMs > 0) await sleep(waitMs * attempt);
    }
  }
}
var BACKOFF_SECONDS = [60, 180, 540];
function backoffSeconds(attempt) {
  const index = Math.max(0, Math.min(BACKOFF_SECONDS.length - 1, Number(attempt) || 0));
  return BACKOFF_SECONDS[index];
}

// src/xhs-client.mjs
var HOST = "https://edith.xiaohongshu.com";
var HOME = "https://www.xiaohongshu.com/";
var DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
var XhsError = class extends Error {
  constructor(message, { code, status, kind = "api" } = {}) {
    super(message);
    this.name = "XhsError";
    this.code = code;
    this.status = status;
    this.kind = kind;
  }
};
function buildQuery(params) {
  return Object.entries(params).filter(([, value]) => value !== void 0 && value !== null).map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`).join("&");
}
var XhsClient = class {
  /**
   * @param {{cookie: string, request: Function, userAgent?: string}} options
   */
  constructor({ cookie, request, userAgent = DEFAULT_UA }) {
    this.request = request;
    this.userAgent = userAgent;
    this.setCookie(cookie);
  }
  setCookie(cookie) {
    this.cookie = String(cookie || "");
    this.cookieDict = parseCookie(this.cookie);
  }
  /** 扫码登录不需要预先有真实账号，但签名需要 a1 / webId，缺失时生成一个客户端标识 */
  ensureIdentity() {
    let changed = false;
    if (!this.cookieDict.a1) {
      this.cookieDict.a1 = randomHex(52);
      changed = true;
    }
    if (!this.cookieDict.webId) {
      this.cookieDict.webId = randomUuid();
      changed = true;
    }
    if (changed) this.cookie = stringifyCookie(this.cookieDict);
    return this.cookie;
  }
  get loggedIn() {
    return Boolean(this.cookieDict.web_session || this.cookieDict.a1);
  }
  /** 统一错误分型的请求入口：网络 / 解析 / 限流类错误自动重试一次（登录接口不重试） */
  async call(path, options = {}) {
    const retries = /login\//.test(path) ? 0 : 1;
    return withRetry(() => this.requestOnce(path, options), { retries, waitMs: 500 });
  }
  async requestOnce(path, { method = "GET", params, data } = {}) {
    const query = params ? buildQuery(params) : "";
    const uri = query ? `${path}?${query}` : path;
    const signParams = data || params || {};
    const headers = {
      "content-type": "application/json;charset=UTF-8",
      "user-agent": this.userAgent,
      referer: HOME,
      origin: "https://www.xiaohongshu.com",
      cookie: this.cookie,
      ...buildXhsHeaders({ method, uri: path, params: signParams, cookie: this.cookieDict })
    };
    let response;
    try {
      response = await this.request({
        url: `${HOST}${uri}`,
        method,
        headers,
        body: data ? JSON.stringify(data) : void 0
      });
    } catch (error) {
      throw new XhsError(`\u8BF7\u6C42\u5931\u8D25\uFF1A${error.message}`, { kind: "network" });
    }
    const status = response.status;
    if (status === 461 || status === 471 || status === 406) {
      throw new XhsError("\u89E6\u53D1\u5E73\u53F0\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u6216\u91CD\u65B0\u767B\u5F55", {
        status,
        kind: "captcha"
      });
    }
    if (status === 429) {
      throw new XhsError("\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u5DF2\u88AB\u4E34\u65F6\u9650\u6D41", { status, kind: "ratelimit" });
    }
    if (status === 401 || status === 403) {
      throw new XhsError("\u767B\u5F55\u72B6\u6001\u65E0\u6548\u6216\u6CA1\u6709\u8BBF\u95EE\u6743\u9650", { status, kind: "auth" });
    }
    if (status === 404) {
      throw new XhsError("\u63A5\u53E3\u4E0D\u5B58\u5728\u6216\u5185\u5BB9\u5DF2\u88AB\u5220\u9664", { status, kind: "notfound" });
    }
    const payload = response.json;
    if (!payload || typeof payload !== "object") {
      throw new XhsError(`\u8FD4\u56DE\u5185\u5BB9\u65E0\u6CD5\u89E3\u6790\uFF08HTTP ${status}\uFF09`, { status, kind: "parse" });
    }
    if (payload.success === false || payload.code !== void 0 && payload.code !== 0 && payload.code !== 300) {
      const message = payload.msg || payload.message || `\u63A5\u53E3\u9519\u8BEF ${payload.code}`;
      let kind = "api";
      if (/登录|login/i.test(message) || payload.code === -101) kind = "auth";
      else if (/频繁|限流|过多/.test(message)) kind = "ratelimit";
      else if (/不存在|已删除|不可见/.test(message)) kind = "notfound";
      throw new XhsError(message, { code: payload.code, status, kind });
    }
    this.lastResponse = response;
    return payload.data ?? payload;
  }
  /** 创建扫码登录二维码 */
  async createQrLogin() {
    this.ensureIdentity();
    const data = await this.call("/api/sns/web/v1/login/qrcode/create", {
      method: "POST",
      data: { qr_type: 1 }
    });
    if (!data?.qr_id || !data?.code || !data?.url) {
      throw new XhsError("\u4E8C\u7EF4\u7801\u63A5\u53E3\u6CA1\u6709\u8FD4\u56DE\u6709\u6548\u6570\u636E", { kind: "api" });
    }
    return {
      qrId: data.qr_id,
      code: data.code,
      url: data.url,
      expiresIn: 180
    };
  }
  /**
   * 查询扫码状态；确认成功后把登录态合并进 Cookie。
   * @returns {{status: 'waiting'|'scanned'|'confirmed'|'expired', cookie?: string, nickname?: string}}
   */
  async queryQrLogin(qrId, code) {
    const data = await this.call("/api/sns/web/v1/login/qrcode/status", {
      params: { qr_id: qrId, code }
    });
    const map = { 0: "waiting", 1: "scanned", 2: "confirmed", 3: "expired" };
    const status = map[data?.code_status] || "waiting";
    if (status !== "confirmed") return { status };
    let info = data?.login_info || data?.loginInfo || {};
    if (typeof info === "string") {
      try {
        info = JSON.parse(info);
      } catch {
        info = {};
      }
    }
    const extra = {};
    for (const [key, value] of Object.entries(info)) {
      if (typeof value === "string" && value) extra[key === "session" ? "web_session" : key] = value;
    }
    Object.assign(extra, parseSetCookie(this.lastResponse?.headers));
    const merged = { ...this.cookieDict, ...extra };
    this.setCookie(stringifyCookie(merged));
    return {
      status,
      cookie: this.cookie,
      nickname: info.nickname || info.user_name || ""
    };
  }
  async getSelfInfo() {
    const data = await this.call("/api/sns/web/v2/user/me");
    return normalizeSelf(data);
  }
  async listCollected(userId, cursor = "") {
    const data = await this.call("/api/sns/web/v2/note/collect/page", {
      params: { user_id: userId, num: 30, cursor }
    });
    return normalizeList(data);
  }
  /** 按专辑拉取收藏内容（board_id 来自收藏专辑列表） */
  async listBoardNotes(boardId, cursor = "") {
    const data = await this.call("/api/sns/web/v1/board/note", {
      params: { board_id: boardId, num: 30, cursor }
    });
    return normalizeList(data);
  }
  /**
   * 收藏专辑列表：优先走 Web API /api/sns/web/v1/board/user 按 page 分页拿全量；
   * 若接口不可用或解析不到数组，回退个人主页 SSR 的 __INITIAL_STATE__.board.userBoardList（仅首屏约 30 个）。
   * 返回 [{id, name, total, privacy}]，按 id 去重。
   */
  async listBoards(userId) {
    if (!userId) throw new XhsError("\u7F3A\u5C11\u7528\u6237 ID\uFF0C\u65E0\u6CD5\u83B7\u53D6\u6536\u85CF\u4E13\u8F91", { kind: "api" });
    let apiBoards = [];
    try {
      const maxPages = 50;
      let prevIds = "";
      for (let page = 1; page <= maxPages; page += 1) {
        const data = await this.call("/api/sns/web/v1/board/user", {
          params: { user_id: userId, num: 30, page }
        });
        const pageBoards = normalizeBoardList(data);
        if (pageBoards.length === 0) break;
        const pageIds = pageBoards.map((board) => board.id).join(",");
        if (pageIds === prevIds) break;
        prevIds = pageIds;
        apiBoards.push(...pageBoards);
        if (pageBoards.length < 30) break;
      }
    } catch {
      apiBoards = [];
    }
    if (apiBoards.length >= 30) return dedupeBoards(apiBoards);
    let ssrBoards = [];
    try {
      const url = `https://www.xiaohongshu.com/user/profile/${encodeURIComponent(userId)}?tab=fav&subTab=board`;
      const response = await this.request({
        url,
        method: "GET",
        headers: {
          "user-agent": this.userAgent,
          accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          referer: "https://www.xiaohongshu.com/",
          cookie: this.cookie
        }
      });
      ssrBoards = parseProfileBoards(response.text || "") || [];
    } catch {
      ssrBoards = [];
    }
    const merged = dedupeBoards([...apiBoards, ...ssrBoards]);
    if (merged.length === 0) {
      throw new XhsError("\u672A\u80FD\u83B7\u53D6\u6536\u85CF\u4E13\u8F91\u5217\u8868\uFF08\u63A5\u53E3\u4E0E\u9875\u9762\u5747\u672A\u8FD4\u56DE\u53EF\u7528\u6570\u636E\uFF09", { kind: "api" });
    }
    return merged;
  }
  async listLiked(userId, cursor = "") {
    const data = await this.call("/api/sns/web/v1/note/like/page", {
      params: { user_id: userId, num: 30, cursor }
    });
    return normalizeList(data);
  }
  async listPosted(userId, cursor = "") {
    const data = await this.call("/api/sns/web/v1/user_posted", {
      params: { user_id: userId, num: 30, cursor, image_scenes: "FD_WM_WEBP" }
    });
    return normalizeList(data);
  }
  /** 笔记详情：优先走 feed 接口，失败时回退到页面内嵌的 __INITIAL_STATE__ */
  async getNote(noteId, xsecToken = "", xsecSource = "pc_feed") {
    try {
      const data = await this.call("/api/sns/web/v1/feed", {
        method: "POST",
        data: {
          source_note_id: noteId,
          image_formats: ["jpg", "webp", "avif"],
          extra: { need_body_topic: 1 },
          xsec_source: xsecSource || "pc_feed",
          xsec_token: xsecToken || ""
        }
      });
      const card = data?.items?.[0]?.note_card;
      if (!card) throw new XhsError("\u7B14\u8BB0\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u5220\u9664", { kind: "notfound" });
      return card;
    } catch (error) {
      if (error.kind === "auth" || error.kind === "captcha") throw error;
      return await this.getNoteFromHtml(noteId, xsecToken, xsecSource);
    }
  }
  async getNoteFromHtml(noteId, xsecToken = "", xsecSource = "pc_feed") {
    const query = `?xsec_token=${encodeURIComponent(xsecToken)}&xsec_source=${encodeURIComponent(
      xsecSource || "pc_feed"
    )}`;
    const response = await this.request({
      url: `${HOME}explore/${noteId}${query}`,
      method: "GET",
      headers: {
        "user-agent": this.userAgent,
        referer: HOME,
        cookie: this.cookie
      }
    });
    const html = response.text || "";
    const match = html.match(/window\.__INITIAL_STATE__=(\{.*?\})<\/script>/s);
    if (!match) throw new XhsError("\u7B14\u8BB0\u9875\u9762\u89E3\u6790\u5931\u8D25", { kind: "parse" });
    let state;
    try {
      state = JSON.parse(match[1].replace(/\bundefined\b/g, '""'));
    } catch (error) {
      throw new XhsError("\u7B14\u8BB0\u9875\u9762\u6570\u636E\u4E0D\u662F\u5408\u6CD5 JSON", { kind: "parse" });
    }
    const card = state?.note?.noteDetailMap?.[noteId]?.note;
    if (!card) throw new XhsError("\u7B14\u8BB0\u4E0D\u5B58\u5728\u6216\u9700\u8981\u767B\u5F55\u540E\u67E5\u770B", { kind: "notfound" });
    return card;
  }
  async listComments(noteId, xsecToken = "", cursor = "") {
    const data = await this.call("/api/sns/web/v2/comment/page", {
      params: {
        note_id: noteId,
        cursor,
        image_formats: "jpg,webp,avif",
        xsec_token: xsecToken || ""
      }
    });
    return {
      comments: Array.isArray(data?.comments) ? data.comments : [],
      cursor: data?.cursor || "",
      hasMore: Boolean(data?.has_more)
    };
  }
};
function randomHex(length) {
  let out = "";
  while (out.length < length) {
    out += Math.floor(Math.random() * 4294967295).toString(16).padStart(8, "0");
  }
  return out.slice(0, length);
}
function randomUuid() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.randomUUID) return cryptoObj.randomUUID().replace(/-/g, "");
  return randomHex(32);
}
function normalizeSelf(data) {
  const raw = data?.user || data || {};
  return {
    userId: raw.user_id || raw.userId || raw.userid || raw.id || data?.user_id || data?.user_id_str || "",
    nickname: raw.nickname || raw.nick_name || raw.name || raw.user_name || raw.username || "\u5C0F\u7EA2\u4E66\u8D26\u53F7",
    avatar: raw.avatar || raw.image || ""
  };
}
function parseProfileBoards(html) {
  const marker = "__INITIAL_STATE__=";
  const index = String(html || "").indexOf(marker);
  if (index < 0) return null;
  const head = html.slice(index + marker.length);
  let depth = 0;
  let end = -1;
  for (let i = 0; i < head.length; i += 1) {
    if (head[i] === "{") depth += 1;
    else if (head[i] === "}") {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  if (end < 0) return null;
  let state;
  try {
    state = JSON.parse(head.slice(0, end).replace(/\bundefined\b/g, "null"));
  } catch {
    return null;
  }
  const list = state?.board?.userBoardList;
  if (!Array.isArray(list)) return null;
  return list.map((item) => ({
    id: String(item?.id || ""),
    name: String(item?.name || "(\u672A\u547D\u540D\u4E13\u8F91)"),
    total: Number(item?.total) || 0,
    privacy: Number(item?.privacy) || 0
  }));
}
function normalizeBoardList(data) {
  const candidates = [
    data?.boards,
    data?.board_list,
    data?.boardList,
    data?.user_board_list,
    data?.userBoardList,
    data?.list,
    data?.items,
    data?.data?.boards,
    data?.data?.board_list,
    data?.data?.boardList,
    data?.data?.userBoardList,
    data?.data?.list,
    data?.data?.items
  ];
  const list = candidates.find((item) => Array.isArray(item));
  if (!list) return [];
  return list.map((item) => ({
    id: String(item?.board_id ?? item?.boardId ?? item?.id ?? ""),
    name: String(item?.name ?? item?.title ?? "(\u672A\u547D\u540D\u4E13\u8F91)"),
    total: Number(item?.note_count ?? item?.noteCount ?? item?.total ?? item?.count) || 0,
    privacy: Number(item?.privacy ?? 0)
  })).filter((board) => board.id);
}
function dedupeBoards(boards) {
  const seen = /* @__PURE__ */ new Set();
  return boards.filter((board) => {
    if (!board?.id || seen.has(board.id)) return false;
    seen.add(board.id);
    return true;
  });
}
function normalizeList(data) {
  const notes = Array.isArray(data?.notes) ? data.notes : [];
  return {
    notes: notes.map((item) => ({
      noteId: item.note_id || item.noteId || item.id || item.note_card?.note_id || "",
      xsecToken: item.xsec_token || item.xsecToken || "",
      xsecSource: item.xsec_source || item.xsecSource || "pc_feed",
      title: item.display_title || item.note_card?.display_title || "",
      noteType: item.type || item.note_card?.type || ""
    })),
    cursor: data?.cursor || "",
    hasMore: Boolean(data?.has_more)
  };
}

// src/bili-sign.mjs
var MIXIN_KEY_ENC_TAB = [
  46,
  47,
  18,
  2,
  53,
  8,
  23,
  32,
  15,
  50,
  10,
  31,
  58,
  3,
  45,
  35,
  27,
  43,
  5,
  49,
  33,
  9,
  42,
  19,
  29,
  28,
  14,
  39,
  12,
  38,
  41,
  13,
  37,
  48,
  7,
  16,
  24,
  55,
  40,
  61,
  26,
  17,
  0,
  1,
  60,
  51,
  30,
  4,
  22,
  25,
  54,
  21,
  56,
  59,
  6,
  63,
  57,
  62,
  11,
  36,
  20,
  34,
  44,
  52
];
function mixinKey(imgKey, subKey) {
  const raw = `${imgKey}${subKey}`;
  return MIXIN_KEY_ENC_TAB.map((index) => raw[index] || "").join("").slice(0, 32);
}
function keyFromUrl(url) {
  const name = String(url || "").split("/").pop() || "";
  return name.split(".")[0];
}
function signWbi(params, { imgKey, subKey, wts } = {}) {
  const timestamp = wts ?? Math.floor(Date.now() / 1e3);
  const withTs = { ...params, wts: timestamp };
  const query = Object.keys(withTs).sort().map((key) => {
    const value = String(withTs[key]).replace(/[!'()*]/g, "");
    return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
  }).join("&");
  return { ...withTs, w_rid: md5(query + mixinKey(imgKey, subKey)) };
}

// src/bili-client.mjs
var API = "https://api.bilibili.com";
var REFERER = "https://www.bilibili.com/";
var DEFAULT_UA2 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
var BiliError = class extends Error {
  constructor(message, { code, status, kind = "api" } = {}) {
    super(message);
    this.name = "BiliError";
    this.code = code;
    this.status = status;
    this.kind = kind;
  }
};
var BiliClient = class {
  /**
   * @param {{cookie: string, request: Function, userAgent?: string}} options
   */
  constructor({ cookie, request, userAgent = DEFAULT_UA2 }) {
    this.cookie = String(cookie || "");
    this.request = request;
    this.userAgent = userAgent;
    this.wbi = null;
    this.account = null;
  }
  get loggedIn() {
    return /SESSDATA=/.test(this.cookie);
  }
  /** 网络 / 解析 / 限流类错误自动重试一次 */
  async call(path, params = {}, options = {}) {
    return withRetry(() => this.requestOnce(path, params, options), { retries: 1, waitMs: 500 });
  }
  async requestOnce(path, params = {}, { needWbi = false, allowCodes = [] } = {}) {
    let finalParams = { ...params };
    if (needWbi) {
      const keys = await this.getWbiKeys();
      finalParams = signWbi(finalParams, keys);
    }
    const query = Object.entries(finalParams).filter(([, value]) => value !== void 0 && value !== null && value !== "").map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join("&");
    const url = `${API}${path}${query ? `?${query}` : ""}`;
    let response;
    try {
      response = await this.request({
        url,
        method: "GET",
        headers: {
          "user-agent": this.userAgent,
          referer: REFERER,
          origin: "https://www.bilibili.com",
          cookie: this.cookie
        }
      });
    } catch (error) {
      throw new BiliError(`\u8BF7\u6C42\u5931\u8D25\uFF1A${error.message}`, { kind: "network" });
    }
    const status = response.status;
    if (status === 412) {
      throw new BiliError("\u89E6\u53D1 B \u7AD9\u98CE\u63A7\u6821\u9A8C\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5", { status, kind: "captcha" });
    }
    if (status === 429) {
      throw new BiliError("\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u5DF2\u88AB\u4E34\u65F6\u9650\u6D41", { status, kind: "ratelimit" });
    }
    if (status === 404) {
      throw new BiliError("\u63A5\u53E3\u4E0D\u5B58\u5728\u6216\u5185\u5BB9\u5DF2\u88AB\u5220\u9664", { status, kind: "notfound" });
    }
    const payload = response.json;
    if (!payload || typeof payload !== "object") {
      throw new BiliError(`\u8FD4\u56DE\u5185\u5BB9\u65E0\u6CD5\u89E3\u6790\uFF08HTTP ${status}\uFF09`, {
        status,
        kind: "parse"
      });
    }
    if (payload.code !== 0 && payload.code !== void 0 && !allowCodes.includes(payload.code)) {
      const message = payload.message || `\u63A5\u53E3\u9519\u8BEF ${payload.code}`;
      let kind = "api";
      if (payload.code === -101 || payload.code === -400 && /登录/.test(message)) kind = "auth";
      if (payload.code === -403) kind = "auth";
      if (payload.code === -799 || payload.code === -509) kind = "ratelimit";
      if (payload.code === -352 || payload.code === -412) kind = "captcha";
      if (payload.code === -404 || payload.code === 62002) kind = "notfound";
      throw new BiliError(message, { code: payload.code, status, kind });
    }
    return payload.data ?? payload.result ?? payload;
  }
  /** 登录态 + WBI 实时口令（每日轮换，缓存到本次会话） */
  async getAccount({ force = false } = {}) {
    if (this.account && !force) return this.account;
    const data = await this.call("/x/web-interface/nav", {}, { allowCodes: [-101] });
    const imgKey = keyFromUrl(data?.wbi_img?.img_url);
    const subKey = keyFromUrl(data?.wbi_img?.sub_url);
    if (imgKey && subKey) this.wbi = { imgKey, subKey };
    this.account = {
      isLogin: Boolean(data?.isLogin),
      mid: data?.mid || 0,
      uname: data?.uname || "B\u7AD9\u8D26\u53F7",
      avatar: data?.face || ""
    };
    return this.account;
  }
  async getWbiKeys() {
    if (!this.wbi) await this.getAccount();
    return this.wbi || { imgKey: "", subKey: "" };
  }
  async listFavFolders(mid) {
    const data = await this.call("/x/v3/fav/folder/created/list-all", { up_mid: mid });
    const list = Array.isArray(data?.list) ? data.list : [];
    return list.map((folder) => ({
      id: folder.id,
      fid: folder.fid,
      title: folder.title || `\u6536\u85CF\u5939 ${folder.id}`,
      mediaCount: folder.media_count ?? 0
    }));
  }
  async listFavMedia(mediaId, page = 1, pageSize = 20) {
    const data = await this.call("/x/v3/fav/resource/list", {
      media_id: mediaId,
      pn: page,
      ps: pageSize,
      order: "mtime",
      platform: "web"
    });
    const medias = Array.isArray(data?.medias) ? data.medias : [];
    return {
      info: {
        title: data?.info?.title || "",
        mediaCount: data?.info?.media_count ?? 0
      },
      items: medias.map((item) => ({
        id: item.id,
        type: item.type,
        bvid: item.bvid || item.bv_id || "",
        title: item.title || "",
        cover: item.cover || "",
        intro: item.intro || "",
        duration: item.duration || 0,
        upper: item.upper?.name || "",
        upperMid: item.upper?.mid || 0,
        play: item.cnt_info?.play ?? 0,
        danmaku: item.cnt_info?.danmaku ?? 0,
        collect: item.cnt_info?.collect ?? 0,
        pubtime: item.pubtime || item.ctime || 0,
        favTime: item.fav_time || 0
      })),
      hasMore: Boolean(data?.has_more)
    };
  }
  async listToView() {
    const data = await this.call("/x/v2/history/toview");
    const list = Array.isArray(data?.list) ? data.list : [];
    return list.map((item) => ({
      bvid: item.bvid || "",
      aid: item.aid || 0,
      title: item.title || "",
      cover: item.pic || "",
      intro: item.desc || "",
      duration: item.duration || 0,
      upper: item.owner?.name || "",
      upperMid: item.owner?.mid || 0,
      pubtime: item.pubdate || 0,
      favTime: (item.add_at || 0) * 1e3,
      shortLink: item.short_link_v2 || ""
    }));
  }
  async getVideo(bvid) {
    const data = await this.call("/x/web-interface/view", { bvid });
    return {
      aid: data.aid,
      bvid: data.bvid || bvid,
      cid: data.cid,
      title: data.title || "",
      desc: data.desc || "",
      cover: data.pic || "",
      duration: data.duration || 0,
      tname: data.tname || "",
      owner: { mid: data.owner?.mid || 0, name: data.owner?.name || "" },
      stat: {
        view: data.stat?.view ?? 0,
        danmaku: data.stat?.danmaku ?? 0,
        reply: data.stat?.reply ?? 0,
        favorite: data.stat?.favorite ?? 0,
        coin: data.stat?.coin ?? 0,
        share: data.stat?.share ?? 0,
        like: data.stat?.like ?? 0
      },
      pubdate: data.pubdate || 0,
      pages: Array.isArray(data.pages) ? data.pages.map((p) => ({ cid: p.cid, part: p.part })) : [],
      url: `https://www.bilibili.com/video/${data.bvid || bvid}`
    };
  }
  /** 拉取 CC 字幕（含 AI 字幕），返回纯文本；没有字幕时返回空串 */
  async getSubtitleText(video) {
    const data = await this.call(
      "/x/player/wbi/v2",
      { aid: video.aid, cid: video.cid, bvid: video.bvid },
      { needWbi: true }
    );
    const subtitles = data?.subtitle?.subtitles;
    if (!Array.isArray(subtitles) || subtitles.length === 0) return "";
    const chosen = subtitles.find((item) => /zh/i.test(item.lan)) || subtitles[0];
    const rawUrl = chosen.subtitle_url || "";
    if (!rawUrl) return "";
    const url = rawUrl.startsWith("//") ? `https:${rawUrl}` : rawUrl;
    const response = await this.request({
      url,
      method: "GET",
      headers: { "user-agent": this.userAgent, referer: REFERER }
    });
    const body = response.json?.body;
    if (!Array.isArray(body)) return "";
    return body.map((line) => String(line.content || "").trim()).filter(Boolean).join("\n");
  }
};

// src/render.mjs
function yamlScalar(value) {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "boolean") return value ? "true" : "false";
  if (Array.isArray(value)) {
    return `[${value.map((item) => yamlScalar(item)).join(", ")}]`;
  }
  return JSON.stringify(String(value ?? ""));
}
function frontmatter(entries) {
  const lines = ["---"];
  for (const [key, value] of entries) {
    if (value === void 0 || value === null || value === "") continue;
    lines.push(`${key}: ${yamlScalar(value)}`);
  }
  lines.push("---");
  return lines.join("\n");
}
function renderXhsNote({ note, sourceType, account, url, media, comments = [] }) {
  const noteId = note.note_id || note.noteId || "";
  const title = String(note.title || note.display_title || "").trim() || "\u65E0\u6807\u9898\u7B14\u8BB0";
  const interact = note.interact_info || note.interactInfo || {};
  const tags = Array.isArray(note.tag_list) ? note.tag_list.map((tag) => tag.name || tag) : [];
  const topics = tags.map((tag) => safeTag(tag)).filter(Boolean);
  const noteType = note.type === "video" ? "video" : "normal";
  const images = media.images || [];
  const fm = frontmatter([
    ["sourcePlatform", "xhs"],
    ["sourceType", sourceType],
    ["sourceId", noteId],
    ["accountId", account.userId],
    ["accountName", account.nickname],
    ["title", title],
    ["author", note.user?.nickname || note.user?.nick_name || ""],
    ["authorId", note.user?.user_id || note.user?.userId || ""],
    ["tags", ["xhs", sourceType, ...topics].filter(Boolean)],
    ["noteType", noteType],
    ["url", url],
    ["liked", parseCount(interact.liked_count ?? interact.likedCount)],
    ["collected", parseCount(interact.collected_count ?? interact.collectedCount)],
    ["comment", parseCount(interact.comment_count ?? interact.commentCount)],
    ["share", parseCount(interact.share_count ?? interact.shareCount)],
    ["publishedAt", toIso(note.time)],
    ["syncedAt", (/* @__PURE__ */ new Date()).toISOString()]
  ]);
  const body = [];
  body.push(`# ${title}`, "");
  if (media.cover) body.push(`![[${media.cover}]]`, "");
  if (note.desc) body.push(note.desc.trim(), "");
  if (images.length > 1) {
    body.push("## \u56FE\u7247", "");
    for (const image of images) body.push(`![[${image}]]`);
    body.push("");
  }
  if (media.video) {
    body.push("## \u89C6\u9891", "", `![[${media.video}]]`, "");
  }
  if (topics.length) {
    body.push(topics.map((tag) => `#${tag}`).join(" "), "");
  }
  if (comments.length) {
    body.push(`> [!quote]- \u8BC4\u8BBA\uFF08\u524D ${comments.length} \u6761\uFF09`);
    for (const comment of comments) {
      const user = comment.user_info?.nickname || comment.userInfo?.nickname || "\u533F\u540D\u7528\u6237";
      const likeCount = parseCount(comment.like_count ?? comment.likeCount);
      const when = toIso(comment.create_time ?? comment.createTime);
      const datePart = when ? ` \xB7 ${when.slice(0, 10)}` : "";
      body.push(`> **${user}**\uFF08\u2764 ${likeCount}\uFF09${datePart}`);
      const content = String(comment.content || "").trim().replace(/\n+/g, "\n> ");
      if (content) body.push(`> ${content}`);
      const replies = Array.isArray(comment.sub_comments) ? comment.sub_comments.slice(0, 3) : [];
      for (const reply of replies) {
        const replyUser = reply.user_info?.nickname || "\u533F\u540D\u7528\u6237";
        const replyText = String(reply.content || "").trim().replace(/\n+/g, " ");
        if (replyText) body.push(`> > **${replyUser}**\uFF1A${replyText}`);
      }
      body.push(">");
    }
    body.push("");
  }
  body.push("---", `[\u5728\u5C0F\u7EA2\u4E66\u67E5\u770B\u539F\u6587](${url})`, "");
  return {
    filename: `${safeFileName(title)} - ${noteId}.md`,
    content: `${fm}

${body.join("\n")}`
  };
}
function renderBiliNote({ video, sourceType, account, folder, url, media, subtitle = "", favTime = 0 }) {
  const bvid = video.bvid || "";
  const title = String(video.title || "").trim() || "\u65E0\u6807\u9898\u89C6\u9891";
  const stat = video.stat || {};
  const fm = frontmatter([
    ["sourcePlatform", "bilibili"],
    ["sourceType", sourceType],
    ["sourceId", bvid],
    ["accountId", String(account.mid || "")],
    ["accountName", account.uname || "B\u7AD9\u8D26\u53F7"],
    ["title", title],
    ["author", video.owner?.name || ""],
    ["authorId", String(video.owner?.mid || "")],
    ["folder", folder || ""],
    ["tags", ["bilibili", sourceType, safeTag(video.tname)].filter(Boolean)],
    ["category", video.tname || ""],
    ["url", url],
    ["duration", secondsToClock(video.duration)],
    ["durationSeconds", Number(video.duration) || 0],
    ["play", Number(stat.view) || 0],
    ["danmaku", Number(stat.danmaku) || 0],
    ["like", Number(stat.like) || 0],
    ["coin", Number(stat.coin) || 0],
    ["favorite", Number(stat.favorite) || 0],
    ["reply", Number(stat.reply) || 0],
    ["publishedAt", toIso(video.pubdate)],
    ["favAt", toIso(favTime)],
    ["syncedAt", (/* @__PURE__ */ new Date()).toISOString()]
  ]);
  const body = [];
  body.push(`# ${title}`, "");
  if (media.cover) body.push(`![[${media.cover}]]`, "");
  body.push(
    "- UP \u4E3B\uFF1A" + (video.owner?.name || "\u672A\u77E5"),
    `- \u65F6\u957F\uFF1A${secondsToClock(video.duration)}`,
    `- \u53D1\u5E03\u65F6\u95F4\uFF1A${toIso(video.pubdate).slice(0, 10) || "\u672A\u77E5"}`,
    `- \u539F\u6587\uFF1A[\u5728 B \u7AD9\u89C2\u770B](${url})`,
    ""
  );
  if (video.desc) {
    body.push("## \u7B80\u4ECB", "", video.desc.trim(), "");
  }
  if (subtitle) {
    body.push("## \u5B57\u5E55", "", "> [!quote]- \u5B57\u5E55\u5168\u6587");
    for (const line of subtitle.split("\n")) body.push(`> ${line}`);
    body.push("");
  }
  return {
    filename: `${safeFileName(title)} - ${bvid}.md`,
    content: `${fm}

${body.join("\n")}`
  };
}

// src/sync.mjs
var XHS_DIR = {
  bookmark: "\u6536\u85CF",
  like: "\u70B9\u8D5E",
  post: "\u6211\u7684\u53D1\u5E03"
};
function randomDelay(settings, platform) {
  const min = platform === "xhs" ? settings.xhsDelayMin : settings.biliDelayMin;
  const max = platform === "xhs" ? settings.xhsDelayMax : settings.biliDelayMax;
  return randomInt(Math.min(min, max), Math.max(min, max));
}
function isCancelled(ctx) {
  return typeof ctx.isCancelled === "function" && ctx.isCancelled();
}
var CancelledError = class extends Error {
  constructor() {
    super("\u5DF2\u505C\u6B62");
    this.name = "CancelledError";
  }
};
async function waitCancellable(ctx, ms) {
  let left = Math.max(0, Number(ms) || 0);
  while (left > 0) {
    if (isCancelled(ctx)) throw new CancelledError();
    const chunk = Math.min(200, left);
    await sleep(chunk);
    left -= chunk;
  }
  if (isCancelled(ctx)) throw new CancelledError();
}
async function pace(ctx, platform) {
  if (isCancelled(ctx)) throw new CancelledError();
  await waitCancellable(ctx, randomDelay(ctx.settings, platform));
}
function xhsImageUrls(note) {
  const list = note.image_list || note.imageList || [];
  return list.map((image) => {
    const info = image.info_list?.[0]?.url || image.infoList?.[0]?.url;
    const direct = image.url_default || image.urlDefault || image.urlPre || image.url_pre || image.url || "";
    if (direct) return direct;
    if (info) return info;
    const trace = image.trace_id || image.traceId;
    return trace ? `https://sns-img-bd.xhscdn.com/${trace}` : "";
  }).filter(Boolean);
}
function xhsVideoUrl(note) {
  const video = note.video;
  if (!video) return "";
  const key = video.consumer?.origin_video_key || video.consumer?.originVideoKey;
  if (key) return `https://sns-video-bd.xhscdn.com/${key}`;
  const stream = video.media?.stream || {};
  for (const codec of ["h264", "h265", "av1"]) {
    const list = stream[codec];
    if (Array.isArray(list) && list[0]?.masterUrl) return list[0].masterUrl;
  }
  return "";
}
function refererFor(url) {
  if (/hdslb\.com|bilibili\.com/.test(url)) return "https://www.bilibili.com/";
  if (/xhscdn\.com|xiaohongshu\.com/.test(url)) return "https://www.xiaohongshu.com/";
  return void 0;
}
async function downloadBinary(ctx, url) {
  const referer = refererFor(url);
  const response = await ctx.request({
    url,
    method: "GET",
    headers: referer ? { referer } : {}
  });
  if (response.arrayBuffer) return new Uint8Array(response.arrayBuffer);
  if (response.text) return new TextEncoder().encode(response.text);
  return null;
}
async function saveMedia(ctx, url, targetPath) {
  if (!url) return "";
  if (!ctx.force && await ctx.vault.exists(targetPath)) return targetPath;
  const maxBytes = Math.max(0, Number(ctx.settings?.maxMediaMB) || 0) * 1024 * 1024;
  try {
    const buffer = await withRetry(() => downloadBinary(ctx, url), {
      retries: 1,
      waitMs: 300,
      onRetry: () => ctx.log(`\u5A92\u4F53\u4E0B\u8F7D\u91CD\u8BD5\uFF1A${url}`)
    });
    if (!buffer || buffer.length === 0) return "";
    if (maxBytes > 0 && buffer.length > maxBytes) {
      ctx.log(`\u5A92\u4F53\u8D85\u8FC7 ${Math.round(maxBytes / 1024 / 1024)} MB \u4E0A\u9650\uFF0C\u5DF2\u8DF3\u8FC7\uFF1A${url}`);
      return "";
    }
    await ctx.vault.mkdirp(targetPath.split("/").slice(0, -1).join("/"));
    await ctx.vault.writeBinary(targetPath, buffer);
    return targetPath;
  } catch (error) {
    ctx.log(`\u5A92\u4F53\u4E0B\u8F7D\u5931\u8D25 ${url}\uFF1A${error.message}`);
    return "";
  }
}
function recordFailure(ctx, platform, { id, title, url, error }) {
  if (!Array.isArray(ctx.failures)) return null;
  const item = {
    platform,
    id: String(id || ""),
    title: String(title || ""),
    url: String(url || ""),
    kind: classifyError(error),
    message: String(error?.message || error || ""),
    at: (/* @__PURE__ */ new Date()).toISOString()
  };
  ctx.failures.push(item);
  return item;
}
function selectedByRetry(ctx, id) {
  if (!ctx.onlyIds) return true;
  if (typeof ctx.onlyIds.has === "function") return ctx.onlyIds.has(id);
  return true;
}
function makeRecord({ path, title, sourceUpdatedAt, hash }) {
  return {
    path,
    title: String(title || ""),
    sourceUpdatedAt: sourceUpdatedAt || "",
    hash: hash || "",
    syncedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function contentHash(content) {
  return md5(String(content || "").replace(/^syncedAt:.*$/gm, ""));
}
async function syncXhs(ctx) {
  const { settings, state, client } = ctx;
  const base = joinPath(settings.rootDir, settings.xhsDirName);
  const stats = { created: 0, updated: 0, skipped: 0, failed: 0, filtered: 0, media: 0, total: 0 };
  const range = resolveDateRange(settings);
  if (range) ctx.log(`\u65F6\u95F4\u8303\u56F4\uFF1A${range.label}\uFF08\u6309\u53D1\u5E03\u65F6\u95F4\uFF0C\u7F3A\u7701\u65F6\u7528\u5217\u8868\u65F6\u95F4\uFF09`);
  const account = await client.getSelfInfo();
  const accountDirName = safeFileName(account.nickname || account.userId, "\u5C0F\u7EA2\u4E66\u8D26\u53F7");
  state.xhs = state.xhs || {};
  const scopes = [];
  if (settings.syncXhsBookmarks) scopes.push("bookmark");
  if (settings.syncXhsLikes) scopes.push("like");
  if (settings.syncXhsPosts) scopes.push("post");
  if (scopes.length === 0) return stats;
  let processedSincePause = 0;
  const runPages = async (source) => {
    let cursor = "";
    let hasMore = true;
    let page = 0;
    while (hasMore) {
      if (isCancelled(ctx)) throw new CancelledError();
      const list = source.albumId ? await client.listBoardNotes(source.albumId, cursor) : source.scope === "bookmark" ? await client.listCollected(account.userId, cursor) : source.scope === "like" ? await client.listLiked(account.userId, cursor) : await client.listPosted(account.userId, cursor);
      page += 1;
      cursor = list.cursor;
      hasMore = list.hasMore && list.notes.length > 0;
      if (list.notes.length === 0) break;
      for (const item of list.notes) {
        if (isCancelled(ctx)) throw new CancelledError();
        if (!item.noteId) continue;
        if (!selectedByRetry(ctx, item.noteId)) continue;
        stats.total += 1;
        const record = state.xhs[item.noteId];
        const existed = Boolean(record?.path) && await ctx.vault.exists(record.path);
        if (!ctx.force && record) {
          if (record.filteredAt && !inDateRange(record.filteredAt, range)) {
            stats.filtered += 1;
            ctx.onProgress({ ...stats, message: `\u8D85\u51FA\u65F6\u95F4\u8303\u56F4\uFF0C\u8DF3\u8FC7 ${item.noteId}` });
            continue;
          }
          if (existed && !settings.detectUpdates) {
            stats.skipped += 1;
            ctx.onProgress({ ...stats, message: `\u5DF2\u5B58\u5728\uFF0C\u8DF3\u8FC7 ${item.noteId}` });
            continue;
          }
        }
        if (item.time && !inDateRange(item.time, range)) {
          stats.filtered += 1;
          state.xhs[item.noteId] = { path: "", filteredAt: item.time, syncedAt: (/* @__PURE__ */ new Date()).toISOString() };
          ctx.onProgress({ ...stats, message: `\u8D85\u51FA\u65F6\u95F4\u8303\u56F4\uFF0C\u8DF3\u8FC7 ${item.noteId}` });
          continue;
        }
        try {
          await pace(ctx, "xhs");
          const note = await client.getNote(item.noteId, item.xsecToken, item.xsecSource);
          note.note_id = note.note_id || item.noteId;
          const publishedAt = note.time || note.publish_time || note.last_update_time || item.time || 0;
          if (publishedAt && !inDateRange(publishedAt, range)) {
            stats.filtered += 1;
            state.xhs[item.noteId] = { path: "", filteredAt: publishedAt, syncedAt: (/* @__PURE__ */ new Date()).toISOString() };
            ctx.onProgress({ ...stats, message: `\u8D85\u51FA\u65F6\u95F4\u8303\u56F4\uFF0C\u8DF3\u8FC7 ${item.noteId}` });
            continue;
          }
          const mediaDir = joinPath(base, accountDirName, "\u5A92\u4F53", item.noteId);
          const imageUrls = xhsImageUrls(note);
          const images = [];
          for (let index = 0; index < imageUrls.length; index += 1) {
            const target = joinPath(mediaDir, `image-${index + 1}.${extFromUrl(imageUrls[index], "webp")}`);
            const saved = await saveMedia(ctx, imageUrls[index], target);
            if (saved) images.push(saved);
          }
          stats.media += images.length;
          let videoPath = "";
          if (settings.downloadXhsVideo) {
            const videoUrl = xhsVideoUrl(note);
            const target = joinPath(mediaDir, `video.${extFromUrl(videoUrl, "mp4")}`);
            videoPath = await saveMedia(ctx, videoUrl, target);
            if (videoPath) stats.media += 1;
          }
          let comments = [];
          if (settings.syncXhsComments) {
            await pace(ctx, "xhs");
            const commentPage = await client.listComments(item.noteId, item.xsecToken);
            comments = commentPage.comments.slice(0, Math.max(0, settings.xhsCommentLimit));
          }
          const tokened = item.xsecToken ? `?xsec_token=${encodeURIComponent(item.xsecToken)}&xsec_source=${encodeURIComponent(item.xsecSource || "pc_feed")}` : "";
          const url = `https://www.xiaohongshu.com/explore/${item.noteId}${tokened}`;
          const { filename, content } = renderXhsNote({
            note,
            sourceType: source.scope,
            account,
            url,
            media: { cover: images[0] || "", images, video: videoPath },
            comments
          });
          const notePath = joinPath(base, accountDirName, source.dirName, filename);
          const isNew = !record || !record.path;
          if (isNew && ctx.quota && !ctx.quota.unlimited && ctx.quota.remaining <= 0) {
            throw new QuotaExceededError();
          }
          const hash = contentHash(content);
          if (existed && !ctx.force && record.hash === hash && record.path === notePath) {
            stats.skipped += 1;
            ctx.onProgress({ ...stats, message: `\u5185\u5BB9\u672A\u53D8\u5316\uFF0C\u8DF3\u8FC7 ${filename}` });
            continue;
          }
          if (existed && record.path !== notePath && typeof ctx.vault.remove === "function") {
            await ctx.vault.remove(record.path);
            ctx.log(`\u6807\u9898\u53D8\u5316\uFF0C\u5DF2\u5220\u9664\u65E7\u6587\u4EF6 ${record.path}`);
          }
          await ctx.vault.mkdirp(joinPath(base, accountDirName, source.dirName));
          await ctx.vault.writeText(notePath, content);
          state.xhs[item.noteId] = makeRecord({
            path: notePath,
            title: String(note.title || note.display_title || "").trim(),
            sourceUpdatedAt: toIso(note.last_update_time || note.time || 0),
            hash
          });
          if (isNew) stats.created += 1;
          else stats.updated += 1;
          if (isNew && ctx.quota) await ctx.quota.consume();
          ctx.onProgress({ ...stats, message: `${isNew ? "\u5DF2\u5199\u5165" : "\u5DF2\u66F4\u65B0"} ${filename}` });
        } catch (error) {
          if (error instanceof CancelledError) throw error;
          if (error instanceof QuotaExceededError) throw error;
          const kind = classifyError(error);
          if (kind === "auth" || kind === "captcha" || kind === "ratelimit") throw error;
          stats.failed += 1;
          recordFailure(ctx, "xhs", {
            id: item.noteId,
            title: item.title,
            url: `https://www.xiaohongshu.com/explore/${item.noteId}`,
            error
          });
          ctx.log(`\u7B14\u8BB0 ${item.noteId} \u540C\u6B65\u5931\u8D25\uFF08${kind}\uFF09\uFF1A${error.message}`);
          ctx.onProgress({ ...stats, message: `\u5931\u8D25 ${item.noteId}` });
        }
        processedSincePause += 1;
        if (processedSincePause >= settings.batchSize) {
          processedSincePause = 0;
          if (settings.batchCooldownMin > 0) {
            const wait = randomInt(settings.batchCooldownMin, Math.max(settings.batchCooldownMin, settings.batchCooldownMax));
            ctx.log(`\u672C\u6279\u5B8C\u6210\uFF0C\u6309\u5B89\u5168\u8282\u594F\u7B49\u5F85 ${wait} \u79D2`);
            await waitCancellable(ctx, wait * 1e3);
          }
        }
      }
      if (page > 200) break;
      await pace(ctx, "xhs");
    }
  };
  const albumIds = (settings.xhsAlbumIds || []).filter(Boolean);
  if (scopes.includes("bookmark")) {
    if (settings.xhsAlbumNone) {
      ctx.log("\u5DF2\u6392\u9664\u5168\u90E8\u5C0F\u7EA2\u4E66\u6536\u85CF\u4E13\u8F91\uFF0C\u8DF3\u8FC7\u6536\u85CF\u540C\u6B65");
    } else if (albumIds.length) {
      const before = stats.total;
      for (const albumId of albumIds) {
        ctx.log(`\u6309\u4E13\u8F91\u540C\u6B65\uFF1A${albumId}`);
        await runPages({ albumId, scope: "bookmark", dirName: XHS_DIR.bookmark });
      }
      if (stats.total === before) {
        ctx.log("\u6240\u9009\u4E13\u8F91\u6CA1\u6709\u8FD4\u56DE\u4EFB\u4F55\u7B14\u8BB0\uFF0C\u5DF2\u56DE\u9000\u4E3A\u540C\u6B65\u5168\u90E8\u6536\u85CF");
        await runPages({ scope: "bookmark", dirName: XHS_DIR.bookmark });
      }
    } else {
      await runPages({ scope: "bookmark", dirName: XHS_DIR.bookmark });
    }
  }
  if (scopes.includes("like")) await runPages({ scope: "like", dirName: XHS_DIR.like });
  if (scopes.includes("post")) await runPages({ scope: "post", dirName: XHS_DIR.post });
  ctx.onProgress({ ...stats, message: "\u5C0F\u7EA2\u4E66\u540C\u6B65\u5B8C\u6210" });
  return stats;
}
async function syncBili(ctx) {
  const { settings, state, client } = ctx;
  const base = joinPath(settings.rootDir, settings.biliDirName);
  const stats = { created: 0, updated: 0, skipped: 0, failed: 0, filtered: 0, media: 0, total: 0 };
  const range = resolveDateRange(settings);
  if (range) ctx.log(`\u65F6\u95F4\u8303\u56F4\uFF1A${range.label}\uFF08\u6309\u53D1\u5E03\u65F6\u95F4\uFF0C\u7F3A\u7701\u65F6\u7528\u6536\u85CF\u65F6\u95F4\uFF09`);
  const account = await client.getAccount();
  if (!account.isLogin) throw new Error("B \u7AD9\u672A\u767B\u5F55\uFF1A\u8BF7\u586B\u5199\u6709\u6548\u7684 SESSDATA Cookie");
  const accountDirName = safeFileName(account.uname || String(account.mid), "B\u7AD9\u8D26\u53F7");
  state.bili = state.bili || {};
  const jobs = [];
  if (settings.syncBiliFavorites) {
    if (settings.biliFolderNone) {
      ctx.log("\u5DF2\u6392\u9664\u5168\u90E8 B \u7AD9\u6536\u85CF\u5939\uFF0C\u8DF3\u8FC7\u6536\u85CF\u5939\u540C\u6B65");
    }
    const folders = settings.biliFolderNone ? [] : await client.listFavFolders(account.mid);
    if (folders.length === 0) {
      ctx.log("\u8D26\u53F7\u4E0B\u6CA1\u6709\u53EF\u540C\u6B65\u7684\u6536\u85CF\u5939");
    } else {
      let selected = folders;
      if (settings.biliFolderIds.length) {
        selected = folders.filter(
          (folder) => settings.biliFolderIds.includes(folder.id) || settings.biliFolderIds.includes(folder.fid)
        );
        if (selected.length === 0) {
          ctx.log("\u6240\u9009\u6536\u85CF\u5939\u4E0D\u5B58\u5728\u6216\u4E3A\u7A7A\uFF0C\u5DF2\u56DE\u9000\u4E3A\u540C\u6B65\u5168\u90E8\u6536\u85CF\u5939");
          selected = folders;
        }
      }
      for (const folder of selected) jobs.push({ type: "favorite", folder });
    }
  }
  if (settings.syncBiliToView) jobs.push({ type: "toview" });
  let processedSincePause = 0;
  for (const job of jobs) {
    const folderTitle = job.type === "toview" ? "\u7A0D\u540E\u518D\u770B" : job.folder.title;
    let page = 1;
    let hasMore = true;
    while (hasMore) {
      if (isCancelled(ctx)) throw new CancelledError();
      let items;
      if (job.type === "toview") {
        items = page === 1 ? await client.listToView() : [];
        hasMore = false;
      } else {
        const result = await client.listFavMedia(job.folder.id, page, 20);
        items = result.items;
        hasMore = result.hasMore;
        page += 1;
      }
      if (items.length === 0) break;
      for (const item of items) {
        if (isCancelled(ctx)) throw new CancelledError();
        if (!item.bvid) {
          stats.failed += 1;
          ctx.log(`\u6536\u85CF\u9879\u300C${item.title || item.id}\u300D\u4E0D\u662F\u89C6\u9891\u7A3F\u4EF6\uFF0C\u5DF2\u8DF3\u8FC7`);
          recordFailure(ctx, "bili", {
            id: item.id,
            title: item.title,
            error: { kind: "notfound", message: "\u6536\u85CF\u9879\u4E0D\u662F\u89C6\u9891\u7A3F\u4EF6" }
          });
          continue;
        }
        if (!selectedByRetry(ctx, item.bvid)) continue;
        stats.total += 1;
        const record = state.bili[item.bvid];
        const existed = Boolean(record?.path) && await ctx.vault.exists(record.path);
        if (!ctx.force && record) {
          if (record.filteredAt && !inDateRange(record.filteredAt, range)) {
            stats.filtered += 1;
            ctx.onProgress({ ...stats, message: `\u8D85\u51FA\u65F6\u95F4\u8303\u56F4\uFF0C\u8DF3\u8FC7 ${item.bvid}` });
            continue;
          }
          if (existed && !settings.detectUpdates) {
            stats.skipped += 1;
            ctx.onProgress({ ...stats, message: `\u5DF2\u5B58\u5728\uFF0C\u8DF3\u8FC7 ${item.bvid}` });
            continue;
          }
        }
        const itemTime = item.pubtime || item.favTime || 0;
        if (itemTime && !inDateRange(itemTime, range)) {
          stats.filtered += 1;
          state.bili[item.bvid] = { path: "", filteredAt: itemTime, syncedAt: (/* @__PURE__ */ new Date()).toISOString() };
          ctx.onProgress({ ...stats, message: `\u8D85\u51FA\u65F6\u95F4\u8303\u56F4\uFF0C\u8DF3\u8FC7 ${item.bvid}` });
          continue;
        }
        try {
          await pace(ctx, "bili");
          const video = await client.getVideo(item.bvid);
          video.bvid = video.bvid || item.bvid;
          const mediaDir = joinPath(base, accountDirName, "\u5A92\u4F53", item.bvid);
          const coverUrl = video.cover || item.cover;
          const cover = await saveMedia(
            ctx,
            coverUrl,
            joinPath(mediaDir, `cover.${extFromUrl(coverUrl, "jpg")}`)
          );
          if (cover) stats.media += 1;
          let subtitle = "";
          if (settings.syncBiliSubtitle) {
            try {
              await pace(ctx, "bili");
              subtitle = await client.getSubtitleText(video);
            } catch (error) {
              ctx.log(`\u5B57\u5E55\u83B7\u53D6\u5931\u8D25 ${item.bvid}\uFF1A${error.message}`);
            }
          }
          const url = item.shortLink || video.url || `https://www.bilibili.com/video/${item.bvid}`;
          const { filename, content } = renderBiliNote({
            video,
            sourceType: job.type,
            account,
            folder: folderTitle,
            url,
            media: { cover },
            subtitle,
            favTime: item.favTime
          });
          const notePath = joinPath(base, accountDirName, safeFileName(folderTitle, "\u6536\u85CF\u5939"), filename);
          const isNew = !record || !record.path;
          if (isNew && ctx.quota && !ctx.quota.unlimited && ctx.quota.remaining <= 0) {
            throw new QuotaExceededError();
          }
          const hash = contentHash(content);
          if (existed && !ctx.force && record.hash === hash && record.path === notePath) {
            stats.skipped += 1;
            ctx.onProgress({ ...stats, message: `\u5185\u5BB9\u672A\u53D8\u5316\uFF0C\u8DF3\u8FC7 ${filename}` });
            continue;
          }
          if (existed && record.path !== notePath && typeof ctx.vault.remove === "function") {
            await ctx.vault.remove(record.path);
            ctx.log(`\u6807\u9898\u53D8\u5316\uFF0C\u5DF2\u5220\u9664\u65E7\u6587\u4EF6 ${record.path}`);
          }
          await ctx.vault.mkdirp(joinPath(base, accountDirName, safeFileName(folderTitle, "\u6536\u85CF\u5939")));
          await ctx.vault.writeText(notePath, content);
          state.bili[item.bvid] = makeRecord({
            path: notePath,
            title: String(video.title || "").trim(),
            sourceUpdatedAt: toIso(video.pubdate || 0),
            hash
          });
          if (isNew) stats.created += 1;
          else stats.updated += 1;
          if (isNew && ctx.quota) await ctx.quota.consume();
          ctx.onProgress({ ...stats, message: `${isNew ? "\u5DF2\u5199\u5165" : "\u5DF2\u66F4\u65B0"} ${filename}` });
        } catch (error) {
          if (error instanceof CancelledError) throw error;
          if (error instanceof QuotaExceededError) throw error;
          const kind = classifyError(error);
          if (kind === "auth" || kind === "captcha" || kind === "ratelimit") throw error;
          stats.failed += 1;
          recordFailure(ctx, "bili", {
            id: item.bvid,
            title: item.title,
            url: `https://www.bilibili.com/video/${item.bvid}`,
            error
          });
          ctx.log(`\u89C6\u9891 ${item.bvid} \u540C\u6B65\u5931\u8D25\uFF08${kind}\uFF09\uFF1A${error.message}`);
          ctx.onProgress({ ...stats, message: `\u5931\u8D25 ${item.bvid}` });
        }
        processedSincePause += 1;
        if (processedSincePause >= settings.batchSize) {
          processedSincePause = 0;
          if (settings.batchCooldownMin > 0) {
            const wait = randomInt(settings.batchCooldownMin, Math.max(settings.batchCooldownMin, settings.batchCooldownMax));
            ctx.log(`\u672C\u6279\u5B8C\u6210\uFF0C\u6309\u5B89\u5168\u8282\u594F\u7B49\u5F85 ${wait} \u79D2`);
            await waitCancellable(ctx, wait * 1e3);
          }
        }
      }
      if (job.type !== "toview") await pace(ctx, "bili");
    }
  }
  ctx.onProgress({ ...stats, message: "B \u7AD9\u540C\u6B65\u5B8C\u6210" });
  return stats;
}

// src/report.mjs
var PLATFORM_LABEL = { xhs: "\u5C0F\u7EA2\u4E66", bili: "B \u7AD9" };
function pad(value) {
  return String(value).padStart(2, "0");
}
function timestampLabel(date = /* @__PURE__ */ new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}${pad(date.getMinutes())}`;
}
function reportFileName(date = /* @__PURE__ */ new Date()) {
  return `\u540C\u6B65\u62A5\u544A ${timestampLabel(date)}.md`;
}
function logFileName(date = /* @__PURE__ */ new Date()) {
  return `\u65E5\u5FD7 ${timestampLabel(date)}.md`;
}
function reportDir(rootDir) {
  return joinPath(rootDir || "\u5185\u5BB9\u540C\u6B65", "_\u540C\u6B65\u62A5\u544A");
}
function reportPath(rootDir, date = /* @__PURE__ */ new Date()) {
  return joinPath(reportDir(rootDir), reportFileName(date));
}
function logPath(rootDir, date = /* @__PURE__ */ new Date()) {
  return joinPath(reportDir(rootDir), logFileName(date));
}
function platformLabel(platform) {
  return PLATFORM_LABEL[platform] || platform || "\u672A\u77E5\u5E73\u53F0";
}
function statsLine(stats) {
  return [
    `\u65B0\u589E ${stats.created ?? 0}`,
    `\u66F4\u65B0 ${stats.updated ?? 0}`,
    `\u8DF3\u8FC7 ${stats.skipped ?? 0}`,
    `\u8303\u56F4\u5916 ${stats.filtered ?? 0}`,
    `\u5931\u8D25 ${stats.failed ?? 0}`,
    `\u5A92\u4F53 ${stats.media ?? 0}`
  ].join(" / ");
}
function buildReport({
  startedAt,
  endedAt,
  entries = [],
  failures = [],
  quotaText = "",
  trigger = ""
}) {
  const end = endedAt || /* @__PURE__ */ new Date();
  const start = startedAt || end;
  const elapsed = Math.max(0, Math.round((end.getTime() - start.getTime()) / 1e3));
  const total = entries.reduce(
    (acc, entry) => {
      acc.created += entry.stats?.created ?? 0;
      acc.updated += entry.stats?.updated ?? 0;
      acc.skipped += entry.stats?.skipped ?? 0;
      acc.filtered += entry.stats?.filtered ?? 0;
      acc.failed += entry.stats?.failed ?? 0;
      return acc;
    },
    { created: 0, updated: 0, skipped: 0, filtered: 0, failed: 0 }
  );
  const lines = [
    "---",
    "type: sync-report",
    `syncedAt: "${end.toISOString()}"`,
    `platforms: [${entries.map((entry) => JSON.stringify(platformLabel(entry.platform))).join(", ")}]`,
    "---",
    "",
    `# \u540C\u6B65\u62A5\u544A ${timestampLabel(end)}`,
    "",
    `- \u5F00\u59CB\uFF1A${start.toLocaleString("zh-CN")}`,
    `- \u7ED3\u675F\uFF1A${end.toLocaleString("zh-CN")}`,
    `- \u7528\u65F6\uFF1A${secondsToClock(elapsed)}`,
    `- \u6C47\u603B\uFF1A\u65B0\u589E ${total.created}\uFF0C\u66F4\u65B0 ${total.updated}\uFF0C\u8DF3\u8FC7 ${total.skipped}\uFF0C\u8303\u56F4\u5916 ${total.filtered}\uFF0C\u5931\u8D25 ${total.failed}`
  ];
  if (quotaText) lines.push(`- \u989D\u5EA6\uFF1A${quotaText}`);
  if (trigger) lines.push(`- \u89E6\u53D1\uFF1A${trigger}`);
  lines.push(
    "",
    "## \u5206\u5E73\u53F0\u7ED3\u679C",
    "",
    "| \u5E73\u53F0 | \u65B0\u589E | \u66F4\u65B0 | \u8DF3\u8FC7 | \u8303\u56F4\u5916 | \u5931\u8D25 | \u5A92\u4F53 |",
    "| --- | --- | --- | --- | --- | --- | --- |"
  );
  if (entries.length === 0) lines.push("| \u672A\u6267\u884C | 0 | 0 | 0 | 0 | 0 | 0 |");
  for (const entry of entries) {
    const stats = entry.stats || {};
    lines.push(
      `| ${platformLabel(entry.platform)} | ${stats.created ?? 0} | ${stats.updated ?? 0} | ${stats.skipped ?? 0} | ${stats.filtered ?? 0} | ${stats.failed ?? 0} | ${stats.media ?? 0} |`
    );
  }
  lines.push("", "## \u5931\u8D25\u6761\u76EE", "");
  if (failures.length === 0) {
    lines.push("\u65E0\u3002");
  } else {
    lines.push("\u53EF\u5728\u8BBE\u7F6E\u9875\u70B9\u300C\u53EA\u91CD\u8BD5\u5931\u8D25\u9879\u300D\uFF0C\u6216\u76F4\u63A5\u518D\u70B9\u4E00\u6B21\u540C\u6B65\uFF08\u5DF2\u6210\u529F\u7684\u4E0D\u4F1A\u91CD\u590D\u5165\u5E93\uFF09\u3002", "");
    for (const item of failures) {
      const title = item.title ? `\u300C${item.title}\u300D` : "";
      lines.push(
        `- ${platformLabel(item.platform)} ${title}${item.id ? `\uFF08${item.id}\uFF09` : ""} \xB7 ${item.kind || "api"} \xB7 ${item.message || "\u672A\u77E5\u9519\u8BEF"}`
      );
    }
  }
  lines.push("", "## \u5EFA\u8BAE", "");
  if (total.failed > 0) {
    lines.push("- \u5148\u53EA\u91CD\u8BD5\u5931\u8D25\u9879\uFF0C\u907F\u514D\u628A\u6574\u8F6E\u540C\u6B65\u518D\u8DD1\u4E00\u904D\u3002");
  }
  if (entries.some((entry) => (entry.stats?.filtered ?? 0) > 0)) {
    lines.push("- \u6709\u6761\u76EE\u843D\u5728\u65F6\u95F4\u8303\u56F4\u5916\uFF0C\u5982\u9700\u8865\u5168\u8BF7\u8C03\u6574\u300C\u540C\u6B65\u65F6\u95F4\u8303\u56F4\u300D\u3002");
  }
  if (total.created === 0 && total.failed === 0) {
    lines.push("- \u672C\u8F6E\u6CA1\u6709\u65B0\u589E\uFF0C\u8BF4\u660E\u5F53\u524D\u8303\u56F4\u5185\u90FD\u5DF2\u540C\u6B65\u5B8C\u6210\u3002");
  }
  if (lines[lines.length - 1] === "") lines.pop();
  lines.push("");
  return lines.join("\n");
}
function buildLogExport({ logs = [], settings = {}, stats = null, exportedAt = /* @__PURE__ */ new Date() }) {
  const lines = [
    "---",
    "type: sync-log",
    `exportedAt: "${exportedAt.toISOString()}"`,
    "---",
    "",
    `# \u540C\u6B65\u65E5\u5FD7 ${timestampLabel(exportedAt)}`,
    "",
    "## \u8FD0\u884C\u65E5\u5FD7",
    "",
    "```text",
    ...logs.length ? logs : ["\u6682\u65E0\u65E5\u5FD7"],
    "```",
    "",
    "## \u5173\u952E\u914D\u7F6E",
    "",
    `- \u6839\u76EE\u5F55\uFF1A${settings.rootDir || ""}`,
    `- \u65F6\u95F4\u8303\u56F4\uFF1A${settings.dateRangeMode || "all"}`,
    `- \u5C0F\u7EA2\u4E66\uFF1A\u6536\u85CF ${Boolean(settings.syncXhsBookmarks)} / \u70B9\u8D5E ${Boolean(
      settings.syncXhsLikes
    )} / \u6211\u7684\u53D1\u5E03 ${Boolean(settings.syncXhsPosts)}`,
    `- B \u7AD9\uFF1A\u6536\u85CF\u5939 ${Boolean(settings.syncBiliFavorites)} / \u7A0D\u540E\u518D\u770B ${Boolean(
      settings.syncBiliToView
    )}`,
    `- \u8BF7\u6C42\u95F4\u9694\uFF1A\u5C0F\u7EA2\u4E66 ${settings.xhsDelayMin}\u2013${settings.xhsDelayMax}ms\uFF0CB \u7AD9 ${settings.biliDelayMin}\u2013${settings.biliDelayMax}ms`,
    `- \u5A92\u4F53\u4E0A\u9650\uFF1A${settings.maxMediaMB || 0} MB`,
    `- \u5B9A\u65F6\u540C\u6B65\uFF1A${settings.scheduleEnabled ? "\u5DF2\u5F00\u542F" : "\u672A\u5F00\u542F"}`
  ];
  if (stats) {
    lines.push("", "## \u6700\u8FD1\u4E00\u6B21\u7ED3\u679C", "", `- ${statsLine(stats)}`);
  }
  lines.push("");
  return lines.join("\n");
}

// src/main.mjs
var PLUGIN_LABEL = "\u5C0F\u7EA2\u4E66 \xB7 B\u7AD9 \u540C\u6B65\u52A9\u624B";
async function httpRequest({ url, method = "GET", headers = {}, body }) {
  return (0, import_obsidian.requestUrl)({ url, method, headers, body, throw: false });
}
function createVaultPort(app) {
  const adapter = app.vault.adapter;
  async function mkdirp(dir) {
    if (!dir) return;
    const segments = dir.split("/");
    let current = "";
    for (const segment of segments) {
      current = current ? `${current}/${segment}` : segment;
      if (!await adapter.exists(current)) {
        try {
          await adapter.mkdir(current);
        } catch (error) {
          if (!await adapter.exists(current)) throw error;
        }
      }
    }
  }
  return {
    exists: (path) => adapter.exists(path),
    mkdirp,
    writeText: (path, text) => adapter.write(path, text),
    remove: async (path) => {
      if (typeof adapter.remove === "function") await adapter.remove(path);
    },
    writeBinary: async (path, data) => {
      let buffer = data;
      if (ArrayBuffer.isView(data)) {
        buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
      }
      await adapter.writeBinary(path, buffer);
    }
  };
}
var XhsBiliSyncPlugin = class extends import_obsidian.Plugin {
  async onload() {
    await this.loadSettings();
    this.logs = [];
    this.running = false;
    this.cancelled = false;
    this.currentStats = null;
    this.folderCache = { xhs: null, bili: null };
    this.folderLoading = { xhs: false, bili: false };
    this.lastReportPath = "";
    this.scheduleState = createScheduleState(Date.now());
    this.statusBar = this.addStatusBarItem();
    this.statusBar.setText(PLUGIN_LABEL);
    this.addRibbonIcon("refresh-cw", `\u540C\u6B65\u5C0F\u7EA2\u4E66 / B\u7AD9`, () => {
      if (this.running) this.stopSync();
      else this.runSync(["xhs", "bili"]);
    });
    this.addCommand({ id: "sync-xhs", name: "\u540C\u6B65\u5C0F\u7EA2\u4E66\uFF08\u6536\u85CF / \u70B9\u8D5E / \u6211\u7684\u53D1\u5E03\uFF09", callback: () => this.runSync(["xhs"]) });
    this.addCommand({ id: "sync-bili", name: "\u540C\u6B65 B \u7AD9\uFF08\u6536\u85CF\u5939 / \u7A0D\u540E\u518D\u770B\uFF09", callback: () => this.runSync(["bili"]) });
    this.addCommand({ id: "sync-all", name: "\u540C\u6B65\u5168\u90E8\u6765\u6E90", callback: () => this.runSync(["xhs", "bili"]) });
    this.addCommand({ id: "stop-sync", name: "\u505C\u6B62\u540C\u6B65", callback: () => this.stopSync() });
    this.addCommand({ id: "check-login", name: "\u68C0\u6D4B\u8D26\u53F7\u767B\u5F55\u72B6\u6001", callback: () => this.checkLogin(true) });
    this.addCommand({ id: "retry-failed", name: "\u53EA\u91CD\u8BD5\u5931\u8D25\u7684\u6761\u76EE", callback: () => this.runSync(["xhs", "bili"], { retryOnly: true }) });
    this.addCommand({ id: "export-log", name: "\u5BFC\u51FA\u540C\u6B65\u65E5\u5FD7", callback: () => this.exportLog() });
    this.setupScheduler();
    this.addSettingTab(new SyncSettingTab(this.app, this));
  }
  onunload() {
    this.cancelled = true;
    if (this.scheduleTimer) clearInterval(this.scheduleTimer);
    if (this.scheduleStartupTimer) clearTimeout(this.scheduleStartupTimer);
  }
  async loadSettings() {
    const data = await this.loadData();
    this.settings = normalizeSettings(data?.settings ?? data ?? {});
    this.syncState = data?.syncState ?? { xhs: {}, bili: {} };
    this.usage = normalizeUsage(data?.usage);
    this.failures = Array.isArray(data?.failures) ? data.failures : [];
  }
  async saveSettings() {
    await this.saveData({
      settings: this.settings,
      syncState: this.syncState,
      usage: this.usage,
      failures: this.failures || []
    });
  }
  log(message) {
    const line = `[${(/* @__PURE__ */ new Date()).toLocaleTimeString()}] ${message}`;
    this.logs.push(line);
    if (this.logs.length > 200) this.logs.shift();
    if (this.logEl) this.logEl.setText(this.logs.join("\n"));
  }
  onProgress(platform, stats) {
    const label = platform === "xhs" ? "\u5C0F\u7EA2\u4E66" : "B\u7AD9";
    this.currentStats = { ...stats, platform: label };
    this.statusBar.setText(
      `${label} \u65B0\u589E ${stats.created} / \u66F4\u65B0 ${stats.updated ?? 0} / \u8DF3\u8FC7 ${stats.skipped} / \u8303\u56F4\u5916 ${stats.filtered ?? 0} / \u5931\u8D25 ${stats.failed}`
    );
    if (stats.message) this.log(`${label}\uFF1A${stats.message}`);
  }
  stopSync() {
    if (!this.running) {
      new import_obsidian.Notice("\u5F53\u524D\u6CA1\u6709\u6B63\u5728\u8FD0\u884C\u7684\u540C\u6B65\u4EFB\u52A1");
      return;
    }
    this.cancelled = true;
    this.statusBar.setText("\u6B63\u5728\u505C\u6B62\u540C\u6B65\u2026");
    new import_obsidian.Notice("\u6B63\u5728\u505C\u6B62\uFF0C\u5F53\u524D\u9650\u901F\u7B49\u5F85\u4F1A\u7ACB\u523B\u4E2D\u65AD");
    this.log("\u7528\u6237\u8BF7\u6C42\u505C\u6B62\u540C\u6B65");
    if (this.settingTab) this.settingTab.display();
  }
  xhsClient() {
    return new XhsClient({ cookie: this.settings.xhsCookie, request: httpRequest });
  }
  biliClient() {
    return new BiliClient({ cookie: this.settings.biliCookie, request: httpRequest });
  }
  async checkLogin(verbose = false) {
    const lines = [];
    if (this.settings.xhsCookie) {
      try {
        const account = await this.xhsClient().getSelfInfo();
        lines.push(`\u5C0F\u7EA2\u4E66\uFF1A${account.nickname}`);
      } catch (error) {
        lines.push(`\u5C0F\u7EA2\u4E66\uFF1A\u68C0\u6D4B\u5931\u8D25\uFF08${error.message}\uFF09`);
      }
    } else {
      lines.push("\u5C0F\u7EA2\u4E66\uFF1A\u672A\u586B\u5199 Cookie");
    }
    if (this.settings.biliCookie) {
      try {
        const account = await this.biliClient().getAccount({ force: true });
        lines.push(`B \u7AD9\uFF1A${account.isLogin ? account.uname : "\u672A\u767B\u5F55\uFF08Cookie \u65E0\u6548\uFF09"}`);
      } catch (error) {
        lines.push(`B \u7AD9\uFF1A\u68C0\u6D4B\u5931\u8D25\uFF08${error.message}\uFF09`);
      }
    } else {
      lines.push("B \u7AD9\uFF1A\u672A\u586B\u5199 Cookie");
    }
    const text = lines.join("\n");
    if (verbose) new import_obsidian.Notice(text, 8e3);
    this.log(text.replace(/\n/g, "\uFF1B"));
    return text;
  }
  /** 每分钟检查一次定时触发；启动后 30 秒先检查一次，覆盖「启动后 0 分钟」 */
  setupScheduler() {
    const tick = () => {
      this.checkSchedule();
    };
    const interval = setInterval(tick, 60 * 1e3);
    const startup = setTimeout(tick, 30 * 1e3);
    if (typeof this.registerInterval === "function") {
      this.registerInterval(interval);
      this.registerInterval(startup);
    } else {
      this.scheduleTimer = interval;
      this.scheduleStartupTimer = startup;
      if (typeof interval.unref === "function") interval.unref();
      if (typeof startup.unref === "function") startup.unref();
    }
  }
  async checkSchedule() {
    if (!this.settings?.scheduleEnabled) return;
    if (this.running) return;
    const now = Date.now();
    const triggers = dueTriggers(this.settings, this.scheduleState, now);
    if (triggers.length === 0) return;
    const platforms = schedulePlatforms(this.settings);
    if (platforms.length === 0) return;
    markTriggers(this.settings, this.scheduleState, triggers, now);
    const reason = triggers.map((item) => SCHEDULE_TRIGGER_LABEL[item] || item).join(" + ");
    this.log(`\u5B9A\u65F6\u540C\u6B65\u89E6\u53D1\uFF08${reason}\uFF09`);
    await this.runSync(platforms, { scheduled: true, reason });
  }
  async runSync(platforms = [], options = {}) {
    const { retryOnly = false, scheduled = false, reason = "" } = options;
    const notify = (message, timeout = 8e3) => {
      if (scheduled) {
        this.log(`[\u5B9A\u65F6] ${String(message).replace(/\n/g, " ")}`);
        this.statusBar.setText(`\u5B9A\u65F6\u540C\u6B65\uFF1A${String(message).split("\n")[0].slice(0, 48)}`);
      } else {
        new import_obsidian.Notice(message, timeout);
      }
    };
    if (this.running) {
      notify("\u5DF2\u6709\u540C\u6B65\u4EFB\u52A1\u5728\u8FD0\u884C\uFF0C\u53EF\u5728\u8BBE\u7F6E\u9875\u70B9\u300C\u505C\u6B62\u540C\u6B65\u300D\u540E\u518D\u5F00\u59CB");
      return;
    }
    const requested = (platforms || []).filter(Boolean);
    const targets = [];
    const onlyIds = {};
    if (retryOnly) {
      for (const platform of requested) {
        const ids = (this.failures || []).filter((item) => item && item.platform === platform && item.id).map((item) => item.id);
        if (ids.length) {
          onlyIds[platform] = new Set(ids);
          targets.push(platform);
        }
      }
      if (targets.length === 0) {
        notify("\u6CA1\u6709\u5F85\u91CD\u8BD5\u7684\u5931\u8D25\u9879");
        return;
      }
    } else {
      targets.push(...requested);
    }
    const active = [];
    for (const platform of targets) {
      if (platform === "xhs" && !this.settings.xhsCookie) {
        notify("\u8BF7\u5148\u5728\u63D2\u4EF6\u8BBE\u7F6E\u91CC\u586B\u5199\u5C0F\u7EA2\u4E66 Cookie");
        continue;
      }
      if (platform === "bili" && !this.settings.biliCookie) {
        notify("\u8BF7\u5148\u5728\u63D2\u4EF6\u8BBE\u7F6E\u91CC\u586B\u5199 B \u7AD9 Cookie\uFF08SESSDATA\uFF09");
        continue;
      }
      active.push(platform);
    }
    if (active.length === 0) return;
    this.running = true;
    this.cancelled = false;
    this.currentStats = null;
    if (this.settingTab) this.settingTab.display();
    const startedAt = /* @__PURE__ */ new Date();
    const entries = [];
    const failures = [];
    const vault = createVaultPort(this.app);
    const quota = createQuotaGuard({ usage: this.usage, persist: () => this.saveSettings() });
    if (!quota.unlimited && quota.remaining <= 0) {
      this.running = false;
      notify(
        `\u514D\u8D39\u8BD5\u7528\u989D\u5EA6\u5DF2\u7528\u5B8C\uFF08\u5DF2\u7D2F\u8BA1\u5165\u5E93 ${this.usage.used} \u6761\uFF09\u3002
${UPGRADE_HINT}\uFF1A\xA59.9 \u6C38\u4E45\u4E70\u65AD\uFF0C\u6216 \xA55 \u52A0 ${EXTRA_BATCH} \u6761\u3002
\u5728\u8BBE\u7F6E\u9875\u8F93\u5165\u6388\u6743\u7801\u5373\u53EF\u7EE7\u7EED\u3002`,
        12e3
      );
      if (this.settingTab) this.settingTab.display();
      return;
    }
    const makeContext = (platform, client) => ({
      settings: this.settings,
      state: this.syncState,
      vault,
      client,
      quota,
      request: httpRequest,
      log: (message) => this.log(message),
      onProgress: (stats) => this.onProgress(platform, stats),
      isCancelled: () => this.cancelled,
      force: this.settings.forceResync,
      failures,
      onlyIds: onlyIds[platform]
    });
    try {
      for (const platform of active) {
        if (this.cancelled) throw new CancelledError();
        const label = platform === "xhs" ? "\u5C0F\u7EA2\u4E66" : "B\u7AD9";
        this.log(`\u5F00\u59CB\u540C\u6B65${label}${retryOnly ? "\uFF08\u4EC5\u5931\u8D25\u9879\uFF09" : ""}`);
        const stats = await this.runPlatform(
          platform,
          makeContext(platform, platform === "xhs" ? this.xhsClient() : this.biliClient()),
          notify
        );
        entries.push({ platform, stats });
        this.lastStats = stats;
        notify(
          `${label}\u540C\u6B65\u5B8C\u6210\uFF1A\u65B0\u589E ${stats.created}\uFF0C\u66F4\u65B0 ${stats.updated ?? 0}\uFF0C\u8DF3\u8FC7 ${stats.skipped}\uFF0C\u8303\u56F4\u5916 ${stats.filtered}\uFF0C\u5931\u8D25 ${stats.failed}`,
          8e3
        );
        if (platform === "xhs" && active.includes("bili")) await sleep(800);
      }
    } catch (error) {
      if (error instanceof CancelledError || error.name === "CancelledError") {
        const done = this.currentStats?.created ?? 0;
        const message = `\u5DF2\u505C\u6B62\uFF0C\u5DF2\u5B8C\u6210 ${done} \u6761\uFF08\u53EF\u76F4\u63A5\u518D\u6B21\u540C\u6B65\uFF0C\u4ECE\u65AD\u70B9\u7EE7\u7EED\uFF09`;
        this.statusBar.setText(`\u5DF2\u505C\u6B62\uFF0C\u5DF2\u5B8C\u6210 ${done} \u6761`);
        this.log(`\u540C\u6B65\u5DF2\u505C\u6B62\uFF0C\u5DF2\u5B8C\u6210 ${done} \u6761`);
        notify(message, 8e3);
      } else if (error instanceof QuotaExceededError || error.name === "QuotaExceededError") {
        const done = this.currentStats?.created ?? 0;
        this.statusBar.setText("\u8BD5\u7528\u989D\u5EA6\u5DF2\u7528\u5B8C");
        this.log("\u8BD5\u7528\u989D\u5EA6\u5DF2\u7528\u5B8C\uFF0C\u540C\u6B65\u505C\u6B62");
        notify(
          `\u514D\u8D39\u8BD5\u7528\u989D\u5EA6\u5DF2\u7528\u5B8C\uFF0C\u672C\u6B21\u5DF2\u5165\u5E93 ${done} \u6761\u3002
${UPGRADE_HINT}\uFF1A\u8BBE\u7F6E\u9875\u8F93\u5165 \xA59.9 \u6C38\u4E45\u6388\u6743\u7801\uFF0C\u6216 \xA55 \u52A0\u6CB9\u5305\u3002`,
          12e3
        );
      } else {
        const text = describeError(error);
        this.statusBar.setText("\u540C\u6B65\u5931\u8D25\uFF0C\u8BE6\u89C1\u540C\u6B65\u62A5\u544A");
        this.log(`\u540C\u6B65\u5931\u8D25\uFF1A${text}`);
        notify(`\u540C\u6B65\u5931\u8D25\uFF1A${text}`, 12e3);
      }
    } finally {
      this.running = false;
      this.currentStats = null;
      this.statusBar.setText(`${PLUGIN_LABEL} \xB7 \u5C31\u7EEA`);
      if (entries.length > 0) {
        await this.writeReport(vault, {
          startedAt,
          endedAt: /* @__PURE__ */ new Date(),
          entries,
          failures,
          trigger: reason,
          scheduled
        });
        await this.consolidateFailures(vault, failures, active);
      }
      await this.saveSettings();
      if (this.settingTab) this.settingTab.display();
    }
  }
  /** 单个平台同步：遇到限流/安全验证按 60 / 180 / 540 秒退避重试，进度与已写文件都保留 */
  async runPlatform(platform, ctx, notify) {
    const label = platform === "xhs" ? "\u5C0F\u7EA2\u4E66" : "B\u7AD9";
    for (let attempt = 0; ; attempt += 1) {
      try {
        return platform === "xhs" ? await syncXhs(ctx) : await syncBili(ctx);
      } catch (error) {
        const kind = classifyError(error);
        if (kind !== "ratelimit" && kind !== "captcha") throw error;
        if (attempt >= BACKOFF_SECONDS.length) throw error;
        const wait = backoffSeconds(attempt);
        this.log(
          `${label}\u89E6\u53D1${kind === "captcha" ? "\u5B89\u5168\u9A8C\u8BC1" : "\u9650\u6D41"}\uFF0C${wait} \u79D2\u540E\u81EA\u52A8\u91CD\u8BD5\uFF08\u7B2C ${attempt + 1} \u6B21\uFF09`
        );
        this.statusBar.setText(`${label}\u89E6\u53D1\u98CE\u63A7\uFF0C${wait} \u79D2\u540E\u81EA\u52A8\u91CD\u8BD5`);
        notify(`${label}\u89E6\u53D1\u5E73\u53F0\u98CE\u63A7\uFF0C${wait} \u79D2\u540E\u81EA\u52A8\u91CD\u8BD5\uFF08\u8FDB\u5EA6\u5DF2\u4FDD\u7559\uFF09`, 8e3);
        await this.waitCancellable(wait * 1e3);
      }
    }
  }
  /** 可取消等待：停止按钮在退避期间也能立刻生效 */
  async waitCancellable(ms) {
    let left = Math.max(0, Number(ms) || 0);
    while (left > 0) {
      if (this.cancelled) throw new CancelledError();
      const chunk = Math.min(500, left);
      await sleep(chunk);
      left -= chunk;
    }
    if (this.cancelled) throw new CancelledError();
  }
  async writeReport(vault, { startedAt, endedAt, entries, failures, trigger, scheduled }) {
    if (!this.settings.reportEnabled) return "";
    const path = reportPath(this.settings.rootDir, endedAt);
    try {
      await vault.mkdirp(reportDir(this.settings.rootDir));
      await vault.writeText(
        path,
        buildReport({
          startedAt,
          endedAt,
          entries,
          failures,
          quotaText: describeQuota(this.usage),
          trigger: scheduled ? `\u5B9A\u65F6\u540C\u6B65\uFF08${trigger}\uFF09` : trigger
        })
      );
      this.lastReportPath = path;
      this.log(`\u540C\u6B65\u62A5\u544A\u5DF2\u5199\u5165 ${path}`);
      return path;
    } catch (error) {
      this.log(`\u540C\u6B65\u62A5\u544A\u5199\u5165\u5931\u8D25\uFF1A${error.message}`);
      return "";
    }
  }
  /** 合并失败记录：已成功的移除，新失败覆盖旧记录 */
  async consolidateFailures(vault, newFailures, platforms) {
    const previous = Array.isArray(this.failures) ? this.failures : [];
    const kept = [];
    for (const item of previous) {
      if (!platforms.includes(item.platform)) {
        kept.push(item);
        continue;
      }
      const record = this.syncState?.[item.platform]?.[item.id];
      if (record?.path && await vault.exists(record.path)) continue;
      if (newFailures.some((fresh) => fresh.platform === item.platform && fresh.id === item.id)) continue;
      kept.push(item);
    }
    const map = /* @__PURE__ */ new Map();
    for (const item of [...kept, ...newFailures]) map.set(`${item.platform}:${item.id}`, item);
    this.failures = [...map.values()].slice(-200);
  }
  async exportLog() {
    const vault = createVaultPort(this.app);
    const now = /* @__PURE__ */ new Date();
    const path = logPath(this.settings.rootDir, now);
    try {
      await vault.mkdirp(reportDir(this.settings.rootDir));
      await vault.writeText(
        path,
        buildLogExport({ logs: this.logs, settings: this.settings, stats: this.lastStats, exportedAt: now })
      );
      this.log(`\u65E5\u5FD7\u5DF2\u5BFC\u51FA ${path}`);
      new import_obsidian.Notice(`\u65E5\u5FD7\u5DF2\u5BFC\u51FA\u5230 ${path}`, 8e3);
      if (this.settingTab) this.settingTab.display();
    } catch (error) {
      new import_obsidian.Notice(`\u65E5\u5FD7\u5BFC\u51FA\u5931\u8D25\uFF1A${error.message}`, 8e3);
    }
  }
};
var SyncSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    plugin.settingTab = this;
  }
  display() {
    const { containerEl } = this;
    this.stopQrPolling();
    containerEl.empty();
    containerEl.createEl("h2", { text: PLUGIN_LABEL });
    this.renderAccountSection(containerEl);
    this.renderQrSection(containerEl);
    this.renderLicenseSection(containerEl);
    this.renderScopeSection(containerEl);
    this.renderFolderSection(containerEl);
    this.renderOutputSection(containerEl);
    this.renderDateRangeSection(containerEl);
    this.renderPacingSection(containerEl);
    this.renderScheduleSection(containerEl);
    this.renderWorkbench(containerEl);
  }
  hide() {
    this.stopQrPolling();
  }
  stopQrPolling() {
    if (this.qrTimer) {
      clearInterval(this.qrTimer);
      this.qrTimer = null;
    }
  }
  renderQrSection(containerEl) {
    containerEl.createEl("h4", { text: "\u626B\u7801\u767B\u5F55\u5C0F\u7EA2\u4E66\uFF08\u63A8\u8350\uFF09" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u70B9\u300C\u751F\u6210\u4E8C\u7EF4\u7801\u300D\u540E\u7528\u624B\u673A\u5C0F\u7EA2\u4E66 App \u626B\u7801\u786E\u8BA4\uFF0C\u6210\u529F\u540E\u4F1A\u81EA\u52A8\u5199\u5165\u4E0A\u9762\u7684 Cookie \u8F93\u5165\u6846\u3002\u4E8C\u7EF4\u7801 3 \u5206\u949F\u5185\u6709\u6548\u3002"
    });
    new import_obsidian.Setting(containerEl).setName("\u4E8C\u7EF4\u7801\u767B\u5F55").setDesc("\u767B\u5F55\u6001\u53EA\u4FDD\u5B58\u5728\u672C\u673A\uFF1B\u626B\u7801\u5931\u8D25\u65F6\u4ECD\u53EF\u624B\u52A8\u7C98\u8D34 Cookie").addButton(
      (button) => button.setButtonText("\u751F\u6210\u4E8C\u7EF4\u7801").setCta().onClick(async () => {
        await this.startQrLogin(button);
      })
    );
    this.qrBoxEl = containerEl.createDiv({ cls: "xhs-bili-qr-box" });
    this.qrImgEl = this.qrBoxEl.createEl("img", { cls: "xhs-bili-qr-image" });
    this.qrStatusEl = this.qrBoxEl.createEl("div", { cls: "xhs-bili-qr-status" });
    this.qrBoxEl.style.display = "none";
  }
  async startQrLogin(button) {
    this.stopQrPolling();
    const client = this.plugin.xhsClient();
    this.qrBoxEl.style.display = "block";
    this.qrImgEl.removeAttribute("src");
    this.qrStatusEl.setText("\u6B63\u5728\u751F\u6210\u4E8C\u7EF4\u7801\u2026");
    button.setDisabled(true);
    let qr;
    try {
      qr = await client.createQrLogin();
    } catch (error) {
      this.qrStatusEl.setText(`\u751F\u6210\u5931\u8D25\uFF1A${error.message}\uFF08\u53EF\u6539\u7528\u624B\u52A8 Cookie\uFF09`);
      button.setDisabled(false);
      return;
    }
    button.setDisabled(false);
    button.setButtonText("\u5237\u65B0\u4E8C\u7EF4\u7801");
    if (this.plugin.settings.xhsCookie !== client.cookie) {
      this.plugin.settings.xhsCookie = client.cookie;
      await this.plugin.saveSettings();
    }
    try {
      const dataUrl = await import_qrcode.default.toDataURL(qr.url, { width: 220, margin: 1 });
      this.qrImgEl.src = dataUrl;
    } catch (error) {
      this.qrStatusEl.setText(`\u4E8C\u7EF4\u7801\u7ED8\u5236\u5931\u8D25\uFF1A${error.message}`);
      return;
    }
    const deadline = Date.now() + (qr.expiresIn || 180) * 1e3;
    this.qrStatusEl.setText("\u5F85\u626B\u7801");
    this.qrTimer = setInterval(async () => {
      if (Date.now() > deadline) {
        this.stopQrPolling();
        this.qrStatusEl.setText("\u4E8C\u7EF4\u7801\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u70B9\u51FB\u300C\u5237\u65B0\u4E8C\u7EF4\u7801\u300D");
        return;
      }
      try {
        const result = await client.queryQrLogin(qr.qrId, qr.code);
        if (result.status === "waiting") {
          this.qrStatusEl.setText("\u5F85\u626B\u7801");
          return;
        }
        if (result.status === "scanned") {
          this.qrStatusEl.setText("\u5DF2\u626B\u7801\uFF0C\u8BF7\u5728\u624B\u673A\u4E0A\u70B9\u300C\u786E\u8BA4\u767B\u5F55\u300D");
          return;
        }
        if (result.status === "expired") {
          this.stopQrPolling();
          this.qrStatusEl.setText("\u4E8C\u7EF4\u7801\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u70B9\u51FB\u300C\u5237\u65B0\u4E8C\u7EF4\u7801\u300D");
          return;
        }
        if (result.status === "confirmed") {
          this.stopQrPolling();
          this.qrStatusEl.setText("\u5DF2\u786E\u8BA4\uFF0C\u6B63\u5728\u4FDD\u5B58\u767B\u5F55\u6001\u2026");
          const account = await client.getSelfInfo();
          this.plugin.settings.xhsCookie = result.cookie || client.cookie;
          await this.plugin.saveSettings();
          this.qrStatusEl.setText(`\u767B\u5F55\u6210\u529F\uFF1A${account.nickname || account.userId || "\u5C0F\u7EA2\u4E66\u8D26\u53F7"}`);
          new import_obsidian.Notice(`\u5C0F\u7EA2\u4E66\u626B\u7801\u767B\u5F55\u6210\u529F\uFF1A${account.nickname || "\u5DF2\u767B\u5F55"}`, 6e3);
          this.plugin.log("\u5C0F\u7EA2\u4E66\u626B\u7801\u767B\u5F55\u6210\u529F");
          setTimeout(() => this.display(), 1500);
        }
      } catch (error) {
        this.stopQrPolling();
        this.qrStatusEl.setText(`\u8F6E\u8BE2\u5931\u8D25\uFF1A${error.message}\uFF08\u53EF\u6539\u7528\u624B\u52A8 Cookie\uFF09`);
      }
    }, 2e3);
  }
  renderAccountSection(containerEl) {
    containerEl.createEl("h3", { text: "\u8D26\u53F7\u4E0E\u767B\u5F55" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u767B\u5F55\u4FE1\u606F\u53EA\u4FDD\u5B58\u5728\u672C\u673A\u63D2\u4EF6\u6570\u636E\u91CC\uFF0C\u4E0D\u4F1A\u4E0A\u4F20\u5230\u4EFB\u4F55\u670D\u52A1\u5668\u3002Cookie \u53EF\u5728\u6D4F\u89C8\u5668\u767B\u5F55\u540E\u4ECE\u5F00\u53D1\u8005\u5DE5\u5177\u7684 Network \u9762\u677F\u590D\u5236\u3002"
    });
    new import_obsidian.Setting(containerEl).setName("\u5C0F\u7EA2\u4E66 Cookie").setDesc("\u9700\u8981\u5305\u542B a1 \u4E0E web_session\uFF0C\u76F4\u63A5\u6574\u6BB5\u7C98\u8D34\u5373\u53EF").addTextArea((text) => {
      text.inputEl.rows = 4;
      text.setPlaceholder("a1=...; web_session=...; webId=...").setValue(this.plugin.settings.xhsCookie).onChange(async (value) => {
        this.plugin.settings.xhsCookie = value.trim();
        await this.plugin.saveSettings();
      });
    }).addButton(
      (button) => button.setButtonText("\u68C0\u6D4B\u767B\u5F55").onClick(async () => {
        const result = await this.plugin.checkLogin(false);
        new import_obsidian.Notice(result, 8e3);
        this.display();
      })
    );
    new import_obsidian.Setting(containerEl).setName("B \u7AD9 Cookie").setDesc("\u81F3\u5C11\u9700\u8981 SESSDATA\uFF0C\u5EFA\u8BAE\u6574\u6BB5\u7C98\u8D34\uFF08\u542B bili_jct\u3001DedeUserID\uFF09").addTextArea((text) => {
      text.inputEl.rows = 4;
      text.setPlaceholder("SESSDATA=...; bili_jct=...; DedeUserID=...").setValue(this.plugin.settings.biliCookie).onChange(async (value) => {
        this.plugin.settings.biliCookie = value.trim();
        await this.plugin.saveSettings();
      });
    }).addButton(
      (button) => button.setButtonText("\u68C0\u6D4B\u767B\u5F55").onClick(async () => {
        const result = await this.plugin.checkLogin(false);
        new import_obsidian.Notice(result, 8e3);
        this.display();
      })
    );
  }
  renderLicenseSection(containerEl) {
    const settings = this.plugin.settings;
    const usage = this.plugin.usage;
    containerEl.createEl("h3", { text: "\u8D2D\u4E70\u4E0E\u6388\u6743" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: `\u514D\u8D39\u8BD5\u7528 ${TRIAL_PLAN.detail}\u3002\u989D\u5EA6\u6309\u7D2F\u8BA1\u6210\u529F\u5165\u5E93\u7684\u65B0\u7B14\u8BB0\u8BA1\u7B97\uFF08\u5C0F\u7EA2\u4E66 + B \u7AD9\u5408\u8BA1\uFF09\uFF0C\u91CD\u590D\u8DF3\u8FC7\u3001\u65F6\u95F4\u8303\u56F4\u5916\u3001\u5931\u8D25\u7684\u90FD\u4E0D\u5360\u989D\u5EA6\u3002`
    });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: `\u5F53\u524D\u989D\u5EA6\uFF1A${describeQuota(usage)}`
    });
    const hero = containerEl.createDiv({ cls: "xhs-bili-plan-hero" });
    const heroText = hero.createDiv({ cls: "xhs-bili-plan-hero-text" });
    const titleRow = heroText.createDiv({ cls: "xhs-bili-plan-title-row" });
    titleRow.createSpan({ cls: "xhs-bili-plan-badge", text: LIFETIME_PLAN.badge });
    titleRow.createSpan({ cls: "xhs-bili-plan-title", text: LIFETIME_PLAN.title });
    heroText.createDiv({ cls: "xhs-bili-plan-detail", text: LIFETIME_PLAN.detail });
    const heroPrice = hero.createDiv({ cls: "xhs-bili-plan-hero-price" });
    const priceRow = heroPrice.createDiv({ cls: "xhs-bili-plan-price-row" });
    priceRow.createEl("s", { cls: "xhs-bili-plan-original", text: LIFETIME_PLAN.originalLabel });
    priceRow.createSpan({ cls: "xhs-bili-plan-price", text: LIFETIME_PLAN.price });
    heroPrice.createDiv({ cls: "xhs-bili-plan-price-label", text: LIFETIME_PLAN.priceLabel });
    const heroButton = heroPrice.createEl("button", { cls: "mod-cta", text: "\u53BB\u8D2D\u4E70" });
    heroButton.onclick = () => this.openBuyLink(LIFETIME_PLAN);
    const miniRow = containerEl.createDiv({ cls: "xhs-bili-plan-mini-row" });
    for (const plan of [TRIAL_PLAN, BOOST_PLAN]) {
      const card = miniRow.createDiv({ cls: "xhs-bili-plan-mini" });
      card.createDiv({ cls: "xhs-bili-plan-mini-title", text: `${plan.title} \xB7 ${plan.price}` });
      card.createDiv({ cls: "xhs-bili-plan-mini-detail", text: plan.detail });
      const button = card.createEl("button", { text: plan.id === "trial" ? "\u4E86\u89E3\u8BE6\u60C5" : "\u53BB\u8D2D\u4E70" });
      button.onclick = () => this.openBuyLink(plan);
    }
    containerEl.createEl("h4", { text: "\u8D2D\u4E70" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u5728\u5546\u54C1\u9875\u5B8C\u6210\u4ED8\u6B3E\u540E\u7531\u5356\u5BB6\u4EBA\u5DE5\u53D1\u7801\uFF1B\u672C\u63D2\u4EF6\u4E0D\u505A\u652F\u4ED8\u6821\u9A8C\uFF0C\u4E5F\u4E0D\u4F1A\u81EA\u52A8\u53D1\u7801\u3002"
    });
    const buySetting = (name, desc, key) => new import_obsidian.Setting(containerEl).setName(name).setDesc(desc).addText(
      (text) => text.setPlaceholder("https://...").setValue(settings[key]).onChange(async (value) => {
        settings[key] = value.trim();
        await this.plugin.saveSettings();
      })
    ).addButton(
      (button) => button.setButtonText("\u53BB\u8D2D\u4E70").onClick(() => {
        const url = normalizeBuyLink(settings[key]);
        if (!url) {
          new import_obsidian.Notice("\u8D2D\u4E70\u94FE\u63A5\u672A\u914D\u7F6E");
          return;
        }
        window.open(url, "_blank");
      })
    );
    buySetting("\u6C38\u4E45\u4E70\u65AD\u5546\u54C1\u9875", "\u8D2D\u4E70\u94FE\u63A5\uFF0C\u586B\u5C0F\u7EA2\u4E66\u4E2A\u4EBA\u5546\u54C1\u9875\u3001\u95F2\u9C7C\u6216\u7231\u53D1\u7535\u90FD\u53EF\u4EE5\uFF1B\u672A\u914D\u7F6E\u65F6\u70B9\u300C\u53BB\u8D2D\u4E70\u300D\u53EA\u63D0\u793A\u672A\u914D\u7F6E", "buyLinkLifetime");
    buySetting("\u52A0\u6CB9\u5305\u5546\u54C1\u9875", "\u540C\u4E0A", "buyLinkBoost");
    containerEl.createEl("h4", { text: "\u8F93\u5165\u6388\u6743\u7801" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u6C38\u4E45\u7801\u4E0E +100 \u6761\u7801\u90FD\u652F\u6301\uFF1B\u6821\u9A8C\u5728\u672C\u673A\u5B8C\u6210\uFF0C\u4E0D\u9700\u8981\u8054\u7F51\u3002"
    });
    let code = "";
    new import_obsidian.Setting(containerEl).setName("\u6388\u6743\u7801").setDesc("\u4F8B\u5982 XHS-L-XXXXXXXX-XXXXXXXX").addText(
      (text) => text.setPlaceholder("XHS-...").onChange((value) => {
        code = value;
      })
    ).addButton(
      (button) => button.setButtonText("\u9A8C\u8BC1\u5E76\u6FC0\u6D3B").setCta().onClick(async () => {
        const result = redeemLicense(this.plugin.usage, code);
        if (!result.ok) {
          const reasons = {
            format: "\u6388\u6743\u7801\u683C\u5F0F\u4E0D\u5BF9\uFF0C\u8BF7\u68C0\u67E5\u662F\u5426\u590D\u5236\u5B8C\u6574",
            checksum: "\u6388\u6743\u7801\u6821\u9A8C\u5931\u8D25\uFF0C\u53EF\u80FD\u6284\u9519\uFF0C\u6216\u4E0D\u662F\u672C\u63D2\u4EF6\u7684\u6388\u6743\u7801",
            used: "\u8FD9\u4E2A\u6388\u6743\u7801\u5DF2\u7ECF\u5728\u672C\u673A\u6FC0\u6D3B\u8FC7\u4E86"
          };
          new import_obsidian.Notice(reasons[result.reason] || "\u6388\u6743\u7801\u65E0\u6548", 8e3);
          return;
        }
        this.plugin.usage = result.usage;
        await this.plugin.saveSettings();
        new import_obsidian.Notice(
          result.type === "lifetime" ? "\u5DF2\u6FC0\u6D3B\uFF1A\u6C38\u4E45\u4E0D\u9650\u91CF" : `\u5DF2\u6FC0\u6D3B\uFF1A\u989D\u5EA6 +${EXTRA_BATCH} \u6761`,
          6e3
        );
        this.plugin.log(
          result.type === "lifetime" ? "\u6388\u6743\u7801\u6FC0\u6D3B\uFF1A\u6C38\u4E45\u4E0D\u9650\u91CF" : `\u6388\u6743\u7801\u6FC0\u6D3B\uFF1A+${EXTRA_BATCH} \u6761`
        );
        this.display();
      })
    );
    containerEl.createEl("h4", { text: "\u5356\u5BB6\u914D\u7F6E" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u53EA\u9700\u586B\u5199\u5546\u54C1\u9875\u94FE\u63A5\uFF1B\u7559\u7A7A\u65F6\u70B9\u300C\u53BB\u8D2D\u4E70\u300D\u4F1A\u63D0\u793A\u300C\u8D2D\u4E70\u94FE\u63A5\u672A\u914D\u7F6E\u300D\uFF0C\u4E0D\u4F1A\u8DF3\u5230\u7A7A\u5730\u5740\u3002"
    });
    const textSetting = (name, desc, key, placeholder) => new import_obsidian.Setting(containerEl).setName(name).setDesc(desc).addText(
      (text) => text.setPlaceholder(placeholder).setValue(settings[key]).onChange(async (value) => {
        settings[key] = value.trim();
        await this.plugin.saveSettings();
      })
    );
    textSetting("\u8BD5\u7528\u8BF4\u660E\u94FE\u63A5", "\u53EF\u9009\uFF0C\u514D\u8D39\u6863\u7684\u300C\u4E86\u89E3\u8BE6\u60C5\u300D\u6307\u5411\u8FD9\u91CC", "buyLinkTrial", "https://...");
  }
  openBuyLink(plan) {
    const url = normalizeBuyLink(this.plugin.settings[plan.linkKey]);
    if (!url) {
      new import_obsidian.Notice("\u8D2D\u4E70\u94FE\u63A5\u672A\u914D\u7F6E");
      return;
    }
    window.open(url, "_blank");
  }
  renderScopeSection(containerEl) {
    containerEl.createEl("h3", { text: "\u540C\u6B65\u8303\u56F4" });
    const toggle = (name, desc, key) => new import_obsidian.Setting(containerEl).setName(name).setDesc(desc).addToggle(
      (component) => component.setValue(this.plugin.settings[key]).onChange(async (value) => {
        this.plugin.settings[key] = value;
        await this.plugin.saveSettings();
      })
    );
    toggle("\u5C0F\u7EA2\u4E66 \xB7 \u6536\u85CF", "\u540C\u6B65\u6536\u85CF\u8FC7\u7684\u7B14\u8BB0", "syncXhsBookmarks");
    toggle("\u5C0F\u7EA2\u4E66 \xB7 \u70B9\u8D5E", "\u540C\u6B65\u70B9\u8D5E\u8FC7\u7684\u7B14\u8BB0\uFF08\u901A\u5E38\u6570\u91CF\u5F88\u5927\uFF09", "syncXhsLikes");
    toggle("\u5C0F\u7EA2\u4E66 \xB7 \u6211\u7684\u53D1\u5E03", "\u540C\u6B65\u81EA\u5DF1\u53D1\u5E03\u7684\u7B14\u8BB0", "syncXhsPosts");
    toggle("\u5C0F\u7EA2\u4E66 \xB7 \u8BC4\u8BBA", "\u628A\u524D\u82E5\u5E72\u6761\u8BC4\u8BBA\u5199\u8FDB\u7B14\u8BB0\u672B\u5C3E\u7684\u6298\u53E0\u5757", "syncXhsComments");
    toggle("\u5C0F\u7EA2\u4E66 \xB7 \u4E0B\u8F7D\u89C6\u9891", "\u89C6\u9891\u4FDD\u5B58\u5230\u672C\u5730\u5A92\u4F53\u76EE\u5F55\uFF08\u4F1A\u660E\u663E\u53D8\u6162\u3001\u5360\u7A7A\u95F4\uFF09", "downloadXhsVideo");
    toggle("B \u7AD9 \xB7 \u6536\u85CF\u5939", "\u540C\u6B65\u6536\u85CF\u5939\u5185\u7684\u89C6\u9891", "syncBiliFavorites");
    toggle("B \u7AD9 \xB7 \u7A0D\u540E\u518D\u770B", "\u540C\u6B65\u7A0D\u540E\u518D\u770B\u5217\u8868", "syncBiliToView");
    toggle("B \u7AD9 \xB7 CC \u5B57\u5E55", "\u628A\u89C6\u9891\u5B57\u5E55\u6293\u53D6\u540E\u5199\u5165\u7B14\u8BB0\uFF08\u65E0\u5B57\u5E55\u5219\u8DF3\u8FC7\uFF09", "syncBiliSubtitle");
    new import_obsidian.Setting(containerEl).setName("B \u7AD9\u6536\u85CF\u5939 ID \u767D\u540D\u5355").setDesc("\u7559\u7A7A\u8868\u793A\u540C\u6B65\u5168\u90E8\u6536\u85CF\u5939\uFF1B\u591A\u4E2A ID \u7528\u9017\u53F7\u5206\u9694").addText(
      (text) => text.setPlaceholder("\u4F8B\u5982 1234567, 7654321").setValue(this.plugin.settings.biliFolderIds.join(", ")).onChange(async (value) => {
        this.plugin.settings.biliFolderIds = value.split(/[,，\s]+/).map((item) => Number(item)).filter((item) => Number.isFinite(item) && item > 0);
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6BCF\u6761\u7B14\u8BB0\u6700\u591A\u540C\u6B65\u7684\u8BC4\u8BBA\u6570").setDesc("\u4EC5\u5728\u5F00\u542F\u8BC4\u8BBA\u540C\u6B65\u65F6\u751F\u6548").addSlider(
      (slider) => slider.setLimits(0, 30, 1).setValue(this.plugin.settings.xhsCommentLimit).setDynamicTooltip().onChange(async (value) => {
        this.plugin.settings.xhsCommentLimit = value;
        await this.plugin.saveSettings();
      })
    );
  }
  renderFolderSection(containerEl) {
    containerEl.createEl("h3", { text: "\u6536\u85CF\u5939 / \u4E13\u8F91\u7B5B\u9009" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u53EA\u540C\u6B65\u52FE\u9009\u7684\u6536\u85CF\u5939\uFF1B\u4E00\u9879\u90FD\u4E0D\u52FE\u8868\u793A\u540C\u6B65\u5168\u90E8\u3002\u52FE\u9009\u7ED3\u679C\u4F1A\u4FDD\u5B58\uFF0C\u4E0B\u6B21\u540C\u6B65\u7EE7\u7EED\u751F\u6548\u3002"
    });
    this.renderFolderBlock(containerEl, {
      cacheKey: "xhs",
      settingKey: "xhsAlbumIds",
      noneKey: "xhsAlbumNone",
      title: "\u5C0F\u7EA2\u4E66\u6536\u85CF\u4E13\u8F91",
      emptyHint: "\u8D26\u53F7\u4E0B\u6CA1\u6709\u6536\u85CF\u4E13\u8F91\uFF0C\u5C06\u540C\u6B65\u5168\u90E8\u6536\u85CF",
      errorHint: (message) => `\u4E13\u8F91\u5217\u8868\u83B7\u53D6\u5931\u8D25\uFF08${message}\uFF09\uFF0C\u5C06\u56DE\u9000\u4E3A\u540C\u6B65\u5168\u90E8\u6536\u85CF`,
      load: async () => {
        const client = this.plugin.xhsClient();
        const account = await client.getSelfInfo();
        const boards = await client.listBoards(account.userId);
        return boards.map((board) => ({ id: board.id, name: board.name, count: board.total }));
      }
    });
    this.renderFolderBlock(containerEl, {
      cacheKey: "bili",
      settingKey: "biliFolderIds",
      noneKey: "biliFolderNone",
      title: "B \u7AD9\u6536\u85CF\u5939",
      emptyHint: "\u8D26\u53F7\u4E0B\u6CA1\u6709\u6536\u85CF\u5939\uFF0C\u5C06\u8DF3\u8FC7\u6536\u85CF\u5939\u540C\u6B65",
      errorHint: (message) => `\u6536\u85CF\u5939\u83B7\u53D6\u5931\u8D25\uFF08${message}\uFF09\uFF0C\u5C06\u56DE\u9000\u4E3A\u540C\u6B65\u5168\u90E8\u6536\u85CF\u5939`,
      load: async () => {
        const client = this.plugin.biliClient();
        const account = await client.getAccount({ force: true });
        if (!account.isLogin) throw new Error("B \u7AD9\u672A\u767B\u5F55");
        const folders = await client.listFavFolders(account.mid);
        return folders.map((folder) => ({ id: folder.id, name: folder.title, count: folder.mediaCount }));
      }
    });
  }
  renderFolderBlock(containerEl, options) {
    const setting = new import_obsidian.Setting(containerEl).setName(options.title);
    const box = containerEl.createDiv({ cls: "xhs-bili-folder-box" });
    const cache = this.plugin.folderCache[options.cacheKey];
    if (this.plugin.folderLoading[options.cacheKey]) {
      setting.setDesc("\u6B63\u5728\u8BFB\u53D6\u2026");
      box.createDiv({ cls: "xhs-bili-folder-hint", text: "\u6B63\u5728\u8BFB\u53D6\u6536\u85CF\u5939\u5217\u8868\u2026" });
      return;
    }
    if (!cache) {
      setting.setDesc("\u5C1A\u672A\u52A0\u8F7D").addButton(
        (button) => button.setButtonText("\u52A0\u8F7D\u5217\u8868").onClick(() => this.loadFolder(options))
      );
      box.createDiv({ cls: "xhs-bili-folder-hint", text: "\u70B9\u300C\u52A0\u8F7D\u5217\u8868\u300D\u62C9\u53D6\u6536\u85CF\u5939\u4E0E\u6570\u91CF" });
      return;
    }
    if (cache.error) {
      setting.setDesc("\u8BFB\u53D6\u5931\u8D25").addButton(
        (button) => button.setButtonText("\u91CD\u8BD5").onClick(() => this.loadFolder(options))
      );
      box.createDiv({ cls: "xhs-bili-folder-hint", text: options.errorHint(cache.error) });
      return;
    }
    if (cache.items.length === 0) {
      setting.setDesc("\u7A7A").addButton(
        (button) => button.setButtonText("\u5237\u65B0").onClick(() => this.loadFolder(options))
      );
      box.createDiv({ cls: "xhs-bili-folder-hint", text: options.emptyHint });
      return;
    }
    const selectedIds = this.plugin.settings[options.settingKey] || [];
    const isNone = Boolean(this.plugin.settings[options.noneKey]);
    const desc = isNone ? `\u5DF2\u5168\u90E8\u6392\u9664\uFF08\u4E0D\u540C\u6B65\u4EFB\u4F55\u6536\u85CF\u5939\uFF09` : selectedIds.length ? `\u5DF2\u9009 ${selectedIds.length} / ${cache.items.length} \u4E2A` : `\u5168\u90E8 ${cache.items.length} \u4E2A\uFF08\u672A\u52FE\u9009\u4EFB\u4F55\u4E00\u9879 = \u5168\u90E8\uFF09`;
    setting.setDesc(desc).addButton(
      (button) => button.setButtonText("\u5168\u9009").onClick(async () => {
        this.plugin.settings[options.settingKey] = [];
        this.plugin.settings[options.noneKey] = false;
        await this.plugin.saveSettings();
        this.display();
      })
    ).addButton(
      (button) => button.setButtonText("\u5168\u90E8\u4E0D\u9009").onClick(async () => {
        this.plugin.settings[options.settingKey] = [];
        this.plugin.settings[options.noneKey] = true;
        await this.plugin.saveSettings();
        this.display();
      })
    ).addButton((button) => button.setButtonText("\u5237\u65B0").onClick(() => this.loadFolder(options)));
    if (isNone) {
      box.createDiv({ cls: "xhs-bili-folder-hint", text: "\u5DF2\u6392\u9664\u5168\u90E8\uFF1A\u672C\u6B21\u540C\u6B65\u5C06\u8DF3\u8FC7\u6536\u85CF\u5939" });
    } else if (selectedIds.length === 0) {
      box.createDiv({ cls: "xhs-bili-folder-hint", text: "\u5F53\u524D\u672A\u9650\u5B9A\uFF1A\u5C06\u540C\u6B65\u5168\u90E8" });
    }
    const list = box.createDiv({ cls: "xhs-bili-folder-list" });
    for (const item of cache.items) {
      const label = list.createEl("label", { cls: "xhs-bili-folder-item" });
      const checkbox = label.createEl("input", { attr: { type: "checkbox" } });
      checkbox.checked = !isNone && (selectedIds.length === 0 || selectedIds.includes(item.id));
      label.createEl("span", { text: `${item.name}\uFF08${item.count} \u6761\uFF09` });
      checkbox.onchange = async () => {
        this.toggleFolder(options.settingKey, options.noneKey, item.id, cache.items);
        await this.plugin.saveSettings();
        this.display();
      };
    }
  }
  async loadFolder(options) {
    if (this.plugin.folderLoading[options.cacheKey]) return;
    this.plugin.folderLoading[options.cacheKey] = true;
    this.plugin.folderCache[options.cacheKey] = null;
    this.display();
    try {
      const items = await options.load();
      this.plugin.folderCache[options.cacheKey] = { items, at: Date.now() };
    } catch (error) {
      this.plugin.folderCache[options.cacheKey] = { error: error.message };
    } finally {
      this.plugin.folderLoading[options.cacheKey] = false;
      this.display();
    }
  }
  toggleFolder(settingKey, noneKey, id, items) {
    const allIds = items.map((item) => item.id);
    const current = this.plugin.settings[settingKey] || [];
    let selected = current.length ? [...current] : [...allIds];
    selected = selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id];
    this.plugin.settings[settingKey] = selected.length === allIds.length && !this.plugin.settings[noneKey] ? [] : selected;
    this.plugin.settings[noneKey] = false;
  }
  renderOutputSection(containerEl) {
    containerEl.createEl("h3", { text: "\u8F93\u51FA\u4E0E\u76EE\u5F55" });
    new import_obsidian.Setting(containerEl).setName("\u6839\u76EE\u5F55").setDesc("\u76F8\u5BF9\u77E5\u8BC6\u5E93\u6839\u76EE\u5F55\uFF0C\u4F8B\u5982 \u5185\u5BB9\u540C\u6B65").addText(
      (text) => text.setValue(this.plugin.settings.rootDir).onChange(async (value) => {
        this.plugin.settings.rootDir = value.trim().replace(/^\/+|\/+$/g, "") || DEFAULT_SETTINGS.rootDir;
        await this.plugin.saveSettings();
      })
    );
    const dirSetting = (name, key, desc) => new import_obsidian.Setting(containerEl).setName(name).setDesc(desc).addText(
      (text) => text.setValue(this.plugin.settings[key]).onChange(async (value) => {
        this.plugin.settings[key] = value.trim() || DEFAULT_SETTINGS[key];
        await this.plugin.saveSettings();
      })
    );
    dirSetting("\u5C0F\u7EA2\u4E66\u76EE\u5F55\u540D", "xhsDirName", "\u4FDD\u5B58\u5728\u6839\u76EE\u5F55\u4E0B\u7684\u5B50\u76EE\u5F55");
    dirSetting("B \u7AD9\u76EE\u5F55\u540D", "biliDirName", "\u4FDD\u5B58\u5728\u6839\u76EE\u5F55\u4E0B\u7684\u5B50\u76EE\u5F55");
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: `\u5B9E\u9645\u7ED3\u6784\uFF1A${joinPath(this.plugin.settings.rootDir, this.plugin.settings.xhsDirName)}/{\u6635\u79F0}/{\u6536\u85CF|\u70B9\u8D5E|\u6211\u7684\u53D1\u5E03}/\u6807\u9898 - ID.md\uFF0C\u5A92\u4F53\u5728 \u2026/\u5A92\u4F53/{ID}/ \u4E0B\u3002`
    });
  }
  renderDateRangeSection(containerEl) {
    const settings = this.plugin.settings;
    containerEl.createEl("h3", { text: "\u540C\u6B65\u65F6\u95F4\u8303\u56F4" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u7EDF\u4E00\u4F5C\u7528\u4E8E\uFF1A\u5C0F\u7EA2\u4E66\u300C\u6536\u85CF / \u70B9\u8D5E / \u6211\u7684\u53D1\u5E03\u300D\u548C B \u7AD9\u300C\u6536\u85CF\u5939 / \u7A0D\u540E\u518D\u770B\u300D\u3002\u6309\u6761\u76EE\u53D1\u5E03\u65F6\u95F4\u8FC7\u6EE4\uFF1B\u6CA1\u6709\u53D1\u5E03\u65F6\u95F4\u65F6\u6539\u7528\u6536\u85CF\u65F6\u95F4\uFF08B \u7AD9\u53EF\u53D6\uFF0C\u5C0F\u7EA2\u4E66\u901A\u5E38\u6CA1\u6709\uFF09\uFF1B\u65F6\u95F4\u672A\u77E5\u7684\u6761\u76EE\u4E0D\u8FC7\u6EE4\u3002\u533A\u95F4\u6309\u672C\u673A\u65F6\u533A\u7684\u81EA\u7136\u65E5 00:00\u201323:59 \u8BA1\u7B97\u3002"
    });
    const range = resolveDateRange(settings);
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: range ? `\u5F53\u524D\u751F\u6548\uFF1A${DATE_RANGE_MODE_LABEL[settings.dateRangeMode]}\uFF08${range.label}\uFF09` : "\u5F53\u524D\u751F\u6548\uFF1A\u5168\u90E8\u65F6\u95F4\uFF08\u4E0D\u505A\u8FC7\u6EE4\uFF09"
    });
    new import_obsidian.Setting(containerEl).setName("\u65F6\u95F4\u8303\u56F4").setDesc("\u9009\u62E9\u9884\u8BBE\u533A\u95F4\uFF0C\u6216\u81EA\u5B9A\u4E49\u8D77\u6B62\u65E5\u671F").addDropdown(
      (dropdown) => dropdown.addOptions({
        all: "\u5168\u90E8\u65F6\u95F4",
        last7: "\u8FD1 7 \u5929",
        last30: "\u8FD1 30 \u5929",
        last90: "\u8FD1 90 \u5929",
        custom: "\u81EA\u5B9A\u4E49\u533A\u95F4"
      }).setValue(settings.dateRangeMode).onChange(async (value) => {
        settings.dateRangeMode = value;
        await this.plugin.saveSettings();
        this.display();
      })
    );
    if (settings.dateRangeMode === "custom") {
      const dateSetting = (name, desc, key) => new import_obsidian.Setting(containerEl).setName(name).setDesc(desc).addText((text) => {
        text.inputEl.type = "date";
        text.setValue(settings[key]).onChange(async (value) => {
          settings[key] = String(value || "").slice(0, 10);
          await this.plugin.saveSettings();
        });
      });
      dateSetting("\u8D77\u59CB\u65E5\u671F", "\u7559\u7A7A\u8868\u793A\u4E0D\u9650\u5F00\u59CB\u65F6\u95F4", "dateRangeStart");
      dateSetting("\u7ED3\u675F\u65E5\u671F", "\u7559\u7A7A\u8868\u793A\u622A\u81F3\u4ECA\u5929", "dateRangeEnd");
      containerEl.createEl("p", {
        cls: "setting-item-description",
        text: "\u63D0\u793A\uFF1A\u8D77\u6B62\u65E5\u671F\u586B\u53CD\u4E86\u4F1A\u81EA\u52A8\u5BF9\u8C03\uFF1B\u4FEE\u6539\u540E\u65E0\u9700\u91CD\u542F\uFF0C\u4E0B\u6B21\u540C\u6B65\u751F\u6548\u3002"
      });
    }
  }
  renderPacingSection(containerEl) {
    containerEl.createEl("h3", { text: "\u540C\u6B65\u8282\u594F\uFF08\u9650\u901F\uFF09" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u5E73\u53F0\u5BF9\u9AD8\u9891\u8BF7\u6C42\u654F\u611F\u3002\u95F4\u9694\u592A\u77ED\u5BB9\u6613\u89E6\u53D1\u9A8C\u8BC1\u7801\u6216\u9650\u6D41\uFF0C\u5EFA\u8BAE\u4FDD\u6301\u9ED8\u8BA4\u503C\u3002"
    });
    const rangeSetting = (name, minKey, maxKey, desc) => new import_obsidian.Setting(containerEl).setName(name).setDesc(desc).addText(
      (text) => text.setValue(String(this.plugin.settings[minKey])).onChange(async (value) => {
        const parsed = Number(value);
        if (Number.isFinite(parsed) && parsed >= 0) {
          this.plugin.settings[minKey] = parsed;
          await this.plugin.saveSettings();
        }
      })
    ).addText(
      (text) => text.setValue(String(this.plugin.settings[maxKey])).onChange(async (value) => {
        const parsed = Number(value);
        if (Number.isFinite(parsed) && parsed >= 0) {
          this.plugin.settings[maxKey] = parsed;
          await this.plugin.saveSettings();
        }
      })
    );
    rangeSetting("\u5C0F\u7EA2\u4E66\u8BF7\u6C42\u95F4\u9694\uFF08\u6BEB\u79D2\uFF09", "xhsDelayMin", "xhsDelayMax", "\u4E24\u4E2A\u8F93\u5165\u6846\u5206\u522B\u662F\u4E0B\u9650\u548C\u4E0A\u9650\uFF0C\u6BCF\u6B21\u968F\u673A\u53D6\u503C");
    rangeSetting("B \u7AD9\u8BF7\u6C42\u95F4\u9694\uFF08\u6BEB\u79D2\uFF09", "biliDelayMin", "biliDelayMax", "\u4E24\u4E2A\u8F93\u5165\u6846\u5206\u522B\u662F\u4E0B\u9650\u548C\u4E0A\u9650\uFF0C\u6BCF\u6B21\u968F\u673A\u53D6\u503C");
    new import_obsidian.Setting(containerEl).setName("\u6BCF\u6279\u5904\u7406\u6761\u6570").setDesc("\u5904\u7406\u6EE1\u8FD9\u4E48\u591A\u6761\u540E\u8FDB\u5165\u4E00\u6B21\u957F\u7B49\u5F85").addSlider(
      (slider) => slider.setLimits(1, 50, 1).setValue(this.plugin.settings.batchSize).setDynamicTooltip().onChange(async (value) => {
        this.plugin.settings.batchSize = value;
        await this.plugin.saveSettings();
      })
    );
    rangeSetting("\u6279\u91CF\u51B7\u5374\u65F6\u95F4\uFF08\u79D2\uFF09", "batchCooldownMin", "batchCooldownMax", "\u8BBE\u4E3A 0 \u8868\u793A\u4E0D\u51B7\u5374");
  }
  renderScheduleSection(containerEl) {
    const settings = this.plugin.settings;
    containerEl.createEl("h3", { text: "\u5B9A\u65F6\u540C\u6B65" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u5F00\u542F\u540E\u6309\u4E0B\u9762\u7684\u6761\u4EF6\u81EA\u52A8\u540C\u6B65\uFF0C\u89C4\u5219\u548C\u624B\u52A8\u540C\u6B65\u5B8C\u5168\u4E00\u81F4\uFF1A\u540C\u6837\u9075\u5B88\u65F6\u95F4\u8303\u56F4\u3001\u6536\u85CF\u5939\u7B5B\u9009\u3001\u914D\u989D\u4E0E\u9650\u901F\u3002\u6B63\u5728\u540C\u6B65\u65F6\u4E0D\u4F1A\u91CD\u590D\u89E6\u53D1\uFF1B\u5B9A\u65F6\u4EFB\u52A1\u5931\u8D25\u53EA\u5728\u72B6\u6001\u680F\u548C\u540C\u6B65\u62A5\u544A\u91CC\u8BB0\u4E00\u6761\uFF0C\u4E0D\u5F39\u7A97\u3002"
    });
    new import_obsidian.Setting(containerEl).setName("\u542F\u7528\u5B9A\u65F6\u540C\u6B65").setDesc("\u603B\u5F00\u5173\uFF0C\u5173\u95ED\u540E\u6240\u6709\u5B9A\u65F6\u89C4\u5219\u90FD\u4E0D\u751F\u6548").addToggle(
      (component) => component.setValue(settings.scheduleEnabled).onChange(async (value) => {
        settings.scheduleEnabled = value;
        await this.plugin.saveSettings();
        this.display();
      })
    );
    if (!settings.scheduleEnabled) {
      containerEl.createEl("p", { cls: "setting-item-description", text: "\u5F53\u524D\uFF1A\u672A\u5F00\u542F" });
      return;
    }
    new import_obsidian.Setting(containerEl).setName("\u5B9A\u65F6\u540C\u6B65\u5C0F\u7EA2\u4E66").addToggle(
      (component) => component.setValue(settings.scheduleXhs).onChange(async (value) => {
        settings.scheduleXhs = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5B9A\u65F6\u540C\u6B65 B \u7AD9").addToggle(
      (component) => component.setValue(settings.scheduleBili).onChange(async (value) => {
        settings.scheduleBili = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u542F\u52A8 Obsidian \u540E\u81EA\u52A8\u540C\u6B65").setDesc("\u6253\u5F00 Obsidian \u540E\u7B49\u5F85\u6307\u5B9A\u5206\u949F\u6570\u5E76\u89E6\u53D1\u4E00\u6B21\uFF08\u63D2\u4EF6\u91CD\u542F\u4F1A\u91CD\u65B0\u8BA1\u65F6\uFF09").addToggle(
      (component) => component.setValue(settings.scheduleOnStartup).onChange(async (value) => {
        settings.scheduleOnStartup = value;
        await this.plugin.saveSettings();
        this.display();
      })
    ).addText(
      (text) => text.setPlaceholder("5").setValue(String(settings.scheduleStartupMinutes)).onChange(async (value) => {
        const parsed = Number(value);
        if (Number.isFinite(parsed) && parsed >= 0) {
          settings.scheduleStartupMinutes = Math.round(parsed);
          await this.plugin.saveSettings();
        }
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6BCF\u9694 N \u5C0F\u65F6\u540C\u6B65\u4E00\u6B21").setDesc("Obsidian \u4FDD\u6301\u6253\u5F00\u65F6\u751F\u6548\uFF1B\u65F6\u95F4\u6BB5\u5185\u6BCF\u5C0F\u65F6\u68C0\u67E5\u4E00\u6B21").addToggle(
      (component) => component.setValue(settings.scheduleOnInterval).onChange(async (value) => {
        settings.scheduleOnInterval = value;
        await this.plugin.saveSettings();
        this.display();
      })
    ).addText(
      (text) => text.setPlaceholder("6").setValue(String(settings.scheduleIntervalHours)).onChange(async (value) => {
        const parsed = Number(value);
        if (Number.isFinite(parsed) && parsed >= 0) {
          settings.scheduleIntervalHours = parsed;
          await this.plugin.saveSettings();
        }
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6BCF\u5929\u56FA\u5B9A\u65F6\u95F4\u540C\u6B65").setDesc("24 \u5C0F\u65F6\u5236\uFF1B\u5F53\u5929\u9519\u8FC7\uFF08\u6BD4\u5982\u90A3\u65F6\u6CA1\u5F00 Obsidian\uFF09\u4F1A\u5728\u4E0B\u6B21\u68C0\u67E5\u65F6\u8865\u8DD1\u4E00\u6B21").addToggle(
      (component) => component.setValue(settings.scheduleOnDaily).onChange(async (value) => {
        settings.scheduleOnDaily = value;
        await this.plugin.saveSettings();
        this.display();
      })
    ).addText((text) => {
      text.inputEl.type = "time";
      text.setValue(settings.scheduleDailyTime).onChange(async (value) => {
        const clock = parseClock(value);
        if (!clock) return;
        settings.scheduleDailyTime = formatClock(clock.hours, clock.minutes);
        await this.plugin.saveSettings();
      });
    });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: `\u5F53\u524D\u89C4\u5219\uFF1A${describeSchedule(settings)}`
    });
  }
  renderWorkbench(containerEl) {
    containerEl.createEl("h3", { text: "\u540C\u6B65\u5DE5\u4F5C\u53F0" });
    new import_obsidian.Setting(containerEl).setName("\u5F3A\u5236\u91CD\u65B0\u540C\u6B65").setDesc("\u5F00\u542F\u540E\u5FFD\u7565\u5DF2\u6709\u8BB0\u5F55\uFF0C\u8986\u76D6\u91CD\u5199\u5168\u90E8\u7B14\u8BB0\u4E0E\u5A92\u4F53").addToggle(
      (component) => component.setValue(this.plugin.settings.forceResync).onChange(async (value) => {
        this.plugin.settings.forceResync = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u68C0\u6D4B\u539F\u6587\u66F4\u65B0").setDesc("\u5F00\u542F\u540E\u5DF2\u540C\u6B65\u6761\u76EE\u4E5F\u4F1A\u91CD\u65B0\u6293\u53D6\uFF0C\u6B63\u6587\u6216\u6807\u9898\u53D8\u5316\u65F6\u66F4\u65B0\u7B14\u8BB0\uFF08\u6807\u9898\u53D8\u5316\u4F1A\u5220\u6389\u65E7\u6587\u4EF6\uFF09\uFF1B\u5173\u95ED\u5219\u53EA\u8865\u65B0\u6761\u76EE\uFF0C\u907F\u514D\u8986\u76D6\u4F60\u624B\u52A8\u8865\u7684\u5185\u5BB9").addToggle(
      (component) => component.setValue(this.plugin.settings.detectUpdates).onChange(async (value) => {
        this.plugin.settings.detectUpdates = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5355\u4E2A\u5A92\u4F53\u5927\u5C0F\u4E0A\u9650\uFF08MB\uFF09").setDesc("\u8D85\u8FC7\u4E0A\u9650\u7684\u56FE\u7247/\u89C6\u9891\u76F4\u63A5\u8DF3\u8FC7\u5E76\u5728\u65E5\u5FD7\u91CC\u8BF4\u660E\uFF1B\u586B 0 \u8868\u793A\u4E0D\u9650\u5236").addText(
      (text) => text.setValue(String(this.plugin.settings.maxMediaMB)).onChange(async (value) => {
        const parsed = Number(value);
        if (Number.isFinite(parsed) && parsed >= 0) {
          this.plugin.settings.maxMediaMB = Math.round(parsed);
          await this.plugin.saveSettings();
        }
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u540C\u6B65\u5B8C\u6210\u540E\u5199\u62A5\u544A").setDesc("\u5728\u6839\u76EE\u5F55\u7684\u300C_\u540C\u6B65\u62A5\u544A\u300D\u5B50\u76EE\u5F55\u91CC\u4FDD\u5B58\u6BCF\u8F6E\u7ED3\u679C\u4E0E\u5931\u8D25\u6761\u76EE").addToggle(
      (component) => component.setValue(this.plugin.settings.reportEnabled).onChange(async (value) => {
        this.plugin.settings.reportEnabled = value;
        await this.plugin.saveSettings();
      })
    );
    if (this.plugin.running) {
      const stats2 = this.plugin.currentStats;
      new import_obsidian.Setting(containerEl).setName("\u540C\u6B65\u8FDB\u884C\u4E2D").setDesc(
        stats2 ? `\u65B0\u589E ${stats2.created}\uFF0C\u66F4\u65B0 ${stats2.updated ?? 0}\uFF0C\u8DF3\u8FC7 ${stats2.skipped}\uFF0C\u8303\u56F4\u5916 ${stats2.filtered ?? 0}\uFF0C\u5931\u8D25 ${stats2.failed}` : "\u6B63\u5728\u51C6\u5907\u6570\u636E\u2026"
      ).addButton(
        (button) => button.setButtonText("\u505C\u6B62\u540C\u6B65").setWarning().onClick(() => this.plugin.stopSync())
      );
    } else {
      new import_obsidian.Setting(containerEl).setName("\u5F00\u59CB\u540C\u6B65").setDesc(
        `\u9996\u6B21\u540C\u6B65\u5EFA\u8BAE\u5148\u53EA\u5F00\u6536\u85CF\uFF0C\u786E\u8BA4\u683C\u5F0F\u65E0\u8BEF\u540E\u518D\u6269\u5927\u8303\u56F4\uFF5C${describeQuota(this.plugin.usage)}`
      ).addButton(
        (button) => button.setButtonText("\u540C\u6B65\u5C0F\u7EA2\u4E66").setCta().onClick(() => this.plugin.runSync(["xhs"]))
      ).addButton((button) => button.setButtonText("\u540C\u6B65 B \u7AD9").onClick(() => this.plugin.runSync(["bili"]))).addButton((button) => button.setButtonText("\u5168\u90E8\u540C\u6B65").onClick(() => this.plugin.runSync(["xhs", "bili"])));
    }
    const failures = this.plugin.failures || [];
    new import_obsidian.Setting(containerEl).setName("\u5931\u8D25\u6761\u76EE").setDesc(
      failures.length ? `\u5F85\u91CD\u8BD5 ${failures.length} \u6761\uFF1A${failures.slice(-3).map((item) => `${item.platform === "xhs" ? "\u5C0F\u7EA2\u4E66" : "B\u7AD9"} ${item.title || item.id}`).join("\uFF1B")}` : "\u6682\u65E0\u5931\u8D25\u8BB0\u5F55"
    ).addButton(
      (button) => button.setButtonText("\u53EA\u91CD\u8BD5\u5931\u8D25\u9879").setDisabled(failures.length === 0).onClick(() => this.plugin.runSync(["xhs", "bili"], { retryOnly: true }))
    ).addButton(
      (button) => button.setButtonText("\u6E05\u7A7A\u8BB0\u5F55").setDisabled(failures.length === 0).onClick(async () => {
        this.plugin.failures = [];
        await this.plugin.saveSettings();
        this.display();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5BFC\u51FA\u65E5\u5FD7").setDesc("\u628A\u8FD0\u884C\u65E5\u5FD7\u548C\u5173\u952E\u914D\u7F6E\u5199\u6210 Markdown\uFF0C\u653E\u5230\u300C_\u540C\u6B65\u62A5\u544A\u300D\u76EE\u5F55\uFF0C\u65B9\u4FBF\u6392\u67E5\u6216\u53CD\u9988").addButton((button) => button.setButtonText("\u5BFC\u51FA\u65E5\u5FD7").onClick(() => this.plugin.exportLog()));
    const stats = this.plugin.lastStats;
    if (stats) {
      containerEl.createEl("p", {
        cls: "setting-item-description",
        text: `\u4E0A\u6B21\u7ED3\u679C\uFF1A\u65B0\u589E ${stats.created}\uFF0C\u66F4\u65B0 ${stats.updated ?? 0}\uFF0C\u8DF3\u8FC7 ${stats.skipped}\uFF0C\u8303\u56F4\u5916 ${stats.filtered ?? 0}\uFF0C\u5931\u8D25 ${stats.failed}`
      });
    }
    if (this.plugin.lastReportPath) {
      containerEl.createEl("p", {
        cls: "setting-item-description",
        text: `\u6700\u8FD1\u62A5\u544A\uFF1A${this.plugin.lastReportPath}`
      });
    }
    containerEl.createEl("h4", { text: "\u8FD0\u884C\u65E5\u5FD7" });
    this.logEl = containerEl.createEl("pre", { cls: "xhs-bili-sync-log" });
    this.renderLog();
    containerEl.createEl("h4", { text: "\u5173\u4E8E" });
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: `\u7248\u672C ${this.plugin.manifest?.version || ""}\uFF5C\u4F9D\u8D56\u4E0E\u8BB8\u53EF\uFF1Axhshow-js\uFF08MIT\uFF0C\u5C0F\u7EA2\u4E66\u8BF7\u6C42\u7B7E\u540D\uFF09\u3001qrcode\uFF08MIT\uFF0C\u4E8C\u7EF4\u7801\u7ED8\u5236\uFF09\uFF0C\u7248\u6743\u4E0E\u8BB8\u53EF\u58F0\u660E\u5F52\u539F\u4F5C\u8005\uFF0C\u672C\u63D2\u4EF6\u672A\u4FEE\u6539\u5176\u6E90\u7801\u3002\u767B\u5F55\u6001\u4E0E\u540C\u6B65\u8BB0\u5F55\u53EA\u5B58\u5728\u672C\u673A\uFF0C\u4E0D\u4E0A\u4F20\u4EFB\u4F55\u670D\u52A1\u5668\u3002`
    });
  }
  renderLog() {
    if (!this.logEl) return;
    const lines = this.plugin.logs || [];
    this.logEl.setText(lines.length ? lines.slice(-80).join("\n") : "\u6682\u65E0\u65E5\u5FD7");
  }
};
