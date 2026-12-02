import { describe, expect, it } from 'vitest';
import { FULL, PROTOTYPE } from '../test/programs';
import { fromBase64url, toBase64url } from './base64url';
import { deflate } from './compression';
import { decodeProgram, encodeProgram } from './url';

/**
 * Links written by version 1 of the format. They must decode forever: never
 * update them, add the links of a new version beside them.
 */
const FROZEN_V1 = {
  prototype:
    '1.ndA9TsQwEAXgq1hTjyM72Q2CUyBBZ7mwkknWUvzD2O5pOQId7Z4jN-EkaKFgRYOgeN3Tp6dnYH-pnilQrEWsFFMDNAaempvZT5SLLJWpTidZqouzjyuggRPgoCwOqFArHNGAA4TtK9pibNuGxhyUtfZSd6FU9nG9wtjln1L_u7RurVIrMtDs29W2ln2kf3jZs18SB_9tLX5tTHJJjf8KWoRHisWnKEKa9zPvZ0JxkEdRGgutOnHvipjfn1_3NzmllksHCAt_Xt6rfpS6l_oICA8UOjHIES4rdX-DoG_vBgXWfgA',
  full: '1.LY_BCsIwEET_Zc4T2MQW_QJP4sVjyCFqbItrlTRF_HtZ8bK7MMPM24j9qgrGiEHXVty5TtehOC2D0-nWwIgKemGgZ6AkO3ru2DFiAU2FgiERJ32-9QPGeVX9Tx-4SSkxQnMrNas75_nq3lnv_-w-0XMj1iHmG_NjaXWaB7e0WtpltJ1f5h7BrjeCnkJhhP-VWz6Oz1aMp8z2je8sKkjYOvHOC4hDXhqMpAspfQE',
};

/** Payload of any JSON value, to craft broken links. */
async function payloadOf(json: unknown, version = 1) {
  const bytes = await deflate(new TextEncoder().encode(JSON.stringify(json)));
  return `${version}.${toBase64url(bytes)}`;
}

describe('base64url', () => {
  it('round-trips every byte value', () => {
    const bytes = Uint8Array.from({ length: 256 }, (_, i) => i);
    const text = toBase64url(bytes);
    expect(text).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(fromBase64url(text)).toEqual(bytes);
  });
});

describe('program links', () => {
  it('round-trips programs', async () => {
    for (const program of [PROTOTYPE, FULL]) {
      const decoded = await decodeProgram(await encodeProgram(program));
      expect(decoded).toEqual({ ok: true, program, version: 1 });
    }
  });

  it('still decodes the frozen v1 links', async () => {
    expect(await decodeProgram(FROZEN_V1.prototype)).toEqual({
      ok: true,
      program: PROTOTYPE,
      version: 1,
    });
    expect(await decodeProgram(FROZEN_V1.full)).toEqual({ ok: true, program: FULL, version: 1 });
  });

  it('keeps a program of 6 exercises short enough for a QR code', async () => {
    const { notes: _, ...program } = PROTOTYPE;
    const payload = await encodeProgram({
      ...program,
      items: [...PROTOTYPE.items, ...FULL.items.slice(0, 2)],
    });
    expect(payload.length).toBeLessThan(450);
  });

  it('asks for an update on a link from a newer version', async () => {
    expect(await decodeProgram('2.AAAA')).toEqual({ ok: false, reason: 'newer', version: 2 });
  });

  it('reports truncated or garbled links', async () => {
    const truncated = FROZEN_V1.prototype.slice(0, 60);
    for (const payload of ['', 'abc', '1.', '1.not*base64', truncated, '0.AAAA']) {
      expect(await decodeProgram(payload)).toMatchObject({ ok: false, reason: 'corrupt' });
    }
    expect(await decodeProgram(await payloadOf({ not: 'a tuple' }))).toMatchObject({
      reason: 'corrupt',
    });
  });

  it('reports values out of bounds', async () => {
    const tooLong = await payloadOf([
      'T',
      [['quadriceps-stretch-standing', ['h', 9999], 3, 0, 10, 6]],
    ]);
    expect(await decodeProgram(tooLong)).toMatchObject({ ok: false, reason: 'invalid' });
    const noItem = await payloadOf(['T', []]);
    expect(await decodeProgram(noItem)).toMatchObject({ ok: false, reason: 'invalid' });
  });

  it('refuses a payload that inflates beyond 8 kB', async () => {
    const bomb = await payloadOf(['T', [], 'x'.repeat(20_000)]);
    expect(bomb.length).toBeLessThan(200);
    expect(await decodeProgram(bomb)).toMatchObject({ ok: false, reason: 'corrupt' });
  });

  it('accepts an unknown exercise: the app skips it', async () => {
    const payload = await payloadOf(['T', [['removed-exercise', ['h', 30], 1, 0, 0, 0]]]);
    expect(await decodeProgram(payload)).toMatchObject({ ok: true });
  });
});
