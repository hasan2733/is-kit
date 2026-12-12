import { expectType } from 'tsd';
import { recordOf } from '@/core/combinators';
import { isNumber, isString } from '@/core/primitive';
import { define } from '@/core';
import type { Predicate } from '@/types';

// =============================================
// describe: recordOf
// =============================================
// it: string keys with number values include inherited Object.prototype values
// Note: Own entries are validated as numbers, but dynamic access can resolve
// to an inherited member such as toString. With noUncheckedIndexedAccess,
// TypeScript additionally adds undefined to the dynamic access below.
const stringKeyNumberRecordGuard = recordOf(isString, isNumber);
expectType<Predicate<Readonly<Record<string, number | Object[keyof Object]>>>>(
  stringKeyNumberRecordGuard
);
declare const stringKeyNumberCandidate: unknown;
declare const dynamicKey: string;

if (stringKeyNumberRecordGuard(stringKeyNumberCandidate)) {
  expectType<Readonly<Record<string, number | Object[keyof Object]>>>(
    stringKeyNumberCandidate
  );
  expectType<number | Object[keyof Object]>(
    stringKeyNumberCandidate[dynamicKey]
  );
  expectType<number | Object['toString']>(
    stringKeyNumberCandidate.toString
  );

  const stringKeys = Object.keys(stringKeyNumberCandidate);
  expectType<string[]>(stringKeys);
}

// it: literal keys 'a' | 'b' keep precise subset semantics
const isLiteralABKey = define<'a' | 'b'>(
  (key): key is 'a' | 'b' =>
    typeof key === 'string' && (key === 'a' || key === 'b')
);

const literalKeyNumberRecordGuard = recordOf(isLiteralABKey, isNumber);
expectType<Predicate<Readonly<Partial<Record<'a' | 'b', number>>>>>(
  literalKeyNumberRecordGuard
);
declare const literalKeyRecordCandidate: unknown;

if (literalKeyNumberRecordGuard(literalKeyRecordCandidate)) {
  expectType<Readonly<Partial<Record<'a' | 'b', number>>>>(
    literalKeyRecordCandidate
  );
  expectType<number | undefined>(literalKeyRecordCandidate.b);

  const literalKeys = Object.keys(literalKeyRecordCandidate) as Array<
    'a' | 'b'
  >;
  expectType<Array<'a' | 'b'>>(literalKeys);
}

// it: literal keys overlapping Object.prototype include the inherited value
const isLiteralPrototypeKey = define<'a' | 'toString' | 'constructor'>(
  (key): key is 'a' | 'toString' | 'constructor' =>
    key === 'a' || key === 'toString' || key === 'constructor'
);

const prototypeKeyNumberRecordGuard = recordOf(
  isLiteralPrototypeKey,
  isNumber
);
expectType<
  Predicate<
    Readonly<{
      a?: number;
      toString?: number | Object['toString'];
      constructor?: number | Object['constructor'];
    }>
  >
>(prototypeKeyNumberRecordGuard);
declare const prototypeKeyRecordCandidate: unknown;

if (prototypeKeyNumberRecordGuard(prototypeKeyRecordCandidate)) {
  expectType<number | undefined>(prototypeKeyRecordCandidate.a);
  expectType<number | Object['toString'] | undefined>(
    prototypeKeyRecordCandidate.toString
  );
  expectType<number | Object['constructor'] | undefined>(
    prototypeKeyRecordCandidate.constructor
  );
}

// it: template-literal keys `${number}` keep precise subset semantics
const isNumericKey = define<`${number}`>(
  (key): key is `${number}` => typeof key === 'string' && /^\d+$/.test(key)
);

const numericKeyNumberRecordGuard = recordOf(isNumericKey, isNumber);
expectType<Predicate<Readonly<Partial<Record<`${number}`, number>>>>>(
  numericKeyNumberRecordGuard
);
declare const numericKeyRecordCandidate: unknown;

if (numericKeyNumberRecordGuard(numericKeyRecordCandidate)) {
  expectType<Readonly<Partial<Record<`${number}`, number>>>>(
    numericKeyRecordCandidate
  );
  expectType<number | undefined>(numericKeyRecordCandidate['0']);
  const numericKeys = Object.keys(
    numericKeyRecordCandidate
  ) as Array<`${number}`>;
  expectType<Array<`${number}`>>(numericKeys);
}
