// Frame IV: the twelve rooms of the Gasthof Kaltenrast.
export const ROOMS = [
  ['The Front Hall', 'Ilse Marrable, 6 PM', 3],
  ['The Nursery', 'Tobit Vane, 7 PM', 2],
  ['The Dining Room', 'Osric Lund, 8 PM', 2],
  ['The Music Room', 'Wilhelmine Krast, 9 PM', 3],
  ['The Bath House', 'Ferris Oake, 10 PM', 2],
  ['The Library', 'Agathe Sorn, 11 PM', 3],
  ['The Linen Room', 'Emmerich Stroud, midnight', 2],
  ['The Writing Room', 'Nella Arden, 1 AM', 2],
  ['The Corner Room', 'Casimir Pell, 2 AM', 3],
  ['The Winter Garden', 'Maud Harrow, 3 AM', 0],
  ['The Attic', 'Little Anselm, 4 AM', 0],
  ["The Porter's Lodge", 'The night porter, 5 AM', 0],
];

export function buildBoard(images) {
  const board = document.getElementById('board');
  ROOMS.forEach(([name, guest, seals], i) => {
    const card = document.createElement('div');
    card.className = 'roomcard';
    const dots = [0, 1, 2].map(k => `<span class="seal${k < seals ? ' on' : ''}"></span>`).join('');
    card.innerHTML = `<img src="${images[i]}" alt="${name}">
      <span class="badge">${i + 1}</span>
      <div class="rn">${name}</div>
      <div class="rg"><span>${guest}</span><span class="seals">${dots}</span></div>`;
    board.appendChild(card);
  });
}
