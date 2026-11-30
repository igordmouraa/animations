import React from "react";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import {
  type CalculateMetadataFunction,
  Composition,
  Series,
  Still,
  staticFile,
} from "remotion";
import { Act1Contract } from "./acts/Act1Contract";
import { Act2Rules } from "./acts/Act2Rules";
import { Act3Blackout } from "./acts/Act3Blackout";
import { Act4Monitors } from "./acts/Act4Monitors";
import { Act5Cliffhanger } from "./acts/Act5Cliffhanger";
import { EpisodeThumbnail } from "./components/EpisodeThumbnail";
import { ShortWrapper } from "./components/ShortWrapper";
import { narrationScripts } from "./data/narrationScripts";

const FPS = 30;
const INTER_ACT_BREATH_SECONDS = 0.5;
const FINAL_END_CARD_SECONDS = 1.5;

const DEFAULT_ACT_DURATIONS: readonly number[] = [
  1763, 1420, 2356, 2355, 1322,
];

export type PilotEpisodeProps = {
  readonly actDurationsInFrames: readonly number[];
};

export const PilotEpisode: React.FC<PilotEpisodeProps> = ({
  actDurationsInFrames,
}) => {
  const durations =
    actDurationsInFrames.length === 5
      ? actDurationsInFrames
      : DEFAULT_ACT_DURATIONS;

  return (
    <Series>
      <Series.Sequence durationInFrames={durations[0]}>
        <Act1Contract actDurationInFrames={durations[0]} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={durations[1]}>
        <Act2Rules actDurationInFrames={durations[1]} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={durations[2]}>
        <Act3Blackout actDurationInFrames={durations[2]} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={durations[3]}>
        <Act4Monitors actDurationInFrames={durations[3]} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={durations[4]}>
        <Act5Cliffhanger actDurationInFrames={durations[4]} />
      </Series.Sequence>
    </Series>
  );
};

const calculatePilotMetadata: CalculateMetadataFunction<
  PilotEpisodeProps
> = async ({ props }) => {
  const durationsInSeconds = await Promise.all(
    narrationScripts.map((act) =>
      getAudioDurationInSeconds(staticFile(act.audioFile)),
    ),
  );

  const actDurationsInFrames = durationsInSeconds.map((seconds, index) => {
    const extraSeconds =
      index === narrationScripts.length - 1
        ? FINAL_END_CARD_SECONDS
        : INTER_ACT_BREATH_SECONDS;
    return Math.ceil((seconds + extraSeconds) * FPS);
  });

  const totalDurationInFrames = actDurationsInFrames.reduce(
    (sum, frames) => sum + frames,
    0,
  );

  return {
    durationInFrames: totalDurationInFrames,
    props: {
      ...props,
      actDurationsInFrames,
    },
  };
};

const createAudioMetadataCalculator = (
  audioFile: string,
  extraSeconds: number,
): CalculateMetadataFunction<Record<string, unknown>> => {
  return async () => {
    const seconds = await getAudioDurationInSeconds(staticFile(audioFile));
    return {
      durationInFrames: Math.ceil((seconds + extraSeconds) * FPS),
    };
  };
};

const Short1Regras: React.FC = () => (
  <ShortWrapper topTitle="AS 3 REGRAS DO TURNO DA MADRUGADA">
    <Act2Rules />
  </ShortWrapper>
);

const Short2SetorC: React.FC = () => (
  <ShortWrapper topTitle="NUNCA ABRA A PORTA DO SETOR C">
    <Act3Blackout />
  </ShortWrapper>
);

const Short3Regra4: React.FC = () => (
  <ShortWrapper topTitle="ELE ENCONTROU UMA 4ª REGRA NA GAVETA">
    <Act5Cliffhanger />
  </ShortWrapper>
);

const calculateShort1Metadata = createAudioMetadataCalculator(
  "audio/ato2_regras.mp3",
  INTER_ACT_BREATH_SECONDS,
);
const calculateShort2Metadata = createAudioMetadataCalculator(
  "audio/ato3_apagao.mp3",
  INTER_ACT_BREATH_SECONDS,
);
const calculateShort3Metadata = createAudioMetadataCalculator(
  "audio/ato5_gancho.mp3",
  FINAL_END_CARD_SECONDS,
);

export const RemotionRoot: React.FC = () => {
  const fallbackTotalDuration = DEFAULT_ACT_DURATIONS.reduce(
    (sum, frames) => sum + frames,
    0,
  );

  return (
    <>
      <Composition
        id="PilotEpisode"
        component={PilotEpisode}
        durationInFrames={fallbackTotalDuration}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{
          actDurationsInFrames: DEFAULT_ACT_DURATIONS,
        }}
        calculateMetadata={calculatePilotMetadata}
      />

      <Composition
        id="Short1-Regras"
        component={Short1Regras}
        durationInFrames={DEFAULT_ACT_DURATIONS[1]}
        fps={FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateShort1Metadata}
      />

      <Composition
        id="Short2-SetorC"
        component={Short2SetorC}
        durationInFrames={DEFAULT_ACT_DURATIONS[2]}
        fps={FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateShort2Metadata}
      />

      <Composition
        id="Short3-Regra4"
        component={Short3Regra4}
        durationInFrames={DEFAULT_ACT_DURATIONS[4]}
        fps={FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateShort3Metadata}
      />

      <Still
        id="Thumbnail-Ep01"
        component={EpisodeThumbnail}
        width={1920}
        height={1080}
      />
    </>
  );
};
