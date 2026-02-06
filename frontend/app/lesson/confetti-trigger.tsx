"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

export const ConfettiTrigger = ({ passed }: { passed: boolean }) => {
    useEffect(() => {
        if (passed) {
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                zIndex: 9999
            });
        }
    }, [passed]);

    return null;
};
