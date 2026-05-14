import { useContext, useEffect, useState } from 'react';
import { FiBell, FiCheckCircle, FiGlobe, FiMoon, FiSave, FiSliders, FiSun } from 'react-icons/fi';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Button from '../components/Button';
import ThemeContext from '../context/ThemeContext';
import useToast from '../hooks/useToast';

const defaultPreferences = {
  notifications: true,
  autoSave: true,
  compactMode: false,
  language: 'English',
  recordsPerPage: '10'
};

export default function Settings() {
  const { theme, setTheme } = useContext(ThemeContext);
  const { showToast } = useToast();
  const [preferences, setPreferences] = useState(defaultPreferences);

  useEffect(() => {
    const saved = localStorage.getItem('lms_preferences');
    if (saved) {
      setPreferences({ ...defaultPreferences, ...JSON.parse(saved) });
    }
  }, []);

  const updatePreference = (key, value) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  const savePreferences = () => {
    localStorage.setItem('lms_preferences', JSON.stringify(preferences));
    showToast('Settings saved successfully');
  };

  const resetPreferences = () => {
    setPreferences(defaultPreferences);
    localStorage.setItem('lms_preferences', JSON.stringify(defaultPreferences));
    setTheme('light');
    showToast('Settings reset');
  };

  return (
    <ProtectedRoute>
      <Layout title="Settings">
        <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
          <section className="surface animate-rise p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">System Preferences</h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Theme, notification aur working style yahin se control hoga.</p>
              </div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                <FiSliders size={22} />
              </div>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-50 to-white p-5 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                <div className="flex items-center gap-3">
                  {theme === 'dark' ? <FiMoon className="text-sky-600" /> : <FiSun className="text-amber-500" />}
                  <p className="font-semibold text-slate-900 dark:text-white">Theme</p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {['light', 'dark'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTheme(mode)}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold capitalize transition ${theme === mode ? 'bg-sky-600 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'}`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-emerald-50 to-white p-5 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                <div className="flex items-center gap-3">
                  <FiGlobe className="text-emerald-600" />
                  <p className="font-semibold text-slate-900 dark:text-white">Language</p>
                </div>
                <select value={preferences.language} onChange={(e) => updatePreference('language', e.target.value)} className="field mt-4">
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Hinglish</option>
                </select>
              </div>

              <SettingToggle
                icon={<FiBell />}
                title="Notifications"
                description="Toast alerts aur system updates."
                checked={preferences.notifications}
                onChange={(value) => updatePreference('notifications', value)}
              />
              <SettingToggle
                icon={<FiSave />}
                title="Auto Save"
                description="Forms ke data ko quickly persist karne ke liye."
                checked={preferences.autoSave}
                onChange={(value) => updatePreference('autoSave', value)}
              />
              <SettingToggle
                icon={<FiCheckCircle />}
                title="Compact Mode"
                description="Tables aur forms ko dense layout me show kare."
                checked={preferences.compactMode}
                onChange={(value) => updatePreference('compactMode', value)}
              />

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
                <p className="font-semibold text-slate-900 dark:text-white">Records Per Page</p>
                <select value={preferences.recordsPerPage} onChange={(e) => updatePreference('recordsPerPage', e.target.value)} className="field mt-4">
                  <option>10</option>
                  <option>25</option>
                  <option>50</option>
                </select>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button onClick={savePreferences} className="gap-2"><FiSave /> Save Settings</Button>
              <button type="button" onClick={resetPreferences} className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                Reset
              </button>
            </div>
          </section>

          <aside className="animate-pop rounded-2xl bg-gradient-to-br from-indigo-600 via-sky-600 to-emerald-500 p-6 text-white shadow-soft">
            <h3 className="text-xl font-semibold">Current Setup</h3>
            <div className="mt-6 space-y-3 text-sm">
              <SummaryRow label="Theme" value={theme} />
              <SummaryRow label="Language" value={preferences.language} />
              <SummaryRow label="Notifications" value={preferences.notifications ? 'Enabled' : 'Disabled'} />
              <SummaryRow label="Auto Save" value={preferences.autoSave ? 'Enabled' : 'Disabled'} />
              <SummaryRow label="Compact Mode" value={preferences.compactMode ? 'Enabled' : 'Disabled'} />
              <SummaryRow label="Records" value={preferences.recordsPerPage} />
            </div>
          </aside>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}

function SettingToggle({ icon, title, description, checked, onChange }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <span className="mt-1 text-sky-600 dark:text-sky-300">{icon}</span>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{title}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`relative h-7 w-12 rounded-full transition ${checked ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-700'}`}
        >
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${checked ? 'left-6' : 'left-1'}`} />
        </button>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
      <span className="text-white/75">{label}</span>
      <span className="font-semibold capitalize">{value}</span>
    </div>
  );
}
