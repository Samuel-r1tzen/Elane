import React, { useState } from 'react';
import { ASSET_PRESETS } from '../../data/siteDefaults';
import { isValidImageUrl } from '../../utils/adminAuth';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'number' | 'url';
  helper?: string;
}

export const TextField: React.FC<TextFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  helper
}) => (
  <div className="space-y-1.5">
    <label className="block text-[11px] font-sans tracking-[0.14em] uppercase text-[#C9BDAA]">
      {label}
    </label>
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-xs text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none transition-colors"
    />
    {helper && <p className="text-[11px] text-[#77736D]">{helper}</p>}
  </div>
);

interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  helper?: string;
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  helper
}) => (
  <div className="space-y-1.5">
    <label className="block text-[11px] font-sans tracking-[0.14em] uppercase text-[#C9BDAA]">
      {label}
    </label>
    <textarea
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-xs text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none transition-colors resize-y leading-relaxed"
    />
    {helper && <p className="text-[11px] text-[#77736D]">{helper}</p>}
  </div>
);

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const ToggleRow: React.FC<ToggleRowProps> = ({
  label,
  description,
  checked,
  onChange
}) => (
  <div className="flex items-center justify-between gap-4 py-3 border-b border-[#252422] last:border-b-0">
    <div className="min-w-0">
      <p className="text-xs font-sans text-[#F3F0E9] tracking-wide">{label}</p>
      {description && (
        <p className="text-[11px] text-[#77736D] mt-0.5 leading-snug">{description}</p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`shrink-0 px-3 py-1.5 text-[10px] font-mono tracking-[0.18em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
        checked
          ? 'bg-[#F3F0E9] text-[#0B0B0A] border-[#F3F0E9] font-semibold'
          : 'bg-[#0B0B0A] text-[#77736D] border-[#252422] hover:border-[#77736D] hover:text-[#F3F0E9]'
      }`}
    >
      {checked ? 'Visible' : 'Hidden'}
    </button>
  </div>
);

interface ImagePickerProps {
  label: string;
  value: string;
  onChange: (src: string) => void;
}

export const ImagePicker: React.FC<ImagePickerProps> = ({ label, value, onChange }) => {
  const [showPresets, setShowPresets] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  const handleUrlInput = (next: string) => {
    if (!isValidImageUrl(next)) {
      setUrlError('Use an https://, http://, or relative image path.');
      return;
    }
    setUrlError(null);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-[11px] font-sans tracking-[0.14em] uppercase text-[#C9BDAA]">
          {label}
        </label>
        <button
          type="button"
          onClick={() => setShowPresets((prev) => !prev)}
          className="text-[11px] font-mono text-[#A66A45] hover:text-[#F3F0E9] uppercase tracking-wider cursor-pointer whitespace-nowrap"
        >
          {showPresets ? 'Hide Library' : 'Choose from Library'}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-12 h-14 shrink-0 bg-[#161614] border border-[#252422] overflow-hidden">
          {value && isValidImageUrl(value) ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : null}
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => handleUrlInput(e.target.value)}
          placeholder="Paste image URL or choose from library"
          className="flex-1 min-w-0 bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-xs text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none transition-colors font-mono"
        />
      </div>

      {urlError && (
        <p className="text-[11px] text-[#F87171]">{urlError}</p>
      )}

      {showPresets && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
          {ASSET_PRESETS.map((preset) => {
            const isSelected = value === preset.src;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onChange(preset.src);
                  setShowPresets(false);
                }}
                className={`group text-left border transition-colors cursor-pointer overflow-hidden ${
                  isSelected
                    ? 'border-[#F3F0E9]'
                    : 'border-[#252422] hover:border-[#C9BDAA]'
                }`}
              >
                <div className="aspect-3/4 w-full bg-[#161614] overflow-hidden">
                  <img
                    src={preset.src}
                    alt={preset.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="text-[9px] font-mono text-[#C9BDAA] truncate px-1.5 py-1 bg-[#0E0E0D]">
                  {preset.label}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
