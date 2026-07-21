"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const STEPS = [
  {
    title: "Create a gallery",
    body: "Start with a top-level gallery for each shoot or client.",
  },
  {
    title: "Upload your media",
    body: "Drag in photos or video. Thumbnails process in the background.",
  },
  {
    title: "Share a link",
    body: "Send a branded share URL. Clients approve and comment with no login.",
  },
];

export function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem("fd_onboarding_done")) {
      setOpen(true);
    }
  }, []);

  function finish() {
    localStorage.setItem("fd_onboarding_done", "1");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : finish())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{STEPS[step].title}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">{STEPS[step].body}</p>
        <p className="text-xs text-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </p>
        <DialogFooter>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>Next</Button>
          ) : (
            <Button onClick={finish}>Get started</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
