import { create } from 'qrcode';
import React, { ReactElement, useMemo } from 'react';

import { QRCodeClass } from '../global';

const generateMatrix = (value: string) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  const qrcode = create(value, {
    errorCorrectionLevel: 'M',
  }) as QRCodeClass;
  const arr = Array.from(qrcode.modules.data);
  const sqrt = Math.sqrt(arr.length);

  return arr.reduce((rows, key, index) => {
    if (index % sqrt === 0) rows.push([key]);
    else rows[rows.length - 1].push(key);
    return rows;
  }, [] as number[][]);
};

type Props = {
  size?: number;
  value: string;
};

const PrettyQrCode = ({ size = 200, value }: Props) => {
  const dots = useMemo(() => {
    const dots: ReactElement<SVGCircleElement | SVGRectElement>[] = [];
    const matrix = generateMatrix(value);
    const cellSize = size / matrix.length;
    const qrList = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ];

    qrList.forEach(({ x, y }) => {
      const x1 = (matrix.length - 7) * cellSize * x;
      const y1 = (matrix.length - 7) * cellSize * y;
      for (let i = 0; i < 3; i++) {
        dots.push(
          <rect
            fill={i % 2 !== 0 ? 'white' : 'black'}
            height={cellSize * (7 - i * 2)}
            key={`${i}-${x}-${y}`}
            rx={(i - 3) * -5 + (i === 0 ? 2 : 0)} // calculated border radius for corner squares
            ry={(i - 3) * -5 + (i === 0 ? 2 : 0)} // calculated border radius for corner squares
            width={cellSize * (7 - i * 2)}
            x={x1 + cellSize * i}
            y={y1 + cellSize * i}
          />
        );
      }
    });

    const clearArenaSize = 0;
    const matrixMiddleStart = matrix.length / 2 - clearArenaSize / 2;
    const matrixMiddleEnd = matrix.length / 2 + clearArenaSize / 2 - 1;

    matrix.forEach((row, i) => {
      row.forEach((_, j) => {
        if (matrix[i][j]) {
          if (
            !(
              (i < 7 && j < 7) ||
              (i > matrix.length - 8 && j < 7) ||
              (i < 7 && j > matrix.length - 8)
            )
          ) {
            if (
              !(
                i > matrixMiddleStart &&
                i < matrixMiddleEnd &&
                j > matrixMiddleStart &&
                j < matrixMiddleEnd &&
                i < j + clearArenaSize / 2 &&
                j < i + clearArenaSize / 2 + 1
              )
            ) {
              dots.push(
                <circle
                  cx={i * cellSize + cellSize / 2}
                  cy={j * cellSize + cellSize / 2}
                  fill="black"
                  key={`circle-${i}-${j}`}
                  r={cellSize / 3} // calculate size of single dots
                />
              );
            }
          }
        }
      });
    });

    return dots;
  }, [size, value]);

  return (
    <div className="tw-border-gray-100 tw-border tw-relative tw-select-none tw-p-2 tw-rounded dark:tw-bg-white">
      <svg height={size} style={{ all: 'revert' }} width={size}>
        <rect fill="transparent" height={size} width={size} />
        {dots}
      </svg>
    </div>
  );
};

export default PrettyQrCode;
