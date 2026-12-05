"use client";

import { python } from "@codemirror/lang-python";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { Prec } from "@codemirror/state";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { useEffect, useRef } from "react";

const theme = EditorView.theme(
  {
    "&": {
      height: "100%",
      maxWidth: "100%",
      backgroundColor: "#141c27",
      color: "#e7e1d4",
      fontSize: "0.84375rem",
    },
    ".cm-scroller": {
      fontFamily: "var(--font-plex), ui-monospace, monospace",
      lineHeight: "1.55",
      overflow: "auto",
      maxWidth: "100%",
    },
    ".cm-content": { padding: "0.75rem 0" },
    ".cm-gutters": { backgroundColor: "#101820", color: "#9a9488", border: "none" },
    ".cm-activeLine": { backgroundColor: "rgba(255,255,255,0.05)" },
    ".cm-matchingBracket, &.cm-focused .cm-matchingBracket": { backgroundColor: "rgba(140,207,255,0.18)", outline: "none" },
    ".cm-foldPlaceholder": { backgroundColor: "#24303f", border: "none", color: "#cfd6e0" },
    ".cm-activeLineGutter": { backgroundColor: "rgba(255,255,255,0.04)" },
    ".cm-cursor": { borderLeftColor: "#f3efe6" },
    "&.cm-focused": { outline: "none" },
    ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": { backgroundColor: "#245246" },
  },
  { dark: true },
);

/**
 * Colours chosen for the dark editor background (#141c27). Every one has at least
 * 7:1 contrast against it, so code stays readable at any font size.
 */
const darkHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword], color: "#f2a7d0" },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.function(t.propertyName)], color: "#8ccfff" },
  { tag: [t.definition(t.variableName), t.definition(t.propertyName)], color: "#8ccfff" },
  { tag: [t.string, t.special(t.string), t.docString], color: "#a9dc8f" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "#a3acb8", fontStyle: "italic" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "#f8c98a" },
  { tag: [t.className, t.typeName, t.standard(t.variableName)], color: "#f5dc8c" },
  { tag: [t.self, t.special(t.variableName)], color: "#ffb59c" },
  { tag: [t.operator, t.punctuation, t.bracket, t.separator], color: "#cfd6e0" },
  { tag: [t.propertyName, t.variableName], color: "#e7e1d4" },
  { tag: t.invalid, color: "#ff8f8f" },
]);

/**
 * A Python editor that reports every change and runs on Cmd/Ctrl+Enter.
 * The parent remounts it, via `key`, when the draft should be replaced.
 */
export function CodeEditor({
  initialCode,
  onChange,
  onRun,
}: {
  initialCode: string;
  onChange: (code: string) => void;
  onRun: () => void;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);

  useEffect(() => {
    onChangeRef.current = onChange;
    onRunRef.current = onRun;
  });

  useEffect(() => {
    const parent = parentRef.current;
    if (!parent) return;
    const view = new EditorView({
      parent,
      state: EditorState.create({
        doc: initialCode,
        extensions: [
          Prec.high(
            keymap.of([
              {
                key: "Mod-Enter",
                run: () => {
                  onRunRef.current();
                  return true;
                },
              },
            ]),
          ),
          basicSetup,
          python(),
          theme,
          // Prec.highest so these colours win over basicSetup's light-background defaults.
          Prec.highest(syntaxHighlighting(darkHighlight)),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    return () => view.destroy();
    // The editor is created once per mount. The parent changes `key` to remount it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={parentRef} className="h-full max-w-full min-w-0" />;
}
