import { useState } from "react";
import Camera from "./features/camera/Camera";
import PhotoTag from "./features/tagging/PhotoTag";
import Gallery from "./features/gallery/Gallery";
import Settings from "./features/settings/Settings";
import { useCapture } from "./features/tagging/useCapture";
import { useForecasts } from "./features/forecast/useForecasts";
import { useSettings } from "./features/settings/useSettings";
import { mergeSeed } from "./features/settings/mergeSeed";
import { importSeedFolder } from "./features/settings/seedImporter";
import { shrinkPhoto } from "./shared/image";
import { useEntries } from "./shared/useEntries";
import { oldestEntryDate } from "./storage/settingsStore";

// Decides which screen is showing and connects the screens to the data.
// Takes: data = { entries, settings, forecasts } from storage.
// Returns: the current screen.
export default function App({ data }) {
  const [screen, setScreen] = useState("camera");
  const [editing, setEditing] = useState(null);
  const { pendingPhoto, classification, capture, clear } = useCapture();
  const { entries, addEntry, updateEntry, deleteEntry, replaceEntries } = useEntries(data.entries);
  const [settings, setSettings] = useSettings(data.settings, entries);
  const forecasts = useForecasts(entries, settings, data.forecasts);

  // Shrinks and stores a newly tagged photo, then shows the gallery
  // Takes: details and photo from the tag screen.
  // Side effects: saves the entry and may set the start date.
  const saveEntry = async (entry) => {
    const photo = await shrinkPhoto(entry.photo);
    const createdAt = addEntry({ ...entry, photo });
    setSettings((s) => (s.startedAt ? s : { ...s, startedAt: createdAt }));
    clear();
    setScreen("gallery");
  };

  // Saves edits to the entry being edited.
  // Takes: the new details. Side effects: updates it and closes the edit screen.
  const saveChanges = (changes) => {
    updateEntry(editing.id, changes);
    setEditing(null);
  };

  // Dev only: replaces all entries with the ones in the chosen seed folder
  // Takes: the chosen files. Returns: a promise of how many entries were imported.
  const handleImportSeed = async (fileList) => {
    if (!import.meta.env.DEV) return 0;
    const imported = await importSeedFolder(fileList);
    replaceEntries((current) => mergeSeed(current, imported));
    const earliest = oldestEntryDate(imported);
    if (earliest) {
      // Keep the current start date if it is already earlier
      setSettings((s) =>
        s.startedAt && s.startedAt < earliest ? s : { ...s, startedAt: earliest }
      );
    }
    return imported.length;
  };

  // New photo: tag it
  if (pendingPhoto) {
    return (
      <PhotoTag
        photo={pendingPhoto}
        classification={classification}
        onClose={clear}
        onSave={saveEntry}
      />
    );
  }

  // Existing photo: edit its details
  if (editing) {
    return (
      <PhotoTag
        photo={editing.photo}
        initial={editing}
        submitLabel="Save changes"
        onClose={() => setEditing(null)}
        onSave={saveChanges}
      />
    );
  }

  if (screen === "settings") {
    return (
      <Settings
        targetWeekly={settings.targetWeekly}
        onSave={(targetWeekly) => setSettings((s) => ({ ...s, targetWeekly }))}
        onBack={() => setScreen("gallery")}
        onImportSeed={import.meta.env.DEV ? handleImportSeed : undefined}
      />
    );
  }

  if (screen === "gallery") {
    return (
      <Gallery
        entries={entries}
        settings={settings}
        forecasts={forecasts}
        onNavigate={setScreen}
        onDelete={deleteEntry}
        onEdit={setEditing}
        onTag={updateEntry}
        onOpenSettings={() => setScreen("settings")}
      />
    );
  }

  return (
    <Camera
      onCapture={capture}
      onOpenGallery={() => setScreen("gallery")}
      latestPhoto={entries[0]?.photo}
    />
  );
}