import React from 'react';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, staticFile, useVideoConfig} from 'remotion';
import {BioHudOverlay} from './BioHudOverlay';
import {BioOrganism3D, Scene1CameraRig} from './BioOrganism3D';

export type Scene1Props = {
  readonly audioPath: string | null;
};

export const Scene1Hook: React.FC<Scene1Props> = ({audioPath}) => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: '#030712'}}>
      {/* Base 3D Layer */}
      <ThreeCanvas
        width={width}
        height={height}
        camera={{fov: 45, near: 0.1, far: 100, position: [0, 1.4, 9.2]}}
      >
        <Scene1CameraRig />
        <BioOrganism3D />
      </ThreeCanvas>

      {/* Layered 2.5D Cutaway & HUD Overlay */}
      <BioHudOverlay />

      {/* Synchronized Narration Audio (populated by scripts/generate-scene.mjs) */}
      {audioPath ? <Audio src={staticFile(audioPath)} /> : null}
    </AbsoluteFill>
  );
};
