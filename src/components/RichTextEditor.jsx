import React, { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, ListOrdered } from 'lucide-react';
import styles from './RichTextEditor.module.css';

const RichTextEditor = ({ value, onChange, placeholder }) => {
  const editorRef = useRef(null);

  // Initialize content once
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, []);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCmd = (cmd, arg = null) => {
    document.execCommand(cmd, false, arg);
    handleInput();
    if (editorRef.current) editorRef.current.focus();
  };

  return (
    <div className={styles.editorContainer}>
      <div className={styles.toolbar}>
        <button type="button" onClick={() => execCmd('bold')} className={styles.toolBtn} title="Bold">
          <Bold size={16} />
        </button>
        <button type="button" onClick={() => execCmd('italic')} className={styles.toolBtn} title="Italic">
          <Italic size={16} />
        </button>
        <button type="button" onClick={() => execCmd('underline')} className={styles.toolBtn} title="Underline">
          <Underline size={16} />
        </button>
        <div className={styles.divider}></div>
        <button type="button" onClick={() => execCmd('insertUnorderedList')} className={styles.toolBtn} title="Bullet List">
          <List size={16} />
        </button>
        <button type="button" onClick={() => execCmd('insertOrderedList')} className={styles.toolBtn} title="Numbered List">
          <ListOrdered size={16} />
        </button>
      </div>
      <div 
        ref={editorRef}
        className={styles.contentArea} 
        contentEditable={true} 
        onInput={handleInput}
        onBlur={handleInput}
        data-placeholder={placeholder || 'Type here...'}
      />
    </div>
  );
};

export default RichTextEditor;
