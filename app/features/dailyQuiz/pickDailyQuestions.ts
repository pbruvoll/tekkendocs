import { createRandom } from '~/features/frameQuiz/random';
import { type QuizMove } from '~/features/frameQuiz/types';

export const questionsPerDay = 10;

/**
 * Picks the same questions for every player. The order number of a move does
 * not depend on the other moves, so adding or removing a move changes at most
 * one of the picked questions.
 */
export const pickDailyQuestions = (
  moves: QuizMove[],
  dateKey: string,
): QuizMove[] =>
  moves
    .map((move) => ({
      move,
      orderNumber: createRandom(`${move.id}|${dateKey}`)(),
    }))
    .sort((a, b) => a.orderNumber - b.orderNumber)
    .slice(0, questionsPerDay)
    .map(({ move }) => move);
