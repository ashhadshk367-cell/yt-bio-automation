import React from 'react';
import {Composition} from 'remotion';
import manifest from './data/manifest.json';
import {Scene1Hook, type Scene1Props} from './scenes/scene1/Scene1Hook';

const scene1 = manifest.scenes[0];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition<React.ComponentType<Scene1Props>, Scene1Props>
        id="Scene1Hook"
        component={Scene1Hook}
        durationInFrames={scene1?.durationInFrames ?? 450}
        fps={manifest.fps ?? 30}
        width={manifest.width ?? 1920}
        height={manifest.height ?? 1080}
        defaultProps={{
          audioPath: scene1?.audioPath ?? null,
        }}
      />
    </>
  );
};
