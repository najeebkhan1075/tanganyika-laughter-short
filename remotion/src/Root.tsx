import React from "react";
import { Composition } from "remotion";
import { TanganyikaShort, TANGANYIKA_FRAMES } from "./videos/tanganyika/Bridge";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TanganyikaShort" component={TanganyikaShort} durationInFrames={TANGANYIKA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
