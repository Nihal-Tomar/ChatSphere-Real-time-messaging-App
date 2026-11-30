import { useState, useRef, useCallback, useEffect } from 'react';
import { Send, Paperclip, Smile, X, CornerDownRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import EmojiPicker from 'emoji-picker-react';
import { useSocketStore } from '../../store/socketStore';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import * as messageApi from '../../api/message.api';
import toast from 'react-hot-toast';

export default function MessageInput({ chat, replyTo, onCancelReply, onMessageSent }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fileRef = useRef(null);
  const textareaRef = useRef(null);
  const emojiRef = useRef(null);
  const typingTimeout = useRef(null);

  const { socket } = useSocketStore();
  const { addMessage } = useChatStore();
  const { user } = useAuthStore();

  // Focus textarea when replying
  useEffect(() => {
    if (replyTo && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [replyTo]);

  // Click outside to close emoji picker
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target)) {
        setShowEmoji(false);
      }
    };
    if (showEmoji) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEmoji]);

  const emitTyping = useCallback(() => {
    if (!socket || !chat?._id) return;
    socket.emit('typing_start', { chatId: chat._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing_stop', { chatId: chat._id });
    }, 2000);
  }, [socket, chat?._id]);

  const handleText = (e) => {
    setText(e.target.value);
    emitTyping();
    // Auto-resize
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px';
  };

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) {
      return toast.error('File size cannot exceed 25 MB.');
    }
    setFile(f);
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const send = async () => {
    if ((!text.trim() && !file) || sending) return;
    setSending(true);

    try {
      const fd = new FormData();
      fd.append('chatId', chat._id);
      if (text.trim()) fd.append('content', text.trim());
      if (replyTo?._id) fd.append('replyTo', replyTo._id);
      if (file) fd.append('file', file);

      const { data } = await messageApi.sendMessage(fd, (event) => {
        if (file && event.total) {
          const percent = Math.round((event.loaded * 100) / event.total);
          setUploadProgress(percent);
        }
      });

      addMessage(chat._id, data.data.message);
      setText('');
      removeFile();
      onCancelReply?.();
      setUploadProgress(0);

      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }

      socket?.emit('typing_stop', { chatId: chat._id });
      onMessageSent?.();
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const onEmojiClick = (emojiData) => {
    setText((prev) => prev + emojiData.emoji);
    if (textareaRef.current) textareaRef.current.focus();
  };

  return (
    <div className="relative px-4 py-3 bg-surface-900 border-t border-white/[0.08] flex-shrink-0">
      {/* Reply Preview Bar */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, y: 10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 10, height: 0 }}
            className="mb-2.5 flex items-center justify-between p-2.5 rounded-xl bg-primary-950/40 border border-primary-500/20 text-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CornerDownRight size={14} className="text-primary-400 flex-shrink-0" />
              <div className="min-w-0">
                <span className="font-semibold text-primary-300">
                  Replying to {replyTo.sender?.displayName || 'User'}:
                </span>{' '}
                <span className="text-slate-400 truncate inline-block max-w-[300px] align-bottom">
                  {replyTo.content || (replyTo.attachments?.length ? 'Attachment' : 'Message')}
                </span>
              </div>
            </div>
            <button
              onClick={onCancelReply}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File Preview Bar */}
      <AnimatePresence>
        {file && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-2.5 flex items-center justify-between p-2.5 rounded-xl bg-surface-850 border border-white/10"
          >
            <div className="flex items-center gap-3 min-w-0">
              {preview ? (
                <img src={preview} alt="preview" className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-white/10" />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-primary-500/10 text-primary-400 flex items-center justify-center flex-shrink-0 text-lg">
                  📎
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate max-w-[200px] sm:max-w-xs">{file.name}</p>
                <p className="text-[11px] text-slate-400">{Math.round(file.size / 1024)} KB</p>
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="w-32 h-1.5 bg-white/10 rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-primary-500 transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={removeFile}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Composer Box */}
      <div className="flex items-end gap-2 bg-surface-950 border border-white/10 rounded-2xl p-1.5 focus-within:border-primary-500/50 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
        {/* Attachment button */}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="btn-icon text-slate-400 hover:text-white p-2.5 rounded-xl"
          title="Attach file or photo"
        >
          <Paperclip size={18} />
        </button>
        <input ref={fileRef} type="file" onChange={handleFile} className="hidden" />

        {/* Text input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleText}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={`Message ${chat?.isGroup ? chat.name : 'here'}... (Enter to send, Shift+Enter for new line)`}
          className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 py-2 resize-none focus:outline-none min-h-[38px] max-h-[160px] leading-relaxed"
        />

        {/* Emoji Button */}
        <div className="relative" ref={emojiRef}>
          <button
            type="button"
            onClick={() => setShowEmoji(!showEmoji)}
            className="btn-icon text-slate-400 hover:text-white p-2.5 rounded-xl"
            title="Emoji picker"
          >
            <Smile size={18} />
          </button>

          {showEmoji && (
            <div className="absolute bottom-12 right-0 z-50 shadow-2xl">
              <EmojiPicker
                onEmojiClick={onEmojiClick}
                theme="dark"
                lazyLoadEmojis
                searchPlaceHolder="Search emoji..."
                previewConfig={{ showPreview: false }}
              />
            </div>
          )}
        </div>

        {/* Send Button */}
        <button
          type="button"
          onClick={send}
          disabled={(!text.trim() && !file) || sending}
          className="btn-primary p-2.5 rounded-xl disabled:opacity-40"
          title="Send message"
        >
          {sending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Send size={18} />
          )}
        </button>
      </div>
    </div>
  );
}
