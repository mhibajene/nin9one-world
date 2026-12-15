"use client";

import { Stars } from "@react-three/drei";
import { CitadelTraversal } from "./CitadelTraversal";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { CitadelHall } from "@/components/world/CitadelHall";
import { CitadelThreshold } from "@/components/world/CitadelThreshold";
import { CitadelFog } from "@/components/atmosphere/CitadelFog";
import { CitadelLighting } from "@/components/atmosphere/CitadelLighting";
import { CitadelSoundscape } from "@/components/atmosphere/CitadelSoundscape";
import { DiscoveryPrompt } from "@/components/discovery/DiscoveryPrompt";
import { LandmarkInteraction } from "@/components/discovery/LandmarkInteraction";
import { LoreReveal } from "@/components/discovery/LoreReveal";
import { SceneCanvas } from "@/components/scene/SceneCanvas";
import { CitadelEnvironment } from "@/components/world/CitadelEnvironment";
import {
  citadelLandmarks,
  findCitadelLandmark,
} from "@/data/landmarks/citadelLandmarks";
import { useLandmarkDiscovery } from "@/systems/discovery/useLandmarkDiscovery";

const movementCueDurationMilliseconds = 8000;

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(update: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );
}

export function CitadelScene() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [movementCueVisible, setMovementCueVisible] = useState(true);
  const centreRef = useRef<(() => void) | null>(null);
  const [offAxis, setOffAxis] = useState(false);
  const [inside, setInside] = useState(false);
  const [near, setNear] = useState(false);
  const hideCue = useCallback(() => setMovementCueVisible(false), []);
  const {
    discoveryState,
    activeLandmarkId,
    attendedLandmarkId,
    focusLandmark,
    blurLandmark,
    hoverLandmark,
    unhoverLandmark,
    activateLandmark,
    dismissLandmark,
  } = useLandmarkDiscovery(citadelLandmarks);
  const activeLandmark = activeLandmarkId
    ? findCitadelLandmark(activeLandmarkId)
    : undefined;

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setMovementCueVisible(false),
      movementCueDurationMilliseconds,
    );

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (near && attendedLandmarkId) {
      blurLandmark(attendedLandmarkId);
      unhoverLandmark(attendedLandmarkId);
    }
  }, [near, attendedLandmarkId, blurLandmark, unhoverLandmark]);

  const handleDismiss = () => {
    const dismissedLandmarkId = activeLandmarkId;
    dismissLandmark();

    if (dismissedLandmarkId) {
      window.requestAnimationFrame(() => {
        document
          .querySelector<HTMLButtonElement>(
            `[data-landmark-id="${dismissedLandmarkId}"]`,
          )
          ?.focus();
      });
    }
  };

  return (
    <div className="citadel-experience">
      <SceneCanvas>
        <CitadelThreshold>
          <CitadelFog motionEnabled={!prefersReducedMotion} />
          <CitadelLighting />
          <Stars radius={380} depth={180} count={1700} factor={3} saturation={0} fade speed={prefersReducedMotion ? 0 : 0.06} />
          <CitadelEnvironment
            reflectionMotionEnabled={!prefersReducedMotion}
          />
          {/* Keep the exterior shader light count stable through the doorway.
              The actual targets and all their responses still unmount. */}
          {near ? citadelLandmarks.filter(landmark => landmark.enabled).map(landmark => (
            <pointLight key={landmark.id} position={landmark.scene.responsePosition} intensity={0} />
          )) : <LandmarkInteraction
            landmarks={citadelLandmarks}
            discoveryState={discoveryState}
            attendedLandmarkId={attendedLandmarkId}
            responseMotionEnabled={!prefersReducedMotion}
            onAttend={hoverLandmark}
            onLeave={unhoverLandmark}
            onActivate={activateLandmark}
          />}
        </CitadelThreshold>
        <CitadelHall motionEnabled={!prefersReducedMotion} />
        <CitadelTraversal
          enabled={!activeLandmark}
          canDrift={!activeLandmark && !attendedLandmarkId}
          reduced={prefersReducedMotion}
          onMove={hideCue}
          centreRef={centreRef}
          onOffAxis={setOffAxis}
          onInside={setInside}
          onNear={setNear}
        />
      </SceneCanvas>

      {offAxis && !activeLandmark && (
        <button
          type="button"
          className="centre-view"
          aria-label="Recentre view"
          aria-keyshortcuts="Home"
          onClick={() => centreRef.current?.()}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
            <circle cx="8" cy="8" r="5" />
            <path d="M8 0v5m0 6v5M0 8h5m6 0h5" />
          </svg>
          Recentre
        </button>
      )}

      {movementCueVisible && !offAxis && !activeLandmark && (
        <p className="movement-cue" aria-hidden="true">
          <span className="movement-cue__desktop">
            Drag to look · Scroll or ↑ ↓ to move
          </span>
          <span className="movement-cue__touch">
            Swipe ↑ ↓ to move · ↔ to look<br />Two fingers ↑ ↓ to tilt
          </span>
        </p>
      )}

      {!near && !activeLandmark && (
        <DiscoveryPrompt
          landmarks={citadelLandmarks}
          discoveryState={discoveryState}
          attendedLandmarkId={attendedLandmarkId}
          onFocus={focusLandmark}
          onBlur={blurLandmark}
          onActivate={activateLandmark}
        />
      )}

      {activeLandmark && (
        <LoreReveal
          landmark={activeLandmark}
          onDismiss={handleDismiss}
        />
      )}

      <CitadelSoundscape inside={inside} />
      <p className="sr-only" aria-live="polite">{inside ? "Inside the Citadel. Page Up and Page Down tilt the view. Home centres it. Down arrow to retreat." : "Citadel exterior. Use arrow keys to move and look. Page Up and Page Down tilt the view. Home centres it."}</p>

      <p className="sr-only" aria-live="polite">
        {activeLandmark
          ? `${activeLandmark.displayName}. ${activeLandmark.loreTitle}`
          : ""}
      </p>
    </div>
  );
}
