"use client";

import {
  forwardRef,
  useImperativeHandle,
} from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";

export type RichTextEditorHandle = {
  appendText: (text: string) => void;
  focus: () => void;
};

type Props = {
  initialHTML: string;
  onChange: (html: string) => void;
  placeholder?: string;
};

function ToolbarButton({
  editor,
  active,
  onClick,
  children,
  label,
}: {
  editor: Editor | null;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={!editor}
      aria-label={label}
      className={`px-2.5 py-1 rounded-lg text-sm font-medium transition ${
        active
          ? "bg-sage-300/60 text-walnut-900 shadow-sm"
          : "text-taupe-600 hover:bg-white/70 hover:text-walnut-800"
      }`}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  return (
    <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-white/60 bg-gradient-to-r from-sage-200/40 via-mauve-200/50 to-cream-200/60">
      <ToolbarButton
        editor={editor}
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
        label="Bold"
      >
        <b>B</b>
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        label="Italic"
      >
        <i>I</i>
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        active={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        label="Strikethrough"
      >
        <s>S</s>
      </ToolbarButton>

      <span className="mx-1.5 h-5 w-px bg-mauve-300/70" aria-hidden />

      <ToolbarButton
        editor={editor}
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        label="Heading 2"
      >
        <span className="font-display">H2</span>
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        label="Heading 3"
      >
        <span className="font-display">H3</span>
      </ToolbarButton>

      <span className="mx-1.5 h-5 w-px bg-mauve-300/70" aria-hidden />

      <ToolbarButton
        editor={editor}
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        label="Bullet list"
      >
        • List
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        label="Numbered list"
      >
        1. List
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        label="Quote"
      >
        ❝
      </ToolbarButton>

      <span className="mx-1.5 h-5 w-px bg-mauve-300/70" aria-hidden />

      <ToolbarButton
        editor={editor}
        active={false}
        onClick={() => editor.chain().focus().undo().run()}
        label="Undo"
      >
        ↶
      </ToolbarButton>
      <ToolbarButton
        editor={editor}
        active={false}
        onClick={() => editor.chain().focus().redo().run()}
        label="Redo"
      >
        ↷
      </ToolbarButton>
    </div>
  );
}

const RichTextEditor = forwardRef<RichTextEditorHandle, Props>(
  function RichTextEditor({ initialHTML, onChange, placeholder }, ref) {
    const editor = useEditor({
      extensions: [
        StarterKit,
        Placeholder.configure({
          placeholder: placeholder ?? "What happened today?",
        }),
      ],
      content: initialHTML || "",
      immediatelyRender: false,
      onUpdate: ({ editor }) => {
        onChange(editor.getHTML());
      },
      editorProps: {
        attributes: {
          class:
            "rt-content min-h-[340px] px-5 py-5 text-walnut-800 leading-relaxed focus:outline-none",
        },
      },
    });

    useImperativeHandle(
      ref,
      () => ({
        appendText: (text: string) => {
          if (!editor) return;
          editor.commands.focus("end");
          editor.commands.insertContent(text);
        },
        focus: () => {
          editor?.commands.focus();
        },
      }),
      [editor]
    );

    return (
      <div className="rounded-2xl border border-white/70 glass shadow-soft overflow-hidden">
        <Toolbar editor={editor} />
        <EditorContent editor={editor} />
      </div>
    );
  }
);

export default RichTextEditor;
