"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Eraser,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Underline,
} from "lucide-react";

interface SummernoteEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function SummernoteEditor({
  value,
  onChange,
  placeholder = "Write product description, fabric details, size & care notes...",
}: SummernoteEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [codeMode, setCodeMode] = useState(false);

  useEffect(() => {
    const el = editorRef.current;
    if (!el || codeMode) return;
    if (el.innerHTML !== (value || "")) {
      el.innerHTML = value || "";
    }
  }, [value, codeMode]);

  const exec = (cmd: string, arg?: string) => {
    if (codeMode) return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleLink = () => {
    const url = window.prompt("Enter link URL (https://...)");
    if (url) {
      exec("createLink", url);
    }
  };

  return (
    <div className="border border-sky-200 rounded-xl overflow-hidden bg-white">
      {/* Summernote-style Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-1.5 bg-sky-50/90 border-b border-sky-200 text-slate-700">
        <button
          type="button"
          onClick={() => exec("bold")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Bold"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Italic"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("underline")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Underline"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-sky-200 mx-0.5" />

        <button
          type="button"
          onClick={() => exec("formatBlock", "<h3>")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Heading"
        >
          <Heading2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Bullet List"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("insertOrderedList")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Numbered List"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-sky-200 mx-0.5" />

        <button
          type="button"
          onClick={() => exec("justifyLeft")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Align Left"
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("justifyCenter")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Align Center"
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("justifyRight")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Align Right"
        >
          <AlignRight className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-sky-200 mx-0.5" />

        <button
          type="button"
          onClick={handleLink}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Insert Link"
        >
          <Link2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec("removeFormat")}
          className="p-1.5 rounded hover:bg-sky-100 hover:text-slate-950 cursor-pointer"
          title="Clear Formatting"
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCodeMode(!codeMode)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono font-semibold cursor-pointer ${
              codeMode
                ? "bg-sky-600 text-white"
                : "bg-white border border-sky-200 text-slate-600 hover:text-slate-900"
            }`}
            title="Toggle HTML Code View"
          >
            <Code className="w-3 h-3" />
            <span>HTML</span>
          </button>
        </div>
      </div>

      {/* Editor Body */}
      {codeMode ? (
        <textarea
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<p>Product description HTML...</p>"
          className="w-full p-3 text-xs font-mono text-slate-900 bg-slate-50 focus:outline-none resize-y min-h-[120px]"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange((e.currentTarget as HTMLDivElement).innerHTML)}
          data-placeholder={placeholder}
          className="min-h-[120px] max-h-[240px] overflow-y-auto p-3 text-xs text-slate-800 leading-relaxed focus:outline-none prose prose-sm max-w-none [&:empty:before]:content-[attr(data-placeholder)] [&:empty:before]:text-slate-400 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h3]:font-serif [&_h3]:text-sm [&_h3]:font-semibold"
        />
      )}
    </div>
  );
}
