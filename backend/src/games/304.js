// Game-specific rules for this user's described 304 variant.
export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
export const RANKS = ['7', '8', 'Q', 'K', '10', 'A', '9', 'J'];
export const POINTS = { '7': 0, '8': 0, Q: 0, K: 0, '10': 1, A: 1, '9': 2, J: 3 };
export const STRENGTH = Object.fromEntries(RANKS.map((rank, index) => [rank, index]));
export const makeDeck = () => SUITS.flatMap(suit => RANKS.map(rank => ({ id: `${suit}-${rank}`, suit, rank, points: POINTS[rank] })));
export const cardLabel = card => `${card.rank} of ${card.suit}`;

export function legalCards(hand, leadSuit, trumpRevealed) {
  if (!leadSuit) return hand;
  const following = hand.filter(card => card.suit === leadSuit);
  // Before trump reveal, the user's described hidden-cut action is a separate face-down action.
  // Do not force suit-following in that special unrevealed-cut flow.
  if (!trumpRevealed) return hand;
  return following.length ? following : hand;
}

export function trickWinner(plays, trumpSuit = null) {
  if (!plays?.length) return null;
  const leadSuit = plays[0].card.suit;
  const trumpPlays = trumpSuit ? plays.filter(p => p.card.suit === trumpSuit) : [];
  const candidates = trumpPlays.length ? trumpPlays : plays.filter(p => p.card.suit === leadSuit);
  return candidates.reduce((best, current) => STRENGTH[current.card.rank] > STRENGTH[best.card.rank] ? current : best);
}

export function cardPoints(cards) { return cards.reduce((sum, card) => sum + (POINTS[card.rank] ?? 0), 0); }

// A transparent baseline suggestion, not an optimal strategy or a hidden-card detector.
export function suggestCard({ hand, leadSuit = null, trumpSuit = null, trumpRevealed = false, currentTrick = [] }) {
  if (!Array.isArray(hand) || hand.length === 0) return { card: null, reason: 'Enter your remaining hand first.' };
  const legal = legalCards(hand, leadSuit, trumpRevealed);
  const winning = currentTrick.length ? trickWinner(currentTrick, trumpRevealed ? trumpSuit : null) : null;
  const partnerWinning = winning?.team && currentTrick.some(p => p.team === winning.team);
  const sorted = [...legal].sort((a, b) => {
    const aTrump = trumpRevealed && a.suit === trumpSuit;
    const bTrump = trumpRevealed && b.suit === trumpSuit;
    if (aTrump !== bTrump) return Number(aTrump) - Number(bTrump);
    return STRENGTH[a.rank] - STRENGTH[b.rank];
  });
  if (partnerWinning) {
    const low = sorted.find(c => c.points === 0) || sorted[0];
    return { card: low, reason: 'Baseline suggestion: conserve high-value cards because your partner appears to be winning this trick.' };
  }
  const pointCard = sorted.filter(c => c.points > 0).sort((a, b) => b.points - a.points)[0];
  if (pointCard) return { card: pointCard, reason: 'Baseline suggestion: consider taking the available card points. Check the full game situation before playing.' };
  return { card: sorted[0], reason: 'Baseline suggestion: play a low-strength card. This is not guaranteed to be the best move.' };
}
