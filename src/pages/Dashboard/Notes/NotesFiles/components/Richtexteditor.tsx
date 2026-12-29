import { useState } from "react";
import { Undo2, Redo2, Heading2, ListOrdered, Quote } from "lucide-react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TiptapImage from "@tiptap/extension-image";
import { Bold, Italic, List, Link2, Code2, ImageIcon } from "lucide-react";
import { useEffect } from "react";

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({
  content,
  onChange,
  placeholder = "Start typing your notes here…",
}: RichTextEditorProps) {
  const [ask, setAsk] = useState<"link" | "image" | null>(null);
  const [url, setUrl] = useState("");
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder }),
      TiptapImage,
    ],
    content,
    editorProps: {
      attributes: {
        class:
          "focus:outline-none min-h-[360px] text-sm leading-7 text-neutral-800 dark:text-neutral-100 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-2 [&_blockquote]:border-[#d16bcc] [&_blockquote]:pl-4 [&_pre]:bg-neutral-100 dark:[&_pre]:bg-[#131313] [&_pre]:rounded-lg [&_pre]:p-3 [&_a]:text-[#d16bcc] [&_a]:underline [&_img]:max-w-full",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  // Keep the editor in sync if `content` is loaded asynchronously after mount
  // (e.g. fetching an existing note) without clobbering active typing.
  useEffect(() => {
    if (editor && content && editor.isEmpty && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, editor]);

  if (!editor) return null;

  const apply = () => {
    const value = url.trim();
    if (value && ask === "image") editor.chain().focus().setImage({ src: value }).run();
    if (value && ask === "link") {
      if (editor.state.selection.empty) editor.chain().focus().insertContent({ type: "text", text: value, marks: [{ type: "link", attrs: { href: value } }] }).run();
      else editor.chain().focus().setLink({ href: value }).run();
    }
    setAsk(null);
    setUrl("");
  };

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-white/5 bg-white dark:bg-[#1d1d1d] overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 px-3 py-2 border-b border-neutral-100 dark:border-white/10">
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()}><Undo2 className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()}><Redo2 className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote className="w-4 h-4" /></ToolbarButton>
        <ToolbarButton
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="w-4 h-4" />
        </ToolbarButton>
        <div className="w-px h-5 bg-neutral-200 dark:bg-[#2e2b30] mx-1" />
        <ToolbarButton active={editor.isActive("link")} onClick={() => setAsk("link")}>
          <Link2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => setAsk("image")}>
          <ImageIcon className="w-4 h-4" />
        </ToolbarButton>
      </div>

      {ask && (
        <div className="flex gap-2 px-3 py-2">
          <input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") apply(); if (e.key === "Escape") setAsk(null); }} placeholder={`Paste ${ask} address`} className="flex-1 min-w-0 rounded-lg bg-neutral-100 dark:bg-[#131313] px-3 py-1.5 text-sm outline-none dark:text-white" />
          <button type="button" onClick={apply} className="text-sm text-[#d16bcc] cursor-pointer">Add</button>
          <button type="button" onClick={() => setAsk(null)} className="text-sm text-neutral-500 cursor-pointer">Cancel</button>
        </div>
      )}

      <div className="px-5 py-4">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

const ToolbarButton = ({
  children,
  onClick,
  active = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-8 h-8 flex items-center justify-center rounded-lg cursor-pointer transition ${
      active ? "bg-violet-100 dark:bg-[#9d4edd]/15 text-[#4b0082] dark:text-[#9d4edd]" : "text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-[#262525]"
    }`}
  >
    {children}
  </button>
);