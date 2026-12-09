import React from 'react';
import { RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { PlatformSettings } from '../types/platform';
import { sound } from '../utils/sound';

interface SettingsModalProps {
  open: boolean;
  settings: PlatformSettings;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<PlatformSettings>) => void;
  onResetProgress: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onClose,
  onUpdateSettings,
  onResetProgress
}) => {
  const [confirmReset, setConfirmReset] = React.useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050712]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-md bg-[#0F1532] border border-white/10 rounded-2xl p-6 shadow-2xl animate-pop-in">
        <div className="flex items-center justify-between pb-4 border-b border-white/8">
          <h2 id="settings-modal-title" className="font-display text-xl font-bold text-white">
            Platform Settings
          </h2>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            aria-label="Close settings"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-5 space-y-5">
          {/* Mute toggle */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {settings.muted ? (
                <VolumeX className="w-5 h-5 text-slate-400" />
              ) : (
                <Volume2 className="w-5 h-5 text-violet-400" />
              )}
              <div>
                <div className="text-sm font-semibold text-white">Sound Effects</div>
                <div className="text-xs text-slate-400">Synthesized arcade chimes and tactile feedback</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextMuted = !settings.muted;
                onUpdateSettings({ muted: nextMuted });
                if (!nextMuted) {
                  sound.configure(false, settings.volume);
                  sound.playClick();
                }
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                !settings.muted
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/8 text-slate-300 hover:bg-white/12'
              }`}
            >
              {settings.muted ? 'Muted' : 'Enabled'}
            </button>
          </div>

          {/* Volume slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-2">
              <span>Master Effects Volume</span>
              <span className="font-mono tabular-nums">{Math.round(settings.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.volume * 100)}
              onChange={(e) => {
                const vol = Number(e.target.value) / 100;
                onUpdateSettings({ volume: vol, muted: vol === 0 });
              }}
              className="w-full accent-violet-500 cursor-pointer"
            />
          </div>

          {/* Touch Controls toggle */}
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/6">
            <div>
              <div className="text-sm font-semibold text-white">On-Screen Touch Pads</div>
              <div className="text-xs text-slate-400">Display virtual D-pads and touch buttons inside games</div>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onUpdateSettings({ showTouchControls: !settings.showTouchControls });
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                settings.showTouchControls
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/8 text-slate-300 hover:bg-white/12'
              }`}
            >
              {settings.showTouchControls ? 'Shown' : 'Hidden'}
            </button>
          </div>

          {/* Reset Save Data */}
          <div className="pt-4 border-t border-white/8">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Local Progress</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-3">
                <p className="text-xs text-rose-200">
                  This clears all high scores, stars, coins, and achievements stored in your browser.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                      onClose();
                    }}
                    className="flex-1 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 py-2 rounded-lg text-xs font-semibold bg-white/8 hover:bg-white/12 text-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
