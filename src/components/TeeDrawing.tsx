import type { Arm, Eyes, Mouth, Pose } from "@/tee/poses";

const BODY = "#fff0d2";
const SHADE = "#d6b283";
const LIGHT = "#ffffff";
const INK = "#1a1433";
const CHEEK = "#e07a95";

const EYE_COLUMNS = [8, 20];

type BoxProps = { at: [x: number, y: number]; size: [width: number, height: number]; fill: string };

function Box({ at: [x, y], size: [width, height], fill }: BoxProps) {
  return <rect x={x} y={y} width={width} height={height} fill={fill} />;
}

/** Tee as pixels. The class names are what animate.ts moves. */
export function TeeDrawing({ pose }: { pose: Pose }) {
  const drop = { standing: 0, sitting: 3, none: 3 }[pose.legs];
  return (
    <svg
      viewBox="0 5 31 17"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block w-full overflow-visible"
    >
      <g className="tee">
        <g transform={`translate(0 ${drop})`}>
          <g className="tee-view tee-front">
            <Body />
            <Legs legs={pose.legs} />
            {pose.leftArm && <ArmBox x={3} arm={pose.leftArm} />}
            {pose.rightArm && (
              <g className="tee-right-arm">
                <ArmBox x={26} arm={pose.rightArm} />
              </g>
            )}
            <Box at={[6, 16]} size={[2, 1]} fill={CHEEK} />
            <Box at={[23, 16]} size={[2, 1]} fill={CHEEK} />
            <g className="tee-eyes">
              {EYE_COLUMNS.map((x) => (
                <Eye key={x} x={x} eyes={pose.eyes} gaze={pose.gaze} />
              ))}
            </g>
            <g className="tee-lids invisible">
              {EYE_COLUMNS.map((x) => (
                <Box key={x} at={[x + pose.gaze.x, 15]} size={[3, 1]} fill={INK} />
              ))}
            </g>
            <MouthShape mouth={pose.mouth} />
          </g>
          <g className="tee-view tee-side invisible">
            <Box at={[12, 5]} size={[7, 14]} fill={BODY} />
            <Box at={[12, 5]} size={[1, 14]} fill={LIGHT} />
            <Box at={[18, 6]} size={[1, 13]} fill={SHADE} />
            <Box at={[14, 19]} size={[3, 3]} fill={SHADE} />
          </g>
          <g className="tee-view tee-back invisible">
            <Body />
            <Legs legs={pose.legs} />
          </g>
          {pose.extra && (
            <g className="tee-extra">
              <Extra extra={pose.extra} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

/** One smooth T shape: light along the top and left, shade along the bottom and right. */
function Body() {
  return (
    <>
      <Box at={[12, 5]} size={[7, 7]} fill={BODY} />
      <Box at={[5, 12]} size={[21, 7]} fill={BODY} />
      <Box at={[12, 5]} size={[7, 1]} fill={LIGHT} />
      <Box at={[12, 5]} size={[1, 7]} fill={LIGHT} />
      <Box at={[5, 12]} size={[8, 1]} fill={LIGHT} />
      <Box at={[19, 12]} size={[7, 1]} fill={LIGHT} />
      <Box at={[5, 12]} size={[1, 7]} fill={LIGHT} />
      <Box at={[18, 6]} size={[1, 6]} fill={SHADE} />
      <Box at={[25, 13]} size={[1, 6]} fill={SHADE} />
      <Box at={[5, 18]} size={[21, 1]} fill={SHADE} />
    </>
  );
}

function Legs({ legs }: { legs: Pose["legs"] }) {
  if (legs === "none") return null;
  const [y, height] = legs === "sitting" ? [17, 2] : [19, 3];
  return (
    <>
      <Box at={[8, y]} size={[3, height]} fill={SHADE} />
      <g className="tee-right-foot">
        <Box at={[20, y]} size={[3, height]} fill={SHADE} />
      </g>
    </>
  );
}

function ArmBox({ x, arm }: { x: number; arm: Arm }) {
  return <Box at={[x, arm.y]} size={[2, arm.length]} fill={SHADE} />;
}

function Eye({ x, eyes, gaze }: { x: number; eyes: Eyes; gaze: Pose["gaze"] }) {
  switch (eyes) {
    case "open":
      return (
        <>
          <Box at={[x + gaze.x, 13 + gaze.y]} size={[3, 3]} fill={INK} />
          <Box at={[x + gaze.x, 13 + gaze.y]} size={[1, 1]} fill={LIGHT} />
        </>
      );
    case "happy":
      return (
        <>
          <Box at={[x + 1, 13]} size={[1, 1]} fill={INK} />
          <Box at={[x, 14]} size={[1, 1]} fill={INK} />
          <Box at={[x + 2, 14]} size={[1, 1]} fill={INK} />
        </>
      );
    case "closed":
      return <Box at={[x, 15]} size={[3, 1]} fill={INK} />;
    case "wide":
      return (
        <>
          <Box at={[x, 12]} size={[3, 4]} fill={INK} />
          <Box at={[x, 12]} size={[1, 2]} fill={LIGHT} />
        </>
      );
    case "dizzy":
      return (
        <>
          <Box at={[x, 13]} size={[3, 3]} fill={INK} />
          <Box at={[x + 1, 14]} size={[1, 1]} fill={LIGHT} />
          <g className="tee-glint">
            <Box at={[x, 13]} size={[1, 1]} fill={BODY} />
          </g>
        </>
      );
    case "covered":
      return (
        <>
          <Box at={[x - 1, 12]} size={[5, 4]} fill={SHADE} />
          <Box at={[x - 1, 12]} size={[5, 1]} fill={LIGHT} />
        </>
      );
    case "crossed":
      return (
        <>
          {[0, 2].flatMap((dx) =>
            [13, 15].map((y) => (
              <Box key={`${dx}-${y}`} at={[x + dx, y]} size={[1, 1]} fill={INK} />
            )),
          )}
          <Box at={[x + 1, 14]} size={[1, 1]} fill={INK} />
        </>
      );
  }
}

const MOUTHS: Record<Mouth, BoxProps[]> = {
  smile: [
    { at: [14, 16], size: [3, 1], fill: INK },
    { at: [13, 15], size: [1, 1], fill: INK },
    { at: [17, 15], size: [1, 1], fill: INK },
  ],
  open: [{ at: [14, 15], size: [3, 2], fill: INK }],
  laugh: [
    { at: [13, 14], size: [5, 1], fill: INK },
    { at: [14, 15], size: [3, 2], fill: INK },
    { at: [14, 16], size: [3, 1], fill: CHEEK },
  ],
  small: [{ at: [15, 15], size: [2, 2], fill: INK }],
  yawn: [{ at: [14, 14], size: [3, 3], fill: INK }],
  wavy: [
    { at: [13, 16], size: [1, 1], fill: INK },
    { at: [14, 15], size: [1, 1], fill: INK },
    { at: [15, 16], size: [1, 1], fill: INK },
    { at: [16, 15], size: [1, 1], fill: INK },
    { at: [17, 16], size: [1, 1], fill: INK },
  ],
  flat: [{ at: [14, 16], size: [3, 1], fill: INK }],
};

function MouthShape({ mouth }: { mouth: Mouth }) {
  return MOUTHS[mouth].map((box) => <Box key={box.at.join()} {...box} />);
}

const HEART = "#f0708f";
const NOTE = "#ffd27a";
const SWEAT = "#85b7eb";

const EXTRAS: Record<NonNullable<Pose["extra"]>, BoxProps[]> = {
  heart: [
    { at: [21, 6], size: [2, 1], fill: HEART },
    { at: [24, 6], size: [2, 1], fill: HEART },
    { at: [21, 7], size: [5, 2], fill: HEART },
    { at: [22, 9], size: [3, 1], fill: HEART },
    { at: [23, 10], size: [1, 1], fill: HEART },
  ],
  note: [
    { at: [23, 5], size: [1, 5], fill: NOTE },
    { at: [24, 5], size: [2, 1], fill: NOTE },
    { at: [21, 9], size: [2, 2], fill: NOTE },
  ],
  sweat: [
    { at: [22, 7], size: [1, 2], fill: SWEAT },
    { at: [8, 8], size: [1, 2], fill: SWEAT },
  ],
  sparkles: [
    { at: [7, 6], size: [1, 1], fill: NOTE },
    { at: [23, 5], size: [1, 1], fill: NOTE },
    { at: [1, 9], size: [1, 1], fill: LIGHT },
    { at: [29, 8], size: [1, 1], fill: LIGHT },
    { at: [9, 3], size: [1, 1], fill: LIGHT },
    { at: [21, 2], size: [1, 1], fill: LIGHT },
  ],
};

function Extra({ extra }: { extra: NonNullable<Pose["extra"]> }) {
  return EXTRAS[extra].map((box) => <Box key={box.at.join()} {...box} />);
}
