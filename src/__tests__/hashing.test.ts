import { describe, expect, test } from '@jest/globals';

import { decodeInt, decodeBase32, encodeInt, encodeBase32 } from '../index';
import { givenHash } from '../../test/helpers';

describe('hashing module', () => {
  test('decodes int hash with even depth', () => {
    const [hashInt, bitDepth] = givenHash('11000111111010111000110000111110');
    const [expectedLat, expectedLng] = [40.183868408203125, 44.51385498046875];
    const [expectedLatError, expectedLngError] = [0.001373291015625, 0.00274658203125];

    const coords = decodeInt(hashInt, bitDepth);

    expect(coords.lat).toBe(expectedLat);
    expect(coords.error.lat).toBe(expectedLatError);
    expect(coords.lng).toBe(expectedLng);
    expect(coords.error.lng).toBe(expectedLngError);
  });

  test('decodes int hash with odd depth', () => {
    const [hashInt, bitDepth] = givenHash('1100011111101011100011000011111');
    const [expectedLat, expectedLng] = [40.18524169921875, 44.51385498046875];
    const [expectedLatError, expectedLngError] = [0.00274658203125, 0.00274658203125];

    const coords = decodeInt(hashInt, bitDepth);

    expect(coords.lat).toBe(expectedLat);
    expect(coords.error.lat).toBe(expectedLatError);
    expect(coords.lng).toBe(expectedLng);
    expect(coords.error.lng).toBe(expectedLngError);
  });

  test('throws error due to invalid bit depth', () => {
    const [hashInt] = givenHash('1100011111101011100011000011111');
    const tooSmallBitDepth = 0;
    const tooBigBitDepth = 53;

    expect(() => decodeInt(hashInt, tooSmallBitDepth)).toThrow(RangeError);
    expect(() => decodeInt(hashInt, tooBigBitDepth)).toThrow(RangeError);
  });

  test('encodes int hash with even depth', () => {
    const [lat, lng] = [40.183868408203125, 44.51385498046875];
    const bitDepth = 32;
    const [expectedHashInt] = givenHash('11000111111010111000110000111110');

    const hashInt = encodeInt(lat, lng, bitDepth);

    expect(hashInt).toBe(expectedHashInt);
  });

  test('encodes int hash with odd depth', () => {
    const [lat, lng] = [40.183868408203125, 44.51385498046875];
    const bitDepth = 31;
    const [expectedHashInt] = givenHash('1100011111101011100011000011111');

    const hashInt = encodeInt(lat, lng, bitDepth);

    expect(hashInt).toBe(expectedHashInt);
  });

  test('encodes base-32 hash', () => {
    const [lat, lng] = [37.8324, 112.5584];
    const expectedHashBase32 = 'ww8p1r4t8';

    const hashBase32 = encodeBase32(lat, lng);

    expect(hashBase32).toBe(expectedHashBase32);
  });

  test('throws error due to invalid base-32 hash length', () => {
    const [lat, lng] = [37.8324, 112.5584];
    const tooSmallLength = 0;
    const tooBigLength = 10;

    expect(() => encodeBase32(lat, lng, tooSmallLength)).toThrow(RangeError);
    expect(() => encodeBase32(lat, lng, tooBigLength)).toThrow(RangeError);
  });

  test('throws error due to invalid latitude or longitude', () => {
    const [lat, lng] = [37.8324, 112.5584];
    const [tooSmallLat, toSmallLng] = [-91, -181];
    const [tooBigLat, tooBigLng] = [91, 181];

    expect(() => encodeBase32(tooSmallLat, lng)).toThrow(RangeError);
    expect(() => encodeBase32(lat, toSmallLng)).toThrow(RangeError);
    expect(() => encodeBase32(tooBigLat, lng)).toThrow(RangeError);
    expect(() => encodeBase32(lat, tooBigLng)).toThrow(RangeError);
  });

  test('throws error due to non-numeric latitude or longitude', () => {
    const [lat, lng] = [38.722, -9.1393];
    const invalidValues = [undefined, null, NaN, '-9.1393', '', {}, []] as unknown[] as number[];

    for (const invalidValue of invalidValues) {
      expect(() => encodeBase32(lat, invalidValue)).toThrow(TypeError);
      expect(() => encodeBase32(invalidValue, lng)).toThrow(TypeError);
      expect(() => encodeInt(lat, invalidValue)).toThrow(TypeError);
      expect(() => encodeInt(invalidValue, lng)).toThrow(TypeError);
    }

    expect(() => encodeBase32(lat, undefined as unknown as number)).toThrow(
      'Value must be a number, received: undefined',
    );
  });

  test('throws error due to non-integer base-32 hash length or bit depth', () => {
    const [lat, lng] = [38.722, -9.1393];
    const [hashInt] = givenHash('1100011111101011100011000011111');
    const invalidValues = [null, NaN, '5', 4.5, Infinity, {}] as unknown[] as number[];

    for (const invalidValue of invalidValues) {
      expect(() => encodeBase32(lat, lng, invalidValue)).toThrow(TypeError);
      expect(() => encodeInt(lat, lng, invalidValue)).toThrow(TypeError);
      expect(() => decodeInt(hashInt, invalidValue)).toThrow(TypeError);
    }
  });

  test('decodes base-32 hash', () => {
    const hashBase32 = 'ww8p1r4t8';
    const [expectedLat, expectedLng] = [37.83238649368286, 112.55838632583618];

    const { lat, lng } = decodeBase32(hashBase32);

    expect(lat).toBe(expectedLat);
    expect(lng).toBe(expectedLng);
  });

  test('throws error due to invalid character in base-32 hash', () => {
    const hashBase32 = 'wi8p1r4t8';

    expect(() => decodeBase32(hashBase32)).toThrow(RangeError);
  });

  test('encodes edge case coordinates properly', () => {
    expect(encodeBase32(-90, -180)).toBe('000000000');
    expect(encodeBase32(-90, 0)).toBe('h00000000');
    expect(encodeBase32(-90, 180)).toBe('pbpbpbpbp');
    expect(encodeBase32(0, -180)).toBe('800000000');
    expect(encodeBase32(0, 0)).toBe('s00000000');
    expect(encodeBase32(0, 180)).toBe('xbpbpbpbp');
    expect(encodeBase32(90, -180)).toBe('bpbpbpbpb');
    expect(encodeBase32(90, 0)).toBe('upbpbpbpb');
    expect(encodeBase32(90, 180)).toBe('zzzzzzzzz');
  });

  test('decodes edge case hashes properly', () => {
    const error = { lat: 0.000021457672119140625, lng: 0.000021457672119140625 };

    expect(decodeBase32('000000000')).toEqual({
      error,
      lat: -89.99997854232788,
      lng: -179.99997854232788,
    });
    expect(decodeBase32('h00000000')).toEqual({
      error,
      lat: -89.99997854232788,
      lng: 0.000021457672119140625,
    });
    expect(decodeBase32('pbpbpbpbp')).toEqual({
      error,
      lat: -89.99997854232788,
      lng: 179.99997854232788,
    });
    expect(decodeBase32('800000000')).toEqual({
      error,
      lat: 0.000021457672119140625,
      lng: -179.99997854232788,
    });
    expect(decodeBase32('s00000000')).toEqual({
      error,
      lat: 0.000021457672119140625,
      lng: 0.000021457672119140625,
    });
    expect(decodeBase32('xbpbpbpbp')).toEqual({
      error,
      lat: 0.000021457672119140625,
      lng: 179.99997854232788,
    });
    expect(decodeBase32('bpbpbpbpb')).toEqual({
      error,
      lat: 89.99997854232788,
      lng: -179.99997854232788,
    });
    expect(decodeBase32('upbpbpbpb')).toEqual({
      error,
      lat: 89.99997854232788,
      lng: 0.000021457672119140625,
    });
    expect(decodeBase32('zzzzzzzzz')).toEqual({
      error,
      lat: 89.99997854232788,
      lng: 179.99997854232788,
    });
  });
});
