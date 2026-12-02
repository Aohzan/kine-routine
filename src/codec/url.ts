import * as v from 'valibot';
import { ProgramSchema } from '../domain/schemas';
import type { Program } from '../domain/types';
import { fromBase64url, toBase64url } from './base64url';
import { deflate, inflate } from './compression';
import { decodeV1, encodeV1, type Json } from './v1';

/** Version written by encodeProgram; older versions are decoded and migrated. */
export const CURRENT_VERSION = 1;
/** Largest decompressed payload accepted, against crafted links. */
export const MAX_INFLATED_BYTES = 8 * 1024;

export type DecodeFailure =
  /** Made by a newer version of the app: update it. */
  | { ok: false; reason: 'newer'; version: number }
  /** Truncated or garbled link. */
  | { ok: false; reason: 'corrupt'; detail: string }
  /** Readable, but values out of bounds. */
  | { ok: false; reason: 'invalid'; detail: string };

export type DecodeResult = { ok: true; program: Program; version: number } | DecodeFailure;

/** Payload of a program link: "<version>.<base64url(deflate-raw(JSON))>". */
export async function encodeProgram(program: Program): Promise<string> {
  const json = JSON.stringify(encodeV1(program));
  const bytes = await deflate(new TextEncoder().encode(json));
  return `${CURRENT_VERSION}.${toBase64url(bytes)}`;
}

const DECODERS: Record<number, (json: Json) => Program> = { 1: decodeV1 };

export async function decodeProgram(payload: string): Promise<DecodeResult> {
  const match = /^(\d{1,4})\.([A-Za-z0-9_-]+)$/.exec(payload);
  if (!match) return { ok: false, reason: 'corrupt', detail: 'Missing version or data.' };
  const version = Number(match[1]);
  if (version > CURRENT_VERSION) return { ok: false, reason: 'newer', version };
  const decode = DECODERS[version];
  if (!decode) return { ok: false, reason: 'corrupt', detail: `Unknown version ${version}.` };

  let program: Program;
  try {
    const bytes = await inflate(fromBase64url(match[2] as string), MAX_INFLATED_BYTES);
    program = decode(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as Json);
  } catch (error) {
    return { ok: false, reason: 'corrupt', detail: String(error) };
  }

  const parsed = v.safeParse(ProgramSchema, program);
  if (!parsed.success) {
    const detail = parsed.issues
      .map((issue) => `${v.getDotPath(issue) ?? '(root)'}: ${issue.message}`)
      .join('\n');
    return { ok: false, reason: 'invalid', detail };
  }
  return { ok: true, program: parsed.output, version };
}
