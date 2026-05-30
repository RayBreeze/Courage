"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { askAI } from "@/ai/inference";

export default function Terminal() {
  const [displayText, setDisplayText] =
    useState("AWAITING INPUT");

  const [userInput, setUserInput] =
    useState("");

  const [showCursor, setShowCursor] =
    useState(true);

  // Prevent interval memory leaks
  const typingInterval =
    useRef<NodeJS.Timeout | null>(
      null
    );

  // Typewriter Effect
  const typeText = (text: string) => {
    let index = 0;

    setDisplayText("");

    // Clear previous interval
    if (typingInterval.current) {
      clearInterval(
        typingInterval.current
      );
    }

    typingInterval.current =
      setInterval(() => {
        setDisplayText(
          text.slice(0, index + 1)
        );

        index++;

        if (index >= text.length) {
          if (
            typingInterval.current
          ) {
            clearInterval(
              typingInterval.current
            );
          }
        }
      }, 25);
  };

  // Handle Commands
  const handleCommand = async (
    command: string
  ) => {
    if (!command.trim()) return;

    const lower =
      command.toLowerCase();

    // Shutdown commands
    if (
      lower === "exit" ||
      lower === "quit" ||
      lower === "shutdown"
    ) {
      typeText(
        "SHUTTING DOWN...\n\nGOOD LUCK OUT THERE."
      );

      setUserInput("");

      return;
    }

    setUserInput("");

    setDisplayText(
      "ANALYZING..."
    );

    try {
      const ai = await askAI(
        command
      );

      typeText(ai.message);
    } catch (error) {
      typeText(
        "CONNECTION FAILURE."
      );
    }
  };

  // Keyboard Input
  useEffect(() => {
    const handleKeyDown = (
      e: KeyboardEvent
    ) => {
      // BACKSPACE
      if (
        e.key === "Backspace"
      ) {
        setUserInput((prev) =>
          prev.slice(0, -1)
        );

        return;
      }

      // ENTER
      if (e.key === "Enter") {
        handleCommand(
          userInput
        );

        return;
      }

      // NORMAL KEYS
      if (
        e.key.length === 1
      ) {
        setUserInput(
          (prev) =>
            prev +
            e.key.toUpperCase()
        );
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [userInput]);

  // Cursor Blink
  useEffect(() => {
    const interval =
      setInterval(() => {
        setShowCursor(
          (prev) => !prev
        );
      }, 500);

    return () =>
      clearInterval(interval);
  }, []);

  // Cleanup typing interval
  useEffect(() => {
    return () => {
      if (
        typingInterval.current
      ) {
        clearInterval(
          typingInterval.current
        );
      }
    };
  }, []);

  return (
    <main
      className="
        w-full
        h-screen
        bg-[#7fd6c2]
        flex
        items-center
        justify-center
        overflow-y-auto
        overflow-x-hidden
        relative
      "
    >
      {/* CRT Glow */}
      <div className="absolute inset-0 bg-white/5 pointer-events-none" />

      {/* Reflection */}
      <div className="absolute top-10 left-10 w-24 h-40 bg-white/30 blur-md rounded-full rotate-12" />

      {/* Content Area */}
      <div
        className="
          w-full
          h-full
          overflow-y-auto
          flex
          items-center
          justify-center
          px-10
        "
      >
        {/* Main Text */}
        <div
          className="
            text-[#e6ffd9]
            text-7xl
            leading-[1.3]
            tracking-[0.25em]
            text-center
            whitespace-pre-line
            uppercase
            drop-shadow-[0_0_12px_rgba(220,255,220,0.8)]
            select-none
            max-w-[90%]
            font-[CourageFont]
          "
        >
          {userInput ||
            displayText}

          <span className="inline-block w-8 text-left">
            {showCursor
              ? "_"
              : ""}
          </span>
        </div>
      </div>
    </main>
  );
}