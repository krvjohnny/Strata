import { useRef, useState, type ChangeEvent } from 'react';
import { tr } from '../lib/i18n';
import { Btn } from './ui';
import { setAccent, setChatBackground, setChatBlur, setChatBgBrightness, setChatBgContrast, setChatBgOpacity, setUiTransparency, useStore } from '../lib/store';

/** Preset accent colours; the first one matches the built-in default green. */
const PRESET_ACCENTS: { hex: string; label: string }[] = [
  { hex: '#10b981', label: 'Green' },
  { hex: '#3b82f6', label: 'Blue' },
  { hex: '#6366f1', label: 'Indigo' },
  { hex: '#8b5cf6', label: 'Violet' },
  { hex: '#ec4899', label: 'Pink' },
  { hex: '#ef4444', label: 'Red' },
  { hex: '#f97316', label: 'Orange' },
  { hex: '#14b8a6', label: 'Teal' },
];

/** Accent colour picker: preset swatches, a free colour input, and reset to the default. */
export function AccentColorSetting() {
  const accent = useStore(s => s.accent);
  const current = (accent || '').toLowerCase();
  const [hexDraft, setHexDraft] = useState('');
  const commitHex = () => {
    const m = /^#?([0-9a-fA-F]{6})$/.exec(hexDraft.trim());
    if (m) setAccent('#' + m[1].toLowerCase());
    setHexDraft('');
  };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
      {PRESET_ACCENTS.map(p => {
        const active = current === p.hex;
        return (
          <button
            key={p.hex}
            type="button"
            title={tr(p.label)}
            aria-label={tr(p.label)}
            aria-pressed={active}
            onClick={() => setAccent(p.hex)}
            style={{
              width: 26, height: 26, borderRadius: '50%', cursor: 'pointer', padding: 0,
              background: p.hex,
              border: active ? '2px solid var(--st-ink)' : '1px solid var(--st-line)',
              boxShadow: active ? '0 0 0 2px var(--st-surface)' : 'none',
            }}
          />
        );
      })}
      <input
        type="color"
        aria-label={tr('Custom accent colour')}
        title={tr('Custom colour')}
        value={/^#[0-9a-f]{6}$/i.test(accent || '') ? accent : '#10b981'}
        onChange={e => setAccent(e.target.value)}
        style={{ width: 36, height: 28, border: '1px solid var(--st-line)', borderRadius: 8, background: 'var(--st-surface)', cursor: 'pointer', padding: 2 }}
      />
      <input
        type="text"
        aria-label={tr('Custom accent colour')}
        title={tr('Custom colour')}
        value={hexDraft || current}
        placeholder="#10b981"
        spellCheck={false}
        autoComplete="off"
        onChange={e => setHexDraft(e.target.value)}
        onBlur={commitHex}
        onKeyDown={e => { if (e.key === 'Enter') commitHex(); }}
        style={{
          width: 88, height: 28, border: '1px solid var(--st-line)', borderRadius: 8,
          background: 'var(--st-surface)', color: 'var(--st-ink)', padding: '0 8px',
          font: '12px ui-monospace, SFMono-Regular, Menlo, monospace',
        }}
      />
      {accent ? <Btn size="sm" variant="ghost" onClick={() => setAccent('')}>{tr('Reset')}</Btn> : null}
    </div>
  );
}

/** Chat background: pick an image (PNG/JPG/GIF, including animated), preview it, or remove it. */
export function ChatBackgroundSetting() {
  const bg = useStore(s => s.chatBackground);
  const inputRef = useRef<HTMLInputElement>(null);
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !/^image\/(png|jpe?g|gif)$/i.test(file.type)) return;
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') setChatBackground(reader.result); };
    reader.readAsDataURL(file);
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/gif" onChange={onFile} style={{ display: 'none' }} />
      {bg ? <img src={bg} alt="" style={{ width: 64, height: 40, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--st-line)' }} /> : null}
      <Btn size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>{tr(bg ? 'Change image' : 'Choose image…')}</Btn>
      {bg ? <Btn size="sm" variant="ghost" onClick={() => setChatBackground('')}>{tr('Remove')}</Btn> : null}
    </div>
  );
}

/** Background blur: soften the picture so the text on top stays easy to read. Only affects the chat
 *  while a background is set, so the slider is disabled otherwise. */
export function ChatBlurSetting() {
  const bg = useStore(s => s.chatBackground);
  const blur = useStore(s => s.chatBlur);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input
        type="range"
        className="st-slider"
        min={0}
        max={24}
        step={1}
        aria-label={tr('Background blur')}
        value={blur}
        disabled={!bg}
        onChange={e => setChatBlur(Number(e.target.value))}
        style={{ flex: '1 1 auto', minWidth: 120 }}
      />
      <output style={{ minWidth: 46, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{tr(blur)}{tr(' px')}</output>
    </div>
  );
}

/** Chat background transparency: fade the picture towards whatever is behind it (the desktop in Translucent
 *  mode). 0% keeps it fully visible, like the built-in look. Disabled while no picture is set. */
export function ChatBgOpacitySetting() {
  const bg = useStore(s => s.chatBackground);
  const value = useStore(s => s.chatBgOpacity ?? 0);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input
        type="range"
        className="st-slider"
        min={0}
        max={100}
        step={1}
        aria-label={tr('Chat background transparency')}
        value={value}
        disabled={!bg}
        onChange={e => setChatBgOpacity(Number(e.target.value))}
        style={{ flex: '1 1 auto', minWidth: 120 }}
      />
      <output style={{ minWidth: 46, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{value}%</output>
    </div>
  );
}

/** Chat background brightness: 100% is the picture as picked, lower darkens it, higher brightens it.
 *  Only affects the chat while a background is set, so the slider is disabled otherwise. */
export function ChatBgBrightnessSetting() {
  const bg = useStore(s => s.chatBackground);
  const value = useStore(s => s.chatBgBrightness ?? 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input
        type="range"
        className="st-slider"
        min={0}
        max={200}
        step={1}
        aria-label={tr('Chat background brightness')}
        value={value}
        disabled={!bg}
        onChange={e => setChatBgBrightness(Number(e.target.value))}
        style={{ flex: '1 1 auto', minWidth: 120 }}
      />
      <output style={{ minWidth: 46, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{value}%</output>
    </div>
  );
}

/** Chat background contrast: 100% is the picture as picked, lower flattens it, higher deepens it.
 *  Only affects the chat while a background is set, so the slider is disabled otherwise. */
export function ChatBgContrastSetting() {
  const bg = useStore(s => s.chatBackground);
  const value = useStore(s => s.chatBgContrast ?? 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input
        type="range"
        className="st-slider"
        min={0}
        max={200}
        step={1}
        aria-label={tr('Chat background contrast')}
        value={value}
        disabled={!bg}
        onChange={e => setChatBgContrast(Number(e.target.value))}
        style={{ flex: '1 1 auto', minWidth: 120 }}
      />
      <output style={{ minWidth: 46, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{value}%</output>
    </div>
  );
}

/** Interface transparency: how see-through menus, panels and pop-ups are. 0% keeps the built-in glass look;
 *  only Translucent mode has glass to scale, so Opaque mode is unaffected. */
export function UiTransparencySetting() {
  const value = useStore(s => s.uiTransparency ?? 0);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input
        type="range"
        className="st-slider"
        min={0}
        max={100}
        step={1}
        aria-label={tr('Interface transparency')}
        value={value}
        onChange={e => setUiTransparency(Number(e.target.value))}
        style={{ flex: '1 1 auto', minWidth: 120 }}
      />
      <output style={{ minWidth: 46, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{value}%</output>
    </div>
  );
}