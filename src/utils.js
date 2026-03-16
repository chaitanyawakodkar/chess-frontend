export const parseSquare = (square) => {
    const colMap = { a: 0, b: 1, c: 2, d: 3, e: 4, f: 5, g: 6, h: 7 };
    const col = colMap[square[0]];
    const row = 8 - parseInt(square[1]);
    return [row, col];
};

export const getSquareName = (row, col) => {
    const colMap = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    return `${colMap[col]}${8 - row}`;
};
