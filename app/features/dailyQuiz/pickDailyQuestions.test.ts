import { describe, expect, test } from 'vitest';
import { type QuizMove } from '~/features/frameQuiz/types';
import { pickDailyQuestions, questionsPerDay } from './pickDailyQuestions';

const createQuizMove = (id: string): QuizMove => ({
  id,
  move: {
    id,
    characterId: 'king',
    moveNumber: 1,
    command: '1',
    hitLevel: 'h',
    damage: '5',
    startup: 'i10',
    block: '-1',
    hit: '+8',
    counterHit: '+8',
    notes: '',
  },
  frameValue: -1,
});

const moves = Array.from({ length: 500 }, (_, index) =>
  createQuizMove(`King-${index}`),
);
const dateKey = '2026-12-29';

const pickIds = (fromMoves: QuizMove[], forDateKey = dateKey) =>
  pickDailyQuestions(fromMoves, forDateKey).map(({ id }) => id);

describe('pickDailyQuestions', () => {
  test('picks different moves for one quiz', () => {
    expect(new Set(pickIds(moves)).size).toBe(questionsPerDay);
  });

  test('does not depend on the order of the moves', () => {
    expect(pickIds([...moves].reverse())).toEqual(pickIds(moves));
  });

  test('picks other questions on another date', () => {
    expect(pickIds(moves, '2026-12-30')).not.toEqual(pickIds(moves));
  });

  test('replaces only the removed move', () => {
    const picked = pickIds(moves);
    const removedId = picked[3];
    const pickedAfter = pickIds(moves.filter(({ id }) => id !== removedId));

    expect(pickedAfter.slice(0, -1)).toEqual(
      picked.filter((id) => id !== removedId),
    );
  });

  test('keeps the questions when a move that was not picked is removed', () => {
    const picked = pickIds(moves);
    const notPicked = moves.find(({ id }) => !picked.includes(id));

    expect(pickIds(moves.filter((move) => move !== notPicked))).toEqual(picked);
  });
});
