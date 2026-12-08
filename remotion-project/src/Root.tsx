import React from "react";
import { Composition } from "remotion";
import { z } from "zod";
import manifest from "./data/manifest.json";
import { Scene1Hook, type Scene1Props } from "./scenes/scene1/Scene1Hook";

const scene1Schema = z.object({
  audioPath: z.string().nullable(),
});

const scene1Data = manifest.scenes?.[0];

const defaultScene1Props: Scene1Props = {
  audioPath: scene1Data?.audioPath ?? null,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Scene1Hook"
        component={Scene1Hook}
        durationInFrames={scene1Data?.durationInFrames ?? 300}
        fps={manifest.fps ?? 30}
        width={1920}
        height={1080}
        schema={scene1Schema}
        defaultProps={defaultScene1Props}
      />
    </>
  );
};