import React from "react";
import { Composition } from "remotion";
import { z } from "zod";
import { Scene1Hook } from "./scenes/scene1/Scene1Hook";

const scene1Schema = z.object({
  title: z.string().optional(),
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Scene1Hook"
        component={Scene1Hook}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        schema={scene1Schema}
        defaultProps={{}}
      />
    </>
  );
};
